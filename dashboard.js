// Analytics Dashboard
let confusionChart, dwellTimeChart;

document.addEventListener('DOMContentLoaded', () => {
    loadMetrics();
    loadHeatmap();
    setupCharts();
    loadHotspots();
    loadTimeline();
    setupDashboardControls();
});

function loadMetrics() {
    // Load checkout sessions
    const sessions = JSON.parse(localStorage.getItem('checkoutSessions') || '[]');
    
    // Calculate average checkout time
    if (sessions.length > 0) {
        const avgTime = sessions.reduce((sum, s) => sum + s.completionTime, 0) / sessions.length;
        const avgTimeSeconds = Math.round(avgTime / 1000);
        document.getElementById('avgCheckoutTime').textContent = `${avgTimeSeconds}s`;
    }

    // Load confusion events
    const confusionData = JSON.parse(localStorage.getItem('confusionMetrics') || '{}');
    const confusionEvents = confusionData.confusionEvents || [];
    document.getElementById('confusionEvents').textContent = confusionEvents.length;

    // Calculate conversion rate (simplified - assume all sessions are conversions)
    const conversionRate = sessions.length > 0 ? 100 : 0;
    document.getElementById('conversionRate').textContent = `${conversionRate}%`;

    // Count help triggered
    const helpTriggered = sessions.reduce((sum, s) => sum + (s.helpTriggered || 0), 0);
    document.getElementById('helpTriggered').textContent = helpTriggered;
}

function loadHeatmap() {
    const canvas = document.getElementById('heatmapCanvas');
    if (!canvas) return;

    // Set canvas size
    const container = canvas.parentElement;
    canvas.width = container.offsetWidth;
    canvas.height = 500;

    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Load gaze data (if available)
    const confusionData = JSON.parse(localStorage.getItem('confusionMetrics') || '{}');
    const confusionEvents = confusionData.confusionEvents || [];

    if (confusionEvents.length === 0) {
        // Draw placeholder message
        ctx.fillStyle = '#999';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('No gaze data available yet', canvas.width / 2, canvas.height / 2);
        return;
    }

    // Create a simple heatmap based on confusion events
    // Map zones to approximate positions on a checkout page layout
    const zonePositions = {
        'card-number': { x: 0.1, y: 0.2, width: 0.35, height: 0.1 },
        'expiry': { x: 0.1, y: 0.35, width: 0.15, height: 0.1 },
        'cvv': { x: 0.3, y: 0.35, width: 0.15, height: 0.1 },
        'name': { x: 0.1, y: 0.5, width: 0.35, height: 0.1 },
        'terms': { x: 0.1, y: 0.65, width: 0.35, height: 0.1 },
        'total': { x: 0.6, y: 0.4, width: 0.3, height: 0.15 },
        'tax': { x: 0.6, y: 0.3, width: 0.3, height: 0.1 },
        'fee-breakdown': { x: 0.6, y: 0.55, width: 0.3, height: 0.2 },
        'submit': { x: 0.6, y: 0.8, width: 0.3, height: 0.1 }
    };

    // Count events per zone
    const zoneIntensity = {};
    confusionEvents.forEach(event => {
        const zone = event.zone;
        zoneIntensity[zone] = (zoneIntensity[zone] || 0) + 1;
    });

    // Draw heatmap
    Object.keys(zoneIntensity).forEach(zone => {
        const pos = zonePositions[zone];
        if (!pos) return;

        const intensity = zoneIntensity[zone];
        const maxIntensity = Math.max(...Object.values(zoneIntensity));
        const normalizedIntensity = intensity / maxIntensity;

        const x = pos.x * canvas.width;
        const y = pos.y * canvas.height;
        const width = pos.width * canvas.width;
        const height = pos.height * canvas.height;
        const centerX = x + width / 2;
        const centerY = y + height / 2;

        // Draw heatmap circle with gradient
        const radius = Math.max(width, height) * 0.8;
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        
        const opacity = normalizedIntensity * 0.7;
        gradient.addColorStop(0, `rgba(255, 0, 0, ${opacity})`);
        gradient.addColorStop(0.3, `rgba(255, 165, 0, ${opacity * 0.7})`);
        gradient.addColorStop(0.6, `rgba(255, 255, 0, ${opacity * 0.4})`);
        gradient.addColorStop(1, `rgba(255, 255, 255, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();

        // Draw zone label
        ctx.fillStyle = '#667eea';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(zone, centerX, centerY - 5);
        ctx.fillStyle = '#333';
        ctx.font = '10px Arial';
        ctx.fillText(`${intensity} events`, centerX, centerY + 10);
    });
}

function setupCharts() {
    // Confusion Events Over Time Chart
    const confusionCtx = document.getElementById('confusionChart');
    if (confusionCtx) {
        const confusionData = JSON.parse(localStorage.getItem('confusionMetrics') || '{}');
        const events = confusionData.confusionEvents || [];
        
        // Group events by time (last 10 time periods)
        const timeGroups = {};
        events.forEach(event => {
            const time = new Date(event.timestamp).toLocaleTimeString();
            const hour = new Date(event.timestamp).getHours();
            if (!timeGroups[hour]) {
                timeGroups[hour] = 0;
            }
            timeGroups[hour]++;
        });

        const labels = Object.keys(timeGroups).sort((a, b) => a - b).map(h => `${h}:00`);
        const data = Object.keys(timeGroups).sort((a, b) => a - b).map(h => timeGroups[h]);

        confusionChart = new Chart(confusionCtx, {
            type: 'line',
            data: {
                labels: labels.length > 0 ? labels : ['No data'],
                datasets: [{
                    label: 'Confusion Events',
                    data: data.length > 0 ? data : [0],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // Zone Dwell Time Chart
    const dwellCtx = document.getElementById('dwellTimeChart');
    if (dwellCtx) {
        const confusionData = JSON.parse(localStorage.getItem('confusionMetrics') || '{}');
        const events = confusionData.confusionEvents || [];
        
        // Calculate total dwell time per zone
        const zoneDwellTime = {};
        events.forEach(event => {
            if (!zoneDwellTime[event.zone]) {
                zoneDwellTime[event.zone] = 0;
            }
            zoneDwellTime[event.zone] += event.dwellTime || 0;
        });

        const zoneLabels = Object.keys(zoneDwellTime);
        const zoneData = Object.values(zoneDwellTime).map(t => Math.round(t / 1000)); // Convert to seconds

        dwellTimeChart = new Chart(dwellCtx, {
            type: 'bar',
            data: {
                labels: zoneLabels.length > 0 ? zoneLabels : ['No data'],
                datasets: [{
                    label: 'Dwell Time (seconds)',
                    data: zoneData.length > 0 ? zoneData : [0],
                    backgroundColor: '#667eea',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

function loadHotspots() {
    const confusionData = JSON.parse(localStorage.getItem('confusionMetrics') || '{}');
    const events = confusionData.confusionEvents || [];
    
    // Group by zone
    const hotspots = {};
    events.forEach(event => {
        if (!hotspots[event.zone]) {
            hotspots[event.zone] = {
                zone: event.zone,
                count: 0,
                totalDwellTime: 0,
                totalRevisits: 0
            };
        }
        hotspots[event.zone].count++;
        hotspots[event.zone].totalDwellTime += event.dwellTime || 0;
        hotspots[event.zone].totalRevisits += event.revisitCount || 0;
    });

    const hotspotsList = document.getElementById('hotspotsList');
    if (!hotspotsList) return;

    if (Object.keys(hotspots).length === 0) {
        hotspotsList.innerHTML = '<p class="no-data">No confusion detected yet. Complete a checkout to see data.</p>';
        return;
    }

    hotspotsList.innerHTML = '';
    Object.values(hotspots).forEach(hotspot => {
        const item = document.createElement('div');
        item.className = 'hotspot-item';
        item.innerHTML = `
            <strong>${hotspot.zone}</strong>
            <p>Confusion Events: ${hotspot.count}</p>
            <p>Total Dwell Time: ${Math.round(hotspot.totalDwellTime / 1000)}s</p>
            <p>Total Revisits: ${hotspot.totalRevisits}</p>
        `;
        hotspotsList.appendChild(item);
    });
}

function loadTimeline() {
    const sessions = JSON.parse(localStorage.getItem('checkoutSessions') || '[]');
    const confusionData = JSON.parse(localStorage.getItem('confusionMetrics') || '{}');
    const events = confusionData.confusionEvents || [];

    const timeline = document.getElementById('timelineContainer');
    if (!timeline) return;

    if (sessions.length === 0 && events.length === 0) {
        timeline.innerHTML = '<p class="no-data">No session data available yet.</p>';
        return;
    }

    timeline.innerHTML = '';

    // Combine sessions and events, sort by timestamp
    const timelineItems = [
        ...sessions.map(s => ({ type: 'session', ...s })),
        ...events.map(e => ({ type: 'confusion', ...e }))
    ].sort((a, b) => a.timestamp - b.timestamp);

    timelineItems.forEach(item => {
        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        
        const time = new Date(item.timestamp).toLocaleTimeString();
        const eventText = item.type === 'session' 
            ? `Checkout completed in ${Math.round(item.completionTime / 1000)}s`
            : `Confusion detected in ${item.zone}`;
        
        timelineItem.innerHTML = `
            <div class="event">${eventText}</div>
            <div class="time">${time}</div>
        `;
        timeline.appendChild(timelineItem);
    });
}

function setupDashboardControls() {
    const resetBtn = document.getElementById('resetData');
    const exportBtn = document.getElementById('exportReport');

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all analytics data?')) {
                localStorage.removeItem('confusionMetrics');
                localStorage.removeItem('checkoutSessions');
                location.reload();
            }
        });
    }

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            exportReport();
        });
    }
}

function exportReport() {
    const report = {
        metrics: {
            avgCheckoutTime: document.getElementById('avgCheckoutTime').textContent,
            confusionEvents: document.getElementById('confusionEvents').textContent,
            conversionRate: document.getElementById('conversionRate').textContent,
            helpTriggered: document.getElementById('helpTriggered').textContent
        },
        confusionMetrics: localStorage.getItem('confusionMetrics'),
        checkoutSessions: localStorage.getItem('checkoutSessions'),
        exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-report-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('Analytics report exported!');
}

