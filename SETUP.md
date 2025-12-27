# 🚀 Quick Setup Guide

## Step 1: Start a Local Server

You need to run this project on a local web server (not just open the HTML file) because:
- WebGazeJS requires a secure context (HTTPS or localhost)
- Some browsers block camera access on file:// URLs

### Option A: C++ Server (Recommended for this project)
```bash
# Windows - Compile and run
compile_server.bat
run_server.bat

# Or manually:
g++ -std=c++17 -o server.exe server.cpp -lws2_32
server.exe 8000

# Linux/Mac - Compile and run
chmod +x compile_server.sh
./compile_server.sh
./server 8000
```

### Option B: Python
```bash
# Navigate to project folder
cd "C:\Users\avani\OneDrive\Desktop\HAckathon\Statememt 5"

# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

### Option C: Node.js
```bash
# Install http-server globally (one time)
npm install -g http-server

# Then run
http-server -p 8000
```

### Option D: VS Code Live Server
1. Install "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## Step 2: Open in Browser

1. Open your browser
2. Go to: `http://localhost:8000`
3. Allow camera access when prompted

## Step 3: First Time Setup

1. **Accept Consent**: Click "I Accept" on the consent modal
2. **Calibrate**: 
   - Click "Start Calibration"
   - Look at each of the 9 dots as they appear
   - Wait for calibration to complete
3. **Start Using**: Fill out the checkout form and watch for confusion detection!

## 🎯 Testing Confusion Detection

To test if confusion detection works:

1. **Dwell Time Test**: 
   - Look at the "Total" section for more than 5 seconds
   - You should see a yellow highlight and tooltip

2. **Revisit Test**:
   - Look at a section, look away, then return to it 3+ times
   - Confusion should be detected

3. **Check Dashboard**:
   - Go to Analytics dashboard
   - See your gaze patterns and confusion events

## ⚠️ Troubleshooting

**Camera not working?**
- Make sure you granted camera permissions
- Check browser settings: `chrome://settings/content/camera`
- Try a different browser (Chrome works best)

**Calibration not working?**
- Ensure good lighting
- Make sure your face is clearly visible
- Sit at a comfortable distance (about 2 feet from screen)

**No confusion detected?**
- The system needs time to collect data
- Try looking at the same area for 5+ seconds
- Return to the same section multiple times

## 📱 Browser Compatibility

- ✅ Chrome (Recommended)
- ✅ Firefox
- ✅ Edge
- ❌ Safari (limited WebGazeJS support)

---

**Need Help?** Check the main README.md for more details!

