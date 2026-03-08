// process the media

export class Analyzer {
    constructor(emojiMap) {
        this.emojiMap = emojiMap;
    }

    async processPhotos(files) {
        let totals = { happy: 0, sad: 0, neutral: 0, angry: 0, surprised: 0, fearful: 0, disgusted: 0 };
        let count = 0;

        for (const file of files) {
            if (!file.type.startsWith('image/')) continue;
            const img = await faceapi.bufferToImage(file);
            const detections = await faceapi.detectAllFaces(img, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();

            detections.forEach(d => {
                count++;
                Object.keys(totals).forEach(emo => {
                    totals[emo] += (d.expressions[emo] || 0);
                });
            });
        }
        if (count > 0) Object.keys(totals).forEach(e => totals[e] /= count);
        return { totals, count };
    }

    async processVideo(file) {
        const videoUrl = URL.createObjectURL(file);
        const tempVideo = document.createElement('video');
        tempVideo.src = videoUrl;
        await new Promise(res => tempVideo.onloadedmetadata = res);

        let scores = { happy: 0, sad: 0, neutral: 0, angry: 0, surprised: 0, fearful: 0, disgusted: 0 };
        let samples = 0;

        for (let i = 0; i < tempVideo.duration; i++) {
            tempVideo.currentTime = i;
            await new Promise(res => tempVideo.onseeked = res);
            const detections = await faceapi.detectAllFaces(tempVideo, new faceapi.TinyFaceDetectorOptions()).withFaceExpressions();
            if (detections.length > 0) {
                samples++;
                Object.keys(scores).forEach(emo => {
                    scores[emo] += (detections[0].expressions[emo] || 0);
                });
            }
        }
        if (samples > 0) Object.keys(scores).forEach(e => scores[e] /= samples);
        URL.revokeObjectURL(videoUrl);
        return { scores, samples };
    }
}