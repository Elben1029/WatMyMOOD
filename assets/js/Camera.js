export class Camera {
    constructor(videoElement, canvasElement, emojiMap) {
        this.video = videoElement;
        this.canvas = canvasElement;
        this.emojiMap = emojiMap;
        this.isMonitoring = false;
        this.monitorData = { sample: 0, scores: {} };
        this.displaySize = { width: 720, height: 560 };
    }

    async start() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: {} });
            this.video.srcObject = stream;
            return true;
        } catch (err) {
            console.error("Camera Access Denied", err);
            return false;
        }
    }

    stop() {
        const stream = this.video.srcObject;
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            this.video.srcObject = null;
            const ctx = this.canvas.getContext('2d');
            ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    // encapsulated detection logic
    async runDetectionLoop(modelsLoaded, onDetect) {
        faceapi.matchDimensions(this.canvas, this.displaySize);

        setInterval(async () => {
            if (!this.video.srcObject || !modelsLoaded) return;

            const detections = await faceapi.detectAllFaces(this.video, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceExpressions();

            const ctx = this.canvas.getContext('2d', { willReadFrequently: true });
            ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            if (detections && detections.length > 0) {
                const resized = faceapi.resizeResults(detections, this.displaySize);

                // if monitoring is active, accumulate score
                if (this.isMonitoring) {
                    this.monitorData.samples++;
                    Object.keys(detections[0].expressions).forEach(emo => {
                        this.monitorData.scores[emo] = (this.monitorData.scores[emo] || 0) + detections[0].expressions[emo];
                    });
                }

                // draw visuals
                faceapi.draw.drawDetections(this.canvas, resized);
                faceapi.draw.drawFaceLandmarks(this.canvas, resized);

                // callback for UI updates (like the emoji above the head)
                onDetect(resized);

                    }
                }, 150);

            
        }
           // Inside the Camera class in Camera.js
         startMonitoring(duration) {
         this.isMonitoring = true;
         this.monitorData = { 
              samples: 0, 
              scores: { happy: 0, sad: 0, neutral: 0, angry: 0, surprised: 0, fearful: 0, disgusted: 0 } 
              };
              return new Promise((resolve) => {
              setTimeout(() => {
                     this.isMonitoring = false;
                     
            // Calculate averages before returning
            const averages = {};
            if (this.monitorData.samples > 0) {
                Object.keys(this.monitorData.scores).forEach(emo => {
                    averages[emo] = this.monitorData.scores[emo] / this.monitorData.samples;
                });
            }
            resolve(averages);
        }, duration * 1000);
    });
   }
}
