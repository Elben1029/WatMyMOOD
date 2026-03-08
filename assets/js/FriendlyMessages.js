export class FriendlyMessages {
    constructor() {
        this.messages = {
            happy: "Your energy is contagious! Keep spreading that sunshine. 😊",
            sad: "It's okay not to be okay. Take a deep breath; you're doing your best. ☕",
            neutral: "A moment of calm is a powerful thing. Stay grounded. 🧘",
            angry: "Take a moment to reset. Peace begins with a single breath. 🌬️",
            surprised: "Life is full of unexpected moments! Embrace the wonder. 😲",
            fearful: "Courage isn't the absence of fear, but the triumph over it. You've got this. 🛡️",
            disgusted: "Focus on the things that bring you peace and let the rest go. ✨"
        };
    }

    getMessage(emotion) {
        return this.messages[emotion.toLowerCase()] || "Keep moving forward, one step at a time.";
    }
}