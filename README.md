# 👁️ Payment Confusion Detector - "The Clarity Guardian"

A computer vision system that monitors eye movements during checkout and provides real-time contextual help when confusion is detected.

## 🎯 Project Overview

This project detects user confusion during payment checkout by analyzing eye movement patterns (fixations, saccades, revisits) and automatically provides helpful interventions like tooltips, expanded information, or chatbot assistance.

## ✨ Features

- **Real-time Eye Tracking**: Uses WebGazeJS to track where users are looking on the screen
- **Confusion Detection**: Identifies confusion patterns based on:
  - Dwell time on specific areas (>5 seconds)
  - Repeated visits to the same section (>3 revisits)
  - Erratic eye movements (rapid saccades)
- **Adaptive UI**: Automatically responds with:
  - Visual highlights on confusing elements
  - Contextual tooltips
  - Auto-expanded fee breakdowns
  - Help chatbot after sustained confusion
- **Privacy-First**: All processing happens locally, no data sent to servers
- **Analytics Dashboard**: Visualize gaze patterns, confusion hotspots, and checkout metrics

## 🚀 Quick Start

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge)
- Webcam access (required for eye tracking)
- A local web server (to avoid CORS issues)

### Installation

1. **Download/Clone the project files**

2. **Start a local web server**

   You can use Python's built-in server:
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   ```

   Or use Node.js http-server:
   ```bash
   npx http-server -p 8000
   ```

3. **Open in browser**

   Navigate to: `http://localhost:8000`

4. **Grant camera permissions**

   When prompted, allow camera access for eye tracking.

## 📖 How to Use

### First Time Setup

1. **Consent**: You'll see a consent modal explaining how eye tracking works. Click "I Accept" to proceed.

2. **Calibration**: 
   - Click "Start Calibration"
   - Look at each dot as it appears on screen (9 dots total)
   - This helps the system understand your eye movements

3. **Start Shopping**: 
   - Fill out the checkout form
   - The system will track your eye movements
   - If confusion is detected, you'll see helpful tooltips and highlights

### Pages

- **Checkout Page** (`index.html`): Main payment page with eye tracking
- **Privacy Dashboard** (`privacy.html`): View and control your privacy settings
- **Analytics Dashboard** (`dashboard.html`): See heatmaps, metrics, and confusion data

## 🏗️ Project Structure

```
.
├── index.html              # Main checkout page
├── privacy.html            # Privacy dashboard
├── dashboard.html          # Analytics dashboard
├── styles.css              # All styling
├── eyeTracker.js           # WebGazeJS integration
├── confusionDetector.js    # Confusion detection algorithm
├── adaptiveUI.js           # UI response system
├── main.js                 # Main application logic
├── privacy.js              # Privacy controls
├── dashboard.js            # Analytics visualization
└── README.md               # This file
```

## 🔧 Technical Details

### Eye Tracking
- Uses **WebGazeJS** library for gaze prediction
- Calibration with 9-point grid
- Real-time gaze coordinate streaming

### Confusion Detection Algorithm
- **Dwell Time**: Tracks how long user looks at each zone
- **Revisit Count**: Tracks how many times user returns to same zone
- **Saccade Detection**: Measures distance between gaze points

### Thresholds
- Dwell time: >5 seconds
- Revisits: >3 times
- Saccade distance: >300 pixels

### Privacy
- All data processed locally in browser
- No images or video stored
- Only gaze coordinates tracked
- One-click disable option
- Data export available

## 📊 Analytics Metrics

The dashboard shows:
- Average checkout completion time
- Number of confusion events
- Conversion rate
- Help chatbot triggers
- Gaze heatmap visualization
- Confusion hotspots
- Session timeline

## 🎨 Customization

### Adjust Confusion Thresholds

Edit `confusionDetector.js`:
```javascript
this.thresholds = {
    dwellTime: 5000,      // milliseconds
    revisitCount: 3,      // number of revisits
    saccadeDistance: 300   // pixels
};
```

### Change Tooltip Messages

Edit `adaptiveUI.js` in the `getTooltipMessage()` function.

### Modify UI Zones

Add `data-zone="zone-name"` attribute to any HTML element to track it.

## 🐛 Troubleshooting

### Camera not working
- Make sure you've granted camera permissions
- Check browser settings for camera access
- Try refreshing the page

### Calibration not working
- Ensure good lighting
- Sit at a comfortable distance from screen
- Make sure your face is clearly visible

### No confusion detected
- Try looking at the same area for more than 5 seconds
- Return to the same section multiple times
- The system needs time to build up data

## 🔒 Privacy & Security

- **No server communication**: All processing happens in your browser
- **No data storage**: Gaze data only exists during your session
- **Opt-out anytime**: Disable tracking with one click
- **Transparent**: See exactly what data is being processed

## 📝 Notes for Hackathon

This project demonstrates:
- Real-time computer vision application
- User experience optimization
- Privacy-first design
- Data visualization
- Adaptive UI systems

## 🤝 Contributing

This is a hackathon project. Feel free to:
- Add more confusion detection patterns
- Improve the UI/UX
- Add more analytics features
- Enhance privacy controls

## 📄 License

This project is created for educational/hackathon purposes.

## 🙏 Acknowledgments

- WebGazeJS for eye tracking capabilities
- Chart.js for data visualization
- All open-source contributors

---

**Built with ❤️ for Finnovate Hackathon - Track 5**

