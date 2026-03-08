import { Camera } from './Camera.js';
import { Analyzer } from './Analyzer.js';
import { FriendlyMessages } from './FriendlyMessages.js';

const emojiMap = { neutral: "😐", happy: "😊", sad: "😢", angry: "😡", fearful: "😨", disgusted: "🤢", surprised: "😲" };

// Initialize objects
const camera = new Camera(document.getElementById('video'), document.getElementById('overlay'), emojiMap);
const analyzer = new Analyzer(emojiMap);
const moodLib = new FriendlyMessages(); 
let modelsLoaded = false;

async function init() {
    const MODEL_PATH = 'assets/models';
    try {
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_PATH),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_PATH),
            faceapi.nets.faceExpressionNet.loadFromUri(MODEL_PATH)
        ]);
        modelsLoaded = true;
        document.getElementById('status-text').innerText = "AI Ready!";

        // Start Camera Listener
        document.getElementById('btn-camera').addEventListener('click', async () => {
            const success = await camera.start();
            if (success) {
                toggleUI(true);
                document.getElementById('video').play();
            }
        });

        // Stop Camera Listener (Moved inside init for consistency)
        document.getElementById('btn-stop').addEventListener('click', () => {
            camera.stop();
            toggleUI(false);
        });

    } catch (e) {
        document.getElementById('status-text').innerText = "Model Error";
        console.error(e);
    }

    camera.runDetectionLoop(modelsLoaded, (resizedDetections) => {
        const ctx = camera.canvas.getContext('2d');
        resizedDetections.forEach(d => {
            const emotion = Object.entries(d.expressions).reduce((a, b) => a[1] > b[1] ? a : b)[0];
            const { x, y, width } = d.detection.box;
            ctx.font = `${Math.floor(width * 0.5)}px Arial`;
            ctx.fillText(emojiMap[emotion], x + (width / 2) - 15, y - 10);
        });
    });
}

// Monitor Button
document.getElementById('btn-monitor').addEventListener('click', async () => {
    const duration = parseInt(document.getElementById('monitor-duration').value);
    const timerDisplay = document.getElementById('monitor-timer');
    const secondsDisplay = document.getElementById('timer-seconds');

    timerDisplay.style.display = 'block';
    let timeLeft = duration;
    secondsDisplay.innerText = timeLeft;

    const countdown = setInterval(() => {
        timeLeft--;
        secondsDisplay.innerText = timeLeft;
        if (timeLeft <= 0) clearInterval(countdown);
    }, 1000);

    const averages = await camera.startMonitoring(duration);
    timerDisplay.style.display = 'none';

    if (Object.keys(averages).length > 0) {
        const topMood = Object.entries(averages).reduce((a, b) => a[1] > b[1] ? a : b)[0];
        document.getElementById('analysis-status').innerText = `LIVE RESULT: ${topMood.toUpperCase()}`;
        displayMoodChart(averages);
    }
});

// Analyze Button
document.getElementById('btn-analyze').addEventListener('click', async () => {
    const files = document.getElementById('upload-media').files;
    if (files.length === 0) return alert("Select files first!");

    document.getElementById('analysis-status').innerText = "Processing...";
    document.getElementById('mood-chart-container').style.display = 'none';

    if (files[0].type.startsWith('video/')) {
        const { scores } = await analyzer.processVideo(files[0]);
        displayMoodChart(scores);
    } else {
        const { totals } = await analyzer.processPhotos(files);
        displayMoodChart(totals);
    }
});

function displayMoodChart(scores) {
    const container = document.getElementById('mood-chart-container');
    const barsWrapper = document.getElementById('mood-bars');
    container.style.display = 'block';
    barsWrapper.innerHTML = '';

    Object.entries(scores).sort((a, b) => b[1] - a[1]).forEach(([emotion, score]) => {
        const percentage = (score * 100).toFixed(1);
        if (percentage < 1) return;
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.marginBottom = '5px';
        row.innerHTML = `
            <div class="mood-label">${emotion.toUpperCase()}</div>
            <div class="mood-bar-row" style="flex-grow: 1;">
                <div class="mood-bar-fill" style="width: ${percentage}%">${percentage}%</div>
            </div>`;
        barsWrapper.appendChild(row);
    });

    // Comfort Message Trigger
    const topMood = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
    const message = moodLib.getMessage(topMood);
    const statusElement = document.getElementById('analysis-status');
    statusElement.innerHTML += `<div class="comfort-msg">${message}</div>`;
}

function toggleUI(isStreaming) {
    document.getElementById('btn-camera').style.display = isStreaming ? 'none' : 'inline-block';
    document.getElementById('btn-stop').style.display = isStreaming ? 'inline-block' : 'none';
}

// start the app
init();