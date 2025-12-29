export class Synth {
    constructor() {
        this.activeVoices = new Map();
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
    }

    async noteOn(id, frequency) {
        if (this.ctx.state === "suspended") {
            await this.ctx.resume();
        }

        if (this.activeVoices.has(id)) {
            return;
        }

        const oscillator = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();

        gainNode.gain.value = 0.1;

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, this.ctx.currentTime);

        oscillator.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        oscillator.start();

        this.activeVoices.set(id, { oscillator, gainNode });
    }

    noteOff(id) {
        const voice = this.activeVoices.get(id);

        if (!voice) {
            return;
        }

        const { oscillator, gainNode } = voice;
        const now = this.ctx.currentTime;

        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

        oscillator.stop(now + 0.06);

        setTimeout(() => {
            oscillator.disconnect();
            gainNode.disconnect();
        }, 100);

        this.activeVoices.delete(id);
    }
}

export function getFrequency(note, divisions = 12, rootFrequency = 440) {
    return rootFrequency * Math.pow(2, note / divisions);
}
