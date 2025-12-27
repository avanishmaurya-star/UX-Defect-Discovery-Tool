// Privacy Dashboard Functionality
document.addEventListener('DOMContentLoaded', () => {
    updatePrivacyStatus();
    setupPrivacyControls();
});

function updatePrivacyStatus() {
    const consent = localStorage.getItem('eyeTrackingConsent');
    const statusIcon = document.getElementById('statusIcon');
    const statusText = document.getElementById('statusText');
    const toggleBtn = document.getElementById('toggleTracking');

    if (consent === 'accepted') {
        if (statusIcon) statusIcon.textContent = '🟢';
        if (statusText) statusText.textContent = 'Active';
        if (toggleBtn) toggleBtn.textContent = 'Disable Tracking';
    } else {
        if (statusIcon) statusIcon.textContent = '🔴';
        if (statusText) statusText.textContent = 'Disabled';
        if (toggleBtn) toggleBtn.textContent = 'Enable Tracking';
    }
}

function setupPrivacyControls() {
    const toggleBtn = document.getElementById('toggleTracking');
    const clearBtn = document.getElementById('clearData');
    const exportBtn = document.getElementById('exportData');

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const consent = localStorage.getItem('eyeTrackingConsent');
            
            if (consent === 'accepted') {
                localStorage.setItem('eyeTrackingConsent', 'declined');
                if (typeof eyeTracker !== 'undefined') {
                    eyeTracker.stopTracking();
                }
            } else {
                localStorage.setItem('eyeTrackingConsent', 'accepted');
                if (typeof eyeTracker !== 'undefined') {
                    eyeTracker.startTracking();
                }
            }
            
            updatePrivacyStatus();
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
                // Clear all tracking data
                localStorage.removeItem('confusionMetrics');
                localStorage.removeItem('checkoutSessions');
                localStorage.removeItem('gazeData');
                
                if (typeof eyeTracker !== 'undefined') {
                    eyeTracker.clearGazeData();
                }
                
                if (typeof confusionDetector !== 'undefined') {
                    confusionDetector.reset();
                }
                
                alert('All data has been cleared.');
            }
        });
    }

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            exportUserData();
        });
    }
}

function exportUserData() {
    const data = {
        confusionMetrics: localStorage.getItem('confusionMetrics'),
        checkoutSessions: localStorage.getItem('checkoutSessions'),
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eye-tracking-data-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('Your data has been exported!');
}

