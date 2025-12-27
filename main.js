// Main Application Initialization
document.addEventListener('DOMContentLoaded', async () => {
    // Check for consent
    checkConsent();
    
    // Setup event listeners
    setupConsentModal();
    setupCalibration();
    setupTrackingIndicator();
    setupSubmitButton();
    adaptiveUI.setupChatbot();
    adaptiveUI.setupFeeBreakdown();

    // Load saved metrics
    confusionDetector.loadMetrics();
});

function checkConsent() {
    const consent = localStorage.getItem('eyeTrackingConsent');
    
    if (consent !== 'accepted') {
        showConsentModal();
    } else {
        // User has consented, initialize tracking
        initializeTracking();
    }
}

function showConsentModal() {
    const modal = document.getElementById('consentModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function setupConsentModal() {
    const acceptBtn = document.getElementById('acceptConsent');
    const declineBtn = document.getElementById('declineConsent');

    if (acceptBtn) {
        acceptBtn.addEventListener('click', () => {
            localStorage.setItem('eyeTrackingConsent', 'accepted');
            const modal = document.getElementById('consentModal');
            if (modal) {
                modal.classList.remove('active');
            }
            initializeTracking();
        });
    }

    if (declineBtn) {
        declineBtn.addEventListener('click', () => {
            localStorage.setItem('eyeTrackingConsent', 'declined');
            const modal = document.getElementById('consentModal');
            if (modal) {
                modal.classList.remove('active');
            }
            // Show message that tracking is disabled
            alert('Eye tracking is disabled. You can enable it later in the Privacy dashboard.');
        });
    }
}

async function initializeTracking() {
    // Wait for WebGazeJS to load
    if (typeof webgazer === 'undefined') {
        setTimeout(initializeTracking, 100);
        return;
    }

    // Initialize eye tracker
    const initialized = await eyeTracker.initialize();
    
    if (initialized) {
        // Show calibration modal
        showCalibrationModal();
    } else {
        console.error('Failed to initialize eye tracker');
    }
}

function showCalibrationModal() {
    const modal = document.getElementById('calibrationModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function setupCalibration() {
    const startBtn = document.getElementById('startCalibration');
    const skipBtn = document.getElementById('skipCalibration');
    
    const startTrackingFlow = () => {
        // Close calibration modal
        const modal = document.getElementById('calibrationModal');
        if (modal) {
            modal.classList.remove('active');
        }
        
        // Re-define zones after calibration (in case page layout changed)
        confusionDetector.defineZones();
        
        // Wait a bit for zones to be defined
        setTimeout(() => {
            // Start tracking
            eyeTracker.startTracking();
            
            // Connect gaze updates to confusion detector
            eyeTracker.setGazeCallback((gaze) => {
                confusionDetector.processGaze(gaze);
                // Visual feedback - show gaze point (for debugging)
                if (confusionDetector.showGazeDot) {
                    showGazePoint(gaze);
                }
            });
            
            // Adjust smoothing based on performance - start with balanced setting
            eyeTracker.setSmoothingFactor(0.5); // Balanced smoothing (0.5 = 50% new, 50% old)
            
            // Connect confusion detection to adaptive UI
            confusionDetector.setConfusionCallback((event) => {
                console.log('Confusion detected in zone:', event.zone);
                adaptiveUI.handleConfusion(event);
            });
            
            confusionDetector.setConfusionClearedCallback((zone) => {
                adaptiveUI.handleConfusionCleared(zone);
            });
            
            // Check if Smart Connect might be interfering
            checkSmartConnect();
            
            // Show success message
            showTrackingStartedMessage();
            
            // Start status monitoring
            startStatusMonitoring();
        }, 1500);
    };
    
    if (startBtn) {
        startBtn.addEventListener('click', async () => {
            startBtn.disabled = true;
            startBtn.textContent = 'Calibrating...';
            
            await eyeTracker.startCalibration();
            startTrackingFlow();
        });
    }
    
    if (skipBtn) {
        skipBtn.addEventListener('click', () => {
            // Enable mouse fallback immediately
            eyeTracker.enableMouseFallback();
            startTrackingFlow();
        });
    }
}

function setupTrackingIndicator() {
    const indicator = document.getElementById('trackingIndicator');
    
    if (indicator) {
        indicator.addEventListener('click', () => {
            eyeTracker.toggleTracking();
        });
    }
}

function setupSubmitButton() {
    const submitBtn = document.getElementById('submitButton');
    
    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            // Record completion time
            const startTime = localStorage.getItem('checkoutStartTime');
            if (startTime) {
                const completionTime = Date.now() - parseInt(startTime);
                saveCheckoutMetrics(completionTime);
            }
            
            // Show success message
            alert('Purchase completed successfully! 🎉');
            
            // Reset for next session
            resetSession();
        });
    }
    
    // Record start time when page loads
    if (!localStorage.getItem('checkoutStartTime')) {
        localStorage.setItem('checkoutStartTime', Date.now().toString());
    }
}

function saveCheckoutMetrics(completionTime) {
    const metrics = {
        completionTime: completionTime,
        timestamp: Date.now(),
        confusionEvents: confusionDetector.getConfusionEvents().length,
        helpTriggered: adaptiveUI.helpChatbotVisible ? 1 : 0
    };
    
    // Get existing sessions
    let sessions = JSON.parse(localStorage.getItem('checkoutSessions') || '[]');
    sessions.push(metrics);
    
    // Keep only last 50 sessions
    if (sessions.length > 50) {
        sessions = sessions.slice(-50);
    }
    
    localStorage.setItem('checkoutSessions', JSON.stringify(sessions));
}

function resetSession() {
    localStorage.removeItem('checkoutStartTime');
    confusionDetector.reset();
    eyeTracker.clearGazeData();
    adaptiveUI.hideHelpChatbot();
}

function checkSmartConnect() {
    // Show warning about Smart Connect after a delay
    setTimeout(() => {
        const warning = document.getElementById('smartConnectWarning');
        if (warning) {
            warning.style.display = 'block';
            setTimeout(() => {
                if (warning) warning.style.display = 'none';
            }, 10000); // Auto-hide after 10 seconds
        }
    }, 2000);
}

// Visual feedback functions
function showGazePoint(gaze) {
    // Remove existing gaze point
    let gazeDot = document.getElementById('gazeDot');
    if (!gazeDot) {
        gazeDot = document.createElement('div');
        gazeDot.id = 'gazeDot';
        gazeDot.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: rgba(102, 126, 234, 0.6);
            border-radius: 50%;
            pointer-events: none;
            z-index: 9999;
            transition: all 0.1s;
        `;
        document.body.appendChild(gazeDot);
    }
    
    gazeDot.style.left = `${gaze.x - 5}px`;
    gazeDot.style.top = `${gaze.y - 5}px`;
}

function showTrackingStartedMessage() {
    // Create a temporary notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: #4caf50;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideIn 0.3s;
        max-width: 300px;
    `;
    const status = eyeTracker.getStatus();
    notification.innerHTML = `
        ✅ Tracking active!<br>
        <small>Mode: ${status.useMouseFallback ? '🖱️ Mouse (WebGazeJS not working)' : '👁️ Eye Tracking (Smoothed)'}</small><br>
        <small>Tip: ${status.useMouseFallback ? 'Move your mouse' : 'Look'} at the "Total" section for 3+ seconds</small>
        <br><small style="opacity:0.8;">Press 'D' for gaze dot, 'S' for status, '+/-' to adjust smoothing</small>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s';
        setTimeout(() => notification.remove(), 5000);
    }, 5000);
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'd' || e.key === 'D') {
            confusionDetector.showGazeDot = !confusionDetector.showGazeDot;
            const gazeDot = document.getElementById('gazeDot');
            if (gazeDot) {
                gazeDot.style.display = confusionDetector.showGazeDot ? 'block' : 'none';
            }
            console.log('Gaze visualization:', confusionDetector.showGazeDot ? 'ON' : 'OFF');
        }
        
        // Adjust smoothing with +/- keys
        if (e.key === '+' || e.key === '=') {
            const current = eyeTracker.smoothingFactor;
            eyeTracker.setSmoothingFactor(Math.min(1, current + 0.1));
            console.log('Smoothing increased to:', eyeTracker.smoothingFactor);
        }
        if (e.key === '-' || e.key === '_') {
            const current = eyeTracker.smoothingFactor;
            eyeTracker.setSmoothingFactor(Math.max(0, current - 0.1));
            console.log('Smoothing decreased to:', eyeTracker.smoothingFactor);
        }
    });
}

// Status monitoring
function startStatusMonitoring() {
    const statusPanel = document.createElement('div');
    statusPanel.id = 'statusPanel';
    statusPanel.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 15px;
        border-radius: 8px;
        font-size: 12px;
        z-index: 10000;
        max-width: 300px;
        display: none;
    `;
    document.body.appendChild(statusPanel);
    
    // Toggle with 'S' key
    let isVisible = false;
    document.addEventListener('keydown', (e) => {
        if (e.key === 's' || e.key === 'S') {
            isVisible = !isVisible;
            statusPanel.style.display = isVisible ? 'block' : 'none';
        }
    });
    
    // Update status every second
    setInterval(() => {
        if (isVisible) {
            const status = eyeTracker.getStatus();
            const zoneCount = confusionDetector.zones.size;
            const confusionCount = confusionDetector.getConfusionEvents().length;
            
            statusPanel.innerHTML = `
                <strong>📊 Status Panel (Press 'S' to toggle)</strong><br>
                Tracking: ${status.isTracking ? '✅' : '❌'}<br>
                Mode: ${status.useMouseFallback ? '🖱️ Mouse' : '👁️ Eye'}<br>
                Gaze Points: ${status.gazeReceivedCount}<br>
                Recent Gaze: ${status.hasRecentGaze ? '✅' : '❌'}<br>
                Smoothing: ${eyeTracker.smoothingFactor.toFixed(2)}<br>
                Zones: ${zoneCount}<br>
                Confusion Events: ${confusionCount}<br>
                <small style="opacity:0.7;">Press 'D' for gaze dot, +/- for smoothing</small>
            `;
        }
    }, 1000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);

