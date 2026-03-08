# WatMyMOOD 🧐
**An AI-Powered Emotion Analysis Dashboard**

Built as a Year 3 Software Engineering project at Universiti Malaysia Sabah (UMS). This app uses `face-api.js` to perform real-time facial expression recognition directly in the browser.

## ✨ Features
- **Object-Oriented Design:** Modular JS structure (`Camera.js`, `Analyzer.js`, `FriendlyMessages.js`).
- **Live Monitoring:** 30/60 second emotional trend analysis.
- **Batch Processing:** Upload multiple photos or videos for aggregate mood scoring.
- **Privacy-First:** Zero data is sent to servers; all AI inference happens locally.

## 🚀 Technical Stack
- **Frontend:** HTML5, CSS3 (Glassmorphism UI), JavaScript (ES6 Modules).
- **AI Engine:** face-api.js (TensorFlow.js under the hood).
- **Environment:** Developed on Windows / Tested on Linux Mint.

## 📂 Project Structure
- `/assets/models`: Pre-trained AI weights.
- `/assets/js`: Core logic classes.
- `index.html`: Main dashboard entry point.