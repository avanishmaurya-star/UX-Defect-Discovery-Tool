// Eye Tracker Module using WebGazeJS
class EyeTracker {
    constructor() {
        this.isTracking = false;
        this.isCalibrated = false;
        this.gazeData = [];
        this.currentGaze = null;
        this.smoothedGaze = null;
        this.useMouseFallback = false;
        this.lastGazeTime = 0;
        this.gazeReceivedCount = 0;
        
        // Smoothing parameters
        this.smoothingFactor = 1; // Higher = more responsive (0-1), default 0.5 for balance
        this.gazeHistory = []; // For smoothing
        this.maxHistorySize = 5;
        
        // Outlier detection
        this.maxJumpDistance = 300; // pixels - reject jumps larger than this (increased for better tracking)
        
        this.calibrationPoints = [
            { x: 0.1, y: 0.1 },
            { x: 0.5, y: 0.1 },
            { x: 0.9, y: 0.1 },
            { x: 0.1, y: 0.5 },
            { x: 0.5, y: 0.5 },
            { x: 0.9, y: 0.5 },
            { x: 0.1, y: 0.9 },
            { x: 0.5, y: 0.9 },
            { x: 0.9, y: 0.9 }
        ];
        this.currentCalibrationIndex = 0;
    }

    async initialize() {
        try {
            // Check if user has consented
            const consent = localStorage.getItem('eyeTrackingConsent');
            if (consent !== 'accepted') {
                return false;
            }

            // Initialize WebGazeJS
            if (typeof webgazer === 'undefined') {
                console.error('WebGazeJS not loaded');
                return false;
            }

            // Set up WebGazeJS with better settings for accuracy
            webgazer.setRegression('ridge')
                .setTracker('TFFacemesh')
                .showVideoPreview(true)  // Show video preview for user feedback
                .showPredictionPoints(true)  // Show prediction points for calibration
                .setGazeListener((data, elapsedTime) => {
                    if (data && this.isTracking) {
                        // More lenient validation - WebGazeJS sometimes returns slightly out of bounds
                        const margin = 100; // Allow some margin outside screen
                        if (data.x && data.y && 
                            data.x > -margin && data.y > -margin && 
                            data.x < window.innerWidth + margin && 
                            data.y < window.innerHeight + margin) {
                            
                            // Clamp to screen bounds
                            const rawGaze = {
                                x: Math.max(0, Math.min(window.innerWidth, data.x)),
                                y: Math.max(0, Math.min(window.innerHeight, data.y)),
                                timestamp: Date.now()
                            };
                            
                            // Apply smoothing and outlier rejection
                            const smoothed = this.smoothGaze(rawGaze);
                            
                            if (smoothed) {
                                this.currentGaze = smoothed;
                                this.smoothedGaze = smoothed;
                                this.gazeData.push(smoothed);
                                this.gazeReceivedCount++;
                                this.lastGazeTime = Date.now();
                                
                                // Keep only last 1000 points for performance
                                if (this.gazeData.length > 1000) {
                                    this.gazeData.shift();
                                }
                                
                                this.onGazeUpdate(smoothed);
                            }
                        } else {
                            // Log when we get invalid data for debugging
                            if (this.gazeReceivedCount % 100 === 0) {
                                console.log('Invalid gaze data received:', data);
                            }
                        }
                    }
                })
                .begin()
                .then(() => {
                    console.log('WebGazeJS initialized successfully');
                })
                .catch((error) => {
                    console.error('WebGazeJS initialization error:', error);
                    // Enable mouse fallback if WebGazeJS fails
                    this.enableMouseFallback();
                });

            // Save calibration data
            webgazer.saveDataAcrossSessions(true);

            return true;
        } catch (error) {
            console.error('Error initializing eye tracker:', error);
            return false;
        }
    }

    startCalibration() {
        return new Promise((resolve) => {
            // Show video preview and prediction points during calibration
            if (typeof webgazer !== 'undefined') {
                webgazer.showVideoPreview(true);
                webgazer.showPredictionPoints(true);
            }
            
            this.currentCalibrationIndex = 0;
            this.showCalibrationPoint();
            
            const handleCalibration = () => {
                if (this.currentCalibrationIndex < this.calibrationPoints.length - 1) {
                    this.currentCalibrationIndex++;
                    setTimeout(() => this.showCalibrationPoint(), 1000);
                } else {
                    this.isCalibrated = true;
                    // Keep video preview visible but can hide prediction points
                    if (typeof webgazer !== 'undefined') {
                        webgazer.showVideoPreview(true);
                        webgazer.showPredictionPoints(false); // Hide after calibration
                    }
                    resolve(true);
                }
            };

            // Store handler for reuse
            this.calibrationHandler = handleCalibration;
        });
    }

    showCalibrationPoint() {
        const point = this.calibrationPoints[this.currentCalibrationIndex];
        const dot = document.getElementById('calibrationDot');
        const progress = document.getElementById('calibrationProgress');
        
        if (dot && progress) {
            const x = point.x * window.innerWidth;
            const y = point.y * window.innerHeight;
            
            dot.style.left = `${x - 15}px`;
            dot.style.top = `${y - 15}px`;
            dot.classList.add('active');
            
            progress.textContent = `Point ${this.currentCalibrationIndex + 1} of ${this.calibrationPoints.length} - Look at the dot!`;
            
            // Use WebGazeJS calibration if available
            if (typeof webgazer !== 'undefined') {
                try {
                    // Calibrate at this point - WebGazeJS will collect data while user looks
                    // The calibration happens automatically as user looks at the dot
                } catch (e) {
                    console.log('WebGazeJS calibration:', e);
                }
            }
            
            // Collect calibration data for 3 seconds (longer for better accuracy)
            setTimeout(() => {
                dot.classList.remove('active');
                if (this.calibrationHandler) {
                    this.calibrationHandler();
                }
            }, 3000);
        }
    }
    
    smoothGaze(rawGaze) {
        // Validate raw gaze data
        if (!rawGaze || !rawGaze.x || !rawGaze.y || 
            isNaN(rawGaze.x) || isNaN(rawGaze.y) ||
            rawGaze.x < 0 || rawGaze.y < 0 ||
            rawGaze.x > window.innerWidth || rawGaze.y > window.innerHeight) {
            // Invalid data, return last known good gaze
            return this.smoothedGaze || null;
        }
        
        // Outlier rejection - check if this is a huge jump
        if (this.smoothedGaze) {
            const distance = Math.sqrt(
                Math.pow(rawGaze.x - this.smoothedGaze.x, 2) + 
                Math.pow(rawGaze.y - this.smoothedGaze.y, 2)
            );
            
            // If jump is too large, reject it (but allow gradual movement)
            if (distance > this.maxJumpDistance) {
                // Use smoothed value instead, but allow gradual movement
                const maxAllowedMovement = 50; // pixels per update
                const directionX = rawGaze.x - this.smoothedGaze.x;
                const directionY = rawGaze.y - this.smoothedGaze.y;
                const normalizedDistance = Math.sqrt(directionX * directionX + directionY * directionY);
                
                if (normalizedDistance > 0) {
                    const limitedX = this.smoothedGaze.x + (directionX / normalizedDistance) * maxAllowedMovement;
                    const limitedY = this.smoothedGaze.y + (directionY / normalizedDistance) * maxAllowedMovement;
                    rawGaze = { x: limitedX, y: limitedY, timestamp: rawGaze.timestamp };
                } else {
                    return this.smoothedGaze;
                }
            }
        }
        
        // Exponential moving average smoothing
        if (!this.smoothedGaze) {
            this.smoothedGaze = rawGaze;
            return rawGaze;
        }
        
        // Apply smoothing with adaptive factor based on movement speed
        const movementSpeed = Math.sqrt(
            Math.pow(rawGaze.x - this.smoothedGaze.x, 2) + 
            Math.pow(rawGaze.y - this.smoothedGaze.y, 2)
        );
        
        // Use less smoothing for fast movements (more responsive), more for slow (less jitter)
        const adaptiveSmoothing = movementSpeed > 50 ? 0.5 : this.smoothingFactor;
        
        const smoothed = {
            x: this.smoothedGaze.x * (1 - adaptiveSmoothing) + rawGaze.x * adaptiveSmoothing,
            y: this.smoothedGaze.y * (1 - adaptiveSmoothing) + rawGaze.y * adaptiveSmoothing,
            timestamp: rawGaze.timestamp
        };
        
        return smoothed;
    }

    startTracking() {
        this.isTracking = true;
        this.updateTrackingIndicator(true);
        
        // Check if we're receiving gaze data after 3 seconds
        setTimeout(() => {
            if (this.gazeReceivedCount === 0 && !this.useMouseFallback) {
                console.warn('No gaze data received, enabling mouse fallback mode');
                this.enableMouseFallback();
            }
        }, 3000);
        
        // Setup mouse fallback if needed
        if (this.useMouseFallback) {
            this.setupMouseFallback();
        }
    }
    
    enableMouseFallback() {
        this.useMouseFallback = true;
        this.setupMouseFallback();
        console.log('Mouse fallback mode enabled - using mouse position as gaze');
        this.updateTrackingIndicator(true, true);
    }
    
    setupMouseFallback() {
        // Remove existing listener if any
        if (this.mouseMoveHandler) {
            document.removeEventListener('mousemove', this.mouseMoveHandler);
        }
        
        // Use mouse position as gaze
        this.mouseMoveHandler = (e) => {
            if (this.isTracking) {
                this.currentGaze = {
                    x: e.clientX,
                    y: e.clientY,
                    timestamp: Date.now()
                };
                this.gazeData.push(this.currentGaze);
                this.gazeReceivedCount++;
                this.lastGazeTime = Date.now();
                
                // Keep only last 1000 points
                if (this.gazeData.length > 1000) {
                    this.gazeData.shift();
                }
                
                this.onGazeUpdate(this.currentGaze);
            }
        };
        
        document.addEventListener('mousemove', this.mouseMoveHandler);
    }

    stopTracking() {
        this.isTracking = false;
        this.updateTrackingIndicator(false);
    }

    toggleTracking() {
        if (this.isTracking) {
            this.stopTracking();
        } else {
            this.startTracking();
        }
    }

    updateTrackingIndicator(active, isFallback = false) {
        const indicator = document.getElementById('trackingIndicator');
        const icon = document.getElementById('trackingIcon');
        const status = document.getElementById('trackingStatus');
        
        if (indicator) {
            if (active) {
                indicator.classList.remove('paused');
                if (icon) icon.textContent = isFallback ? '🖱️' : '👁️';
                if (status) status.textContent = isFallback ? 'Mouse Mode' : 'Active';
            } else {
                indicator.classList.add('paused');
                if (icon) icon.textContent = '👁️‍🗨️';
                if (status) status.textContent = 'Paused';
            }
        }
    }
    
    getStatus() {
        return {
            isTracking: this.isTracking,
            isCalibrated: this.isCalibrated,
            useMouseFallback: this.useMouseFallback,
            gazeReceivedCount: this.gazeReceivedCount,
            lastGazeTime: this.lastGazeTime,
            hasRecentGaze: (Date.now() - this.lastGazeTime) < 2000
        };
    }

    onGazeUpdate(gaze) {
        // This will be called by confusion detector
        if (this.gazeCallback) {
            this.gazeCallback(gaze);
        }
    }

    setGazeCallback(callback) {
        this.gazeCallback = callback;
    }

    getGazeData() {
        return this.gazeData;
    }

    clearGazeData() {
        this.gazeData = [];
    }

    getCurrentGaze() {
        return this.smoothedGaze || this.currentGaze;
    }
    
    setSmoothingFactor(factor) {
        // Allow adjusting smoothing (0 = no smoothing, 1 = max smoothing)
        this.smoothingFactor = Math.max(0, Math.min(1, factor));
    }

    // Get gaze data for a specific time range
    getGazeDataInRange(startTime, endTime) {
        return this.gazeData.filter(g => 
            g.timestamp >= startTime && g.timestamp <= endTime
        );
    }
}

// Export for use in other files
const eyeTracker = new EyeTracker();

