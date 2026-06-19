/**
 * 音频管理：背景音乐 + 音效
 * BGM：邱乙恩《五彩欢乐气球》
 * SFX：Web Audio API 合成，无需额外文件
 */
const BGM = {
  src: 'assets/bgm.mp4',
  title: '五彩欢乐气球',
  artist: '邱乙恩',
};

const SfxManager = {
  ctx: null,
  enabled: true,

  init() {
    const saved = localStorage.getItem('ylgy_sfx_enabled');
    if (saved === '0') this.enabled = false;
  },

  ensureContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  },

  _tone(freq, start, duration, type, volume) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  },

  /** 点击牌 */
  playClick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const t = ctx.currentTime;
    this._tone(620, t, 0.06, 'sine', 0.22);
    this._tone(880, t + 0.02, 0.05, 'triangle', 0.1);
  },

  /** 三消成功 */
  playMatch() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const t = ctx.currentTime;
    [523, 659, 784].forEach((freq, i) => {
      this._tone(freq, t + i * 0.07, 0.12, 'sine', 0.25);
    });
  },

  /** 过关 */
  playWin() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const t = ctx.currentTime;
    const melody = [523, 659, 784, 1047, 784, 1047, 1319];
    melody.forEach((freq, i) => {
      this._tone(freq, t + i * 0.13, 0.2, 'triangle', 0.28);
    });
    this._tone(1047, t + melody.length * 0.13, 0.4, 'sine', 0.2);
  },

  /** 失败（顺带加上） */
  playLose() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    const t = ctx.currentTime;
    [392, 349, 294].forEach((freq, i) => {
      this._tone(freq, t + i * 0.15, 0.2, 'sawtooth', 0.12);
    });
  },
};

const AudioManager = {
  audio: null,
  enabled: true,
  started: false,

  init() {
    SfxManager.init();

    this.audio = new Audio(BGM.src);
    this.audio.loop = true;
    this.audio.volume = 0.45;
    this.audio.preload = 'auto';

    const saved = localStorage.getItem('ylgy_bgm_enabled');
    if (saved === '0') this.enabled = false;

    this._bindToggle();
    this._bindFirstInteraction();
    this._updateBtn();
  },

  _bindToggle() {
    const btn = document.getElementById('btn-music');
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });
  },

  _bindFirstInteraction() {
    const start = () => {
      SfxManager.ensureContext();
      if (!this.started && this.enabled) this.play();
      document.removeEventListener('click', start);
      document.removeEventListener('touchstart', start);
    };
    document.addEventListener('click', start);
    document.addEventListener('touchstart', start);
  },

  play() {
    if (!this.audio) return;
    this.audio.play().then(() => {
      this.started = true;
    }).catch(() => {});
  },

  pause() {
    if (!this.audio) return;
    this.audio.pause();
  },

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('ylgy_bgm_enabled', this.enabled ? '1' : '0');
    if (this.enabled) {
      this.play();
    } else {
      this.pause();
    }
    this._updateBtn();
  },

  _updateBtn() {
    const btn = document.getElementById('btn-music');
    if (!btn) return;
    btn.textContent = this.enabled ? '🎵' : '🔇';
    btn.title = this.enabled
      ? `背景音乐：${BGM.title} - ${BGM.artist}（点击关闭）`
      : '背景音乐已关闭（点击开启）';
    btn.classList.toggle('muted', !this.enabled);
  },
};

document.addEventListener('DOMContentLoaded', () => AudioManager.init());
