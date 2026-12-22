/** 零外部依赖的 WebAudio 复古合成音效管理器（作为 AudioClip 加载前或缺失时的兜底） */
export class RetroSound {
    private ctx: AudioContext | null = null;
    public enabled = true;

    public unlock() {
        try {
            const AudioCtx = (globalThis as any).AudioContext || (globalThis as any).webkitAudioContext;
            if (!AudioCtx) return;
            if (!this.ctx) {
                this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
        } catch {
            // 音频环境不可用时安全忽略
        }
    }

    /** 切到后台时挂起合成音频上下文，避免后台持续占用音频通道 */
    public suspend() {
        try {
            if (this.ctx && this.ctx.state === 'running') {
                this.ctx.suspend().catch(() => {});
            }
        } catch {
            // 安全忽略
        }
    }

    /** 回到前台时恢复合成音频上下文（仅当之前已解锁创建过） */
    public resume() {
        try {
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
        } catch {
            // 安全忽略
        }
    }

    private getRunningCtx(): AudioContext | null {
        try {
            if (!this.ctx || this.ctx.state !== 'running') return null;
            return this.ctx;
        } catch {
            return null;
        }
    }

    private playTone(
        startFreq: number,
        endFreq: number,
        duration: number,
        type: OscillatorType,
        volume: number,
        delay = 0
    ) {
        if (!this.enabled) return;
        const ctx = this.getRunningCtx();
        if (!ctx) return;
        try {
            const now = ctx.currentTime + delay;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(Math.max(20, startFreq), now);
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + duration);
        } catch {
            // 安全跳过
        }
    }

    private playNoise(duration: number, filterFreq: number, volume: number, delay = 0) {
        if (!this.enabled) return;
        const ctx = this.getRunningCtx();
        if (!ctx) return;
        try {
            const now = ctx.currentTime + delay;
            const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
            const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < sampleCount; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const src = ctx.createBufferSource();
            src.buffer = buffer;

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(filterFreq, now);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            src.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            src.start(now);
            src.stop(now + duration);
        } catch {
            // 安全跳过
        }
    }

    public playBuild() {
        this.playTone(330, 440, 0.07, 'square', 0.08, 0);
        this.playTone(494, 587, 0.09, 'triangle', 0.1, 0.06);
    }

    public playUpgrade() {
        this.playTone(440, 440, 0.06, 'triangle', 0.09, 0);
        this.playTone(554, 554, 0.06, 'triangle', 0.09, 0.055);
        this.playTone(659, 880, 0.11, 'triangle', 0.11, 0.11);
    }

    public playArrowHit() {
        this.playTone(760, 260, 0.055, 'triangle', 0.065);
    }

    public playIceHit() {
        this.playTone(1046, 1318, 0.07, 'sine', 0.07, 0);
        this.playTone(1568, 1175, 0.08, 'sine', 0.05, 0.04);
    }

    public playCatapultSplash() {
        this.playNoise(0.16, 650, 0.14);
        this.playTone(150, 52, 0.16, 'sawtooth', 0.1);
    }

    public playMeteor() {
        this.playNoise(0.55, 480, 0.22);
        this.playTone(190, 36, 0.55, 'sawtooth', 0.16);
    }

    public playWallHit() {
        this.playTone(125, 45, 0.14, 'triangle', 0.14);
    }

    public playHit() {
        this.playNoise(0.055, 980, 0.08);
        this.playTone(180, 72, 0.07, 'triangle', 0.09);
    }

    public playHeroVolley() {
        this.playTone(620, 880, 0.05, 'triangle', 0.075, 0);
        this.playTone(740, 1046, 0.05, 'triangle', 0.075, 0.045);
        this.playTone(880, 1244, 0.07, 'triangle', 0.085, 0.09);
    }

    public playVictory() {
        this.playTone(523, 523, 0.11, 'triangle', 0.11, 0);
        this.playTone(659, 659, 0.11, 'triangle', 0.11, 0.11);
        this.playTone(784, 784, 0.11, 'triangle', 0.11, 0.22);
        this.playTone(1046, 1046, 0.28, 'triangle', 0.13, 0.34);
    }

    public playGameOver() {
        this.playTone(392, 370, 0.14, 'square', 0.1, 0);
        this.playTone(349, 330, 0.14, 'square', 0.1, 0.14);
        this.playTone(311, 294, 0.14, 'square', 0.1, 0.28);
        this.playTone(261, 196, 0.3, 'square', 0.12, 0.42);
    }

    public playKingRevive() {
        this.playTone(110, 55, 0.45, 'sawtooth', 0.14, 0);
        this.playTone(220, 440, 0.5, 'triangle', 0.12, 0.12);
        this.playTone(330, 660, 0.45, 'sine', 0.1, 0.25);
        this.playNoise(0.35, 900, 0.12, 0.2);
    }
}
