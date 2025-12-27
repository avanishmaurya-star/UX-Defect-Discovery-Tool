// Confusion Detection Algorithm
class ConfusionDetector {
    constructor() {
        this.zones = new Map(); // Zone tracking data
        this.confusionEvents = [];
        this.metrics = {
            totalDwellTime: 0,
            totalRevisits: 0,
            confusionHotspots: []
        };
        
        // Define UI zones
        this.defineZones();
        
        // Thresholds for confusion detection
        // Lowered for easier testing/demo
        this.thresholds = {
            dwellTime: 3000, // 3 seconds (lowered from 5 for testing)
            revisitCount: 2,  // 2 revisits (lowered from 3 for testing)
            saccadeDistance: 300 // pixels
        };
        
        this.showGazeDot = false; // Toggle for visual feedback
    }

    defineZones() {
        // Clear existing zones
        this.zones.clear();
        
        // Wait for DOM to be ready, then define zones
        const defineZonesNow = () => {
            const zoneElements = document.querySelectorAll('[data-zone]');
            console.log(`Found ${zoneElements.length} zones to track`);
            
            zoneElements.forEach(element => {
                const zoneName = element.getAttribute('data-zone');
                const rect = element.getBoundingClientRect();
                
                // Only add zone if element is visible
                if (rect.width > 0 && rect.height > 0) {
                    this.zones.set(zoneName, {
                        name: zoneName,
                        element: element,
                        bounds: {
                            x: rect.left,
                            y: rect.top,
                            width: rect.width,
                            height: rect.height
                        },
                        dwellTime: 0,
                        revisitCount: 0,
                        lastVisitTime: 0,
                        gazePoints: [],
                        isConfused: false
                    });
                    console.log(`Zone defined: ${zoneName} at (${rect.left}, ${rect.top})`);
                }
            });
            
            console.log(`Total zones defined: ${this.zones.size}`);
        };
        
        // Try immediately, then retry after a short delay
        defineZonesNow();
        setTimeout(defineZonesNow, 500);
    }

    processGaze(gaze) {
        if (!gaze) return;
        
        // If zones aren't defined yet, try to define them
        if (this.zones.size === 0) {
            this.defineZones();
            return;
        }

        // Find which zone the gaze is in
        const zone = this.findZone(gaze.x, gaze.y);
        
        if (zone) {
            this.updateZoneMetrics(zone, gaze);
            this.checkForConfusion(zone);
        }

        // Check for erratic saccades
        this.detectErraticSaccades(gaze);
    }

    findZone(x, y) {
        // Update zone bounds in case page was scrolled or resized
        for (const [name, zoneData] of this.zones) {
            if (zoneData.element) {
                const rect = zoneData.element.getBoundingClientRect();
                zoneData.bounds = {
                    x: rect.left,
                    y: rect.top,
                    width: rect.width,
                    height: rect.height
                };
            }
        }
        
        // Find matching zone
        for (const [name, zoneData] of this.zones) {
            const bounds = zoneData.bounds;
            if (x >= bounds.x && x <= bounds.x + bounds.width &&
                y >= bounds.y && y <= bounds.y + bounds.height) {
                return zoneData;
            }
        }
        return null;
    }

    updateZoneMetrics(zone, gaze) {
        const now = Date.now();
        
        // Check if this is a revisit (returning after being away)
        if (zone.lastVisitTime > 0) {
            const timeSinceLastVisit = now - zone.lastVisitTime;
            if (timeSinceLastVisit > 1000) { // More than 1 second away
                zone.revisitCount++;
            }
        }

        // Update dwell time
        if (zone.gazePoints.length > 0) {
            const lastGaze = zone.gazePoints[zone.gazePoints.length - 1];
            const timeSinceLastGaze = now - lastGaze.timestamp;
            zone.dwellTime += timeSinceLastGaze;
        }

        // Add gaze point
        zone.gazePoints.push({
            x: gaze.x,
            y: gaze.y,
            timestamp: now
        });

        // Keep only last 100 points for performance
        if (zone.gazePoints.length > 100) {
            zone.gazePoints.shift();
        }

        zone.lastVisitTime = now;
    }

    checkForConfusion(zone) {
        const wasConfused = zone.isConfused;
        
        // Check confusion criteria
        const hasHighDwellTime = zone.dwellTime > this.thresholds.dwellTime;
        const hasManyRevisits = zone.revisitCount >= this.thresholds.revisitCount;
        
        zone.isConfused = hasHighDwellTime && hasManyRevisits;

        // If confusion state changed, trigger event
        if (zone.isConfused && !wasConfused) {
            this.triggerConfusionEvent(zone);
        } else if (!zone.isConfused && wasConfused) {
            this.clearConfusionEvent(zone);
        }
    }

    detectErraticSaccades(gaze) {
        // Get last few gaze points
        const recentGazes = eyeTracker.gazeData.slice(-5);
        
        if (recentGazes.length < 2) return;

        // Calculate saccade distances
        let totalDistance = 0;
        for (let i = 1; i < recentGazes.length; i++) {
            const prev = recentGazes[i - 1];
            const curr = recentGazes[i];
            const distance = Math.sqrt(
                Math.pow(curr.x - prev.x, 2) + 
                Math.pow(curr.y - prev.y, 2)
            );
            totalDistance += distance;
        }

        const avgDistance = totalDistance / (recentGazes.length - 1);
        
        // If average saccade distance is high, might indicate confusion
        if (avgDistance > this.thresholds.saccadeDistance) {
            // Could trigger a different type of confusion event
            // For now, we'll use zone-based detection
        }
    }

    triggerConfusionEvent(zone) {
        const event = {
            zone: zone.name,
            timestamp: Date.now(),
            dwellTime: zone.dwellTime,
            revisitCount: zone.revisitCount,
            element: zone.element
        };

        this.confusionEvents.push(event);
        this.metrics.confusionHotspots.push(zone.name);

        // Notify adaptive UI
        if (this.onConfusionDetected) {
            this.onConfusionDetected(event);
        }

        // Save to localStorage for dashboard
        this.saveMetrics();
    }

    clearConfusionEvent(zone) {
        zone.isConfused = false;
        
        if (this.onConfusionCleared) {
            this.onConfusionCleared(zone);
        }
    }

    setConfusionCallback(callback) {
        this.onConfusionDetected = callback;
    }

    setConfusionClearedCallback(callback) {
        this.onConfusionCleared = callback;
    }

    getConfusionEvents() {
        return this.confusionEvents;
    }

    getZoneMetrics() {
        const metrics = {};
        for (const [name, zoneData] of this.zones) {
            metrics[name] = {
                dwellTime: zoneData.dwellTime,
                revisitCount: zoneData.revisitCount,
                isConfused: zoneData.isConfused
            };
        }
        return metrics;
    }

    getConfusionHotspots() {
        const hotspots = [];
        for (const [name, zoneData] of this.zones) {
            if (zoneData.isConfused) {
                hotspots.push({
                    zone: name,
                    dwellTime: zoneData.dwellTime,
                    revisitCount: zoneData.revisitCount
                });
            }
        }
        return hotspots;
    }

    saveMetrics() {
        const data = {
            confusionEvents: this.confusionEvents,
            metrics: this.metrics,
            timestamp: Date.now()
        };
        localStorage.setItem('confusionMetrics', JSON.stringify(data));
    }

    loadMetrics() {
        const data = localStorage.getItem('confusionMetrics');
        if (data) {
            const parsed = JSON.parse(data);
            this.confusionEvents = parsed.confusionEvents || [];
            this.metrics = parsed.metrics || this.metrics;
        }
    }

    reset() {
        this.confusionEvents = [];
        this.metrics = {
            totalDwellTime: 0,
            totalRevisits: 0,
            confusionHotspots: []
        };
        
        for (const [name, zoneData] of this.zones) {
            zoneData.dwellTime = 0;
            zoneData.revisitCount = 0;
            zoneData.isConfused = false;
            zoneData.gazePoints = [];
            zoneData.lastVisitTime = 0;
        }
        
        localStorage.removeItem('confusionMetrics');
    }
}

// Export for use in other files
const confusionDetector = new ConfusionDetector();

