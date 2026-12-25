/* =====================================================================
   SNAKE PARADISE — Synthesized Web Audio Music & SFX Engine
   Zero external audio files — cheerful looping tropical arcade soundtrack
   that subtly adapts its mood to each unlockable world!
   ===================================================================== */
(function () {
  const SP = (window.SnakeParadise = window.SnakeParadise || {});

  // Cheerful original melodies (MIDI note numbers, null = rest)
  const THEMES = {
    jungle: {
      tempo: 118,
      wave: "triangle",
      bassWave: "sine",
      padWave: "sine",
      melody: [
        72, null, 76, 79, 84, null, 79, 76,
        74, null, 79, 83, 79, 74, null, 71,
        72, null, 76, 79, 81, 84, 81, 79,
        77, null, 74, 72, 74, null, null, null
      ],
      bass: [
        48, null, null, 48, 55, null, null, 55,
        50, null, null, 50, 55, null, 52, null,
        48, null, null, 48, 53, null, null, 53,
        55, null, 50, null, 55, null, null, null
      ],
      chords: [
        [60, 64, 67],
        [59, 62, 67],
        [60, 65, 69],
        [62, 67, 71]
      ]
    },
    desert: {
      tempo: 112,
      wave: "sawtooth",
      bassWave: "triangle",
      padWave: "sine",
      melody: [
        69, null, 73, 76, 74, null, 73, 69,
        71, null, 74, 76, 78, 76, 74, null,
        69, null, 73, 76, 81, null, 78, 76,
        74, null, 73, 71, 69, null, null, null
      ],
      bass: [
        45, null, null, 45, 52, null, null, 45,
        47, null, null, 47, 50, null, 52, null,
        45, null, null, 45, 50, null, null, 50,
        52, null, 47, null, 45, null, null, null
      ],
      chords: [
        [57, 61, 64],
        [59, 62, 66],
        [57, 62, 69],
        [59, 64, 68]
      ]
    },
    neon: {
      tempo: 124,
      wave: "square",
      bassWave: "sawtooth",
      padWave: "triangle",
      melody: [
        69, 72, 76, 81, 79, 76, 72, 76,
        67, 71, 74, 79, 76, 74, 71, 74,
        65, 69, 72, 77, 76, 72, 69, 72,
        64, 67, 71, 76, 74, 71, 67, 71
      ],
      bass: [
        45, 45, 45, 45, 45, 45, 48, 48,
        43, 43, 43, 43, 43, 43, 47, 47,
        41, 41, 41, 41, 41, 41, 45, 45,
        40, 40, 40, 40, 43, 43, 47, 47
      ],
      chords: [
        [57, 60, 64],
        [55, 59, 62],
        [53, 57, 60],
        [52, 55, 59]
      ]
    },
    snow: {
      tempo: 102,
      wave: "sine",
      bassWave: "sine",
      padWave: "sine",
      melody: [
        76, null, 79, null, 84, null, 83, 79,
        74, null, 79, null, 81, null, 79, null,
        72, null, 76, null, 81, null, 79, 76,
        74, null, 76, 79, 76, null, null, null
      ],
      bass: [
        48, null, null, 55, null, null, 48, null,
        50, null, null, 55, null, null, 50, null,
        45, null, null, 52, null, null, 48, null,
        50, null, 55, null, 48, null, null, null
      ],
      chords: [
        [60, 64, 67],
        [59, 62, 67],
        [57, 60, 64],
        [60, 64, 67]
      ]
    }
  };

  // Original, royalty-free synthesized tracks inspired by acoustic, Himalayan folk,
  // and South Asian moods (none copy any copyrighted commercial melodies)
  const CUSTOM_TRACKS = {
    acoustic_ballad: {
      tempo: 88, wave: "triangle", bassWave: "sine", padWave: "sine", cutoff: 1900, shaker: 0.015,
      melody: [
        67, null, 71, 74, 79, null, 74, 71,
        64, null, 67, 71, 76, null, 71, 67,
        60, null, 64, 67, 72, null, 67, 64,
        62, null, 66, 69, 74, null, 69, null
      ],
      bass: [
        43, null, null, null, 43, null, 50, null,
        40, null, null, null, 40, null, 47, null,
        48, null, null, null, 48, null, 55, null,
        50, null, null, null, 50, null, 45, null
      ],
      chords: [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]]
    },
    starlight_plucks: {
      tempo: 94, wave: "sine", bassWave: "sine", padWave: "triangle", cutoff: 1600, shaker: 0.0,
      melody: [
        76, null, 72, 76, 79, null, 74, null,
        74, null, 71, 74, 76, null, 72, null,
        72, null, 69, 72, 76, null, 74, 72,
        71, null, 67, 71, 74, null, null, null
      ],
      bass: [
        48, null, null, 55, null, null, 48, null,
        43, null, null, 50, null, null, 43, null,
        45, null, null, 52, null, null, 45, null,
        41, null, null, 48, 43, null, null, null
      ],
      chords: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
    },
    himalayan_breeze: {
      tempo: 96, wave: "sine", bassWave: "triangle", padWave: "sine", cutoff: 2100, shaker: 0.028,
      // Warm major pentatonic Himalayan folk-acoustic feel
      melody: [
        74, null, 76, 79, 81, null, 79, 76,
        74, null, 72, 74, 76, null, null, null,
        79, null, 81, 84, 81, null, 79, 76,
        74, null, 76, 72, 74, null, null, null
      ],
      bass: [
        50, null, null, 50, 57, null, null, 50,
        48, null, null, 48, 55, null, null, 48,
        55, null, null, 55, 57, null, null, 55,
        50, null, 55, null, 50, null, null, null
      ],
      chords: [[62, 66, 69], [60, 64, 67], [55, 59, 62], [62, 66, 69]]
    },
    mountain_twilight: {
      tempo: 84, wave: "triangle", bassWave: "sine", padWave: "sine", cutoff: 1500, shaker: 0.018,
      melody: [
        69, null, 72, 74, 76, null, 74, 72,
        69, null, null, 67, 69, null, 72, null,
        74, null, 76, 79, 76, null, 74, 72,
        69, null, 72, 67, 69, null, null, null
      ],
      bass: [
        45, null, null, null, 52, null, null, null,
        43, null, null, null, 50, null, null, null,
        48, null, null, null, 55, null, null, null,
        45, null, null, 43, 45, null, null, null
      ],
      chords: [[57, 60, 64], [55, 59, 62], [60, 64, 67], [57, 60, 64]]
    },
    monsoon_flute: {
      tempo: 78, wave: "sine", bassWave: "sine", padWave: "sine", cutoff: 1850, shaker: 0.01,
      melody: [
        79, null, null, 81, 79, 76, 74, null,
        72, null, 74, 76, 74, null, null, null,
        76, null, 79, 81, 84, null, 81, 79,
        76, null, 74, 72, 74, null, null, null
      ],
      bass: [
        50, null, null, null, 50, null, null, null,
        48, null, null, null, 48, null, null, null,
        52, null, null, null, 52, null, null, null,
        50, null, null, 48, 50, null, null, null
      ],
      chords: [[50, 57, 62], [48, 55, 60], [52, 59, 64], [50, 57, 62]]
    },
    lotus_dusk: {
      tempo: 82, wave: "triangle", bassWave: "sine", padWave: "sine", cutoff: 1450, shaker: 0.012,
      melody: [
        72, null, 74, 77, 79, null, 77, 74,
        72, null, 70, 69, 70, null, null, null,
        74, null, 77, 81, 79, null, 77, 74,
        72, null, 69, 70, 72, null, null, null
      ],
      bass: [
        41, null, null, null, 48, null, null, null,
        46, null, null, null, 41, null, null, null,
        43, null, null, null, 50, null, null, null,
        48, null, null, 41, 41, null, null, null
      ],
      chords: [[53, 57, 60], [58, 62, 65], [55, 58, 62], [53, 57, 60]]
    },
    bollywood_bounce: {
      tempo: 124, wave: "sawtooth", bassWave: "triangle", padWave: "sine", cutoff: 1750, shaker: 0.055,
      melody: [
        74, 74, 77, 79, 81, null, 79, 77,
        76, null, 74, 76, 77, 76, 74, null,
        74, 77, 79, 82, 81, null, 79, 77,
        76, 74, 72, 74, 74, null, null, null
      ],
      bass: [
        50, null, 50, 57, 50, null, 50, 57,
        48, null, 48, 55, 48, null, 48, 55,
        46, null, 46, 53, 46, null, 46, 53,
        45, null, 52, null, 50, null, null, null
      ],
      chords: [[62, 65, 69], [60, 64, 67], [58, 62, 65], [57, 61, 64]]
    },
    sitar_sunrise: {
      tempo: 92, wave: "sawtooth", bassWave: "sine", padWave: "sine", cutoff: 1300, shaker: 0.022,
      // Calm morning raga-inspired scale (Sa Re Ga Pa Dha)
      melody: [
        69, null, 71, 73, 76, null, 78, 76,
        73, null, 71, 73, 69, null, null, null,
        76, null, 78, 81, 80, null, 78, 76,
        73, null, 71, 73, 69, null, null, null
      ],
      bass: [
        45, null, null, 52, 45, null, null, 52,
        45, null, null, 52, 45, null, null, 52,
        45, null, null, 52, 45, null, null, 52,
        45, null, null, 52, 45, null, null, 52
      ],
      chords: [[45, 52, 57], [45, 52, 57], [45, 52, 57], [45, 52, 57]]
    },
    dhol_fiesta: {
      tempo: 132, wave: "square", bassWave: "sawtooth", padWave: "triangle", cutoff: 1550, shaker: 0.068,
      melody: [
        72, 75, 79, 79, 77, 75, 74, null,
        72, 75, 79, 82, 80, 79, 77, null,
        75, 77, 79, 82, 84, null, 82, 79,
        77, 75, 74, 72, 72, null, null, null
      ],
      bass: [
        48, 48, null, 55, 48, 48, null, 55,
        48, 48, null, 55, 43, 43, null, 50,
        44, 44, null, 51, 46, 46, null, 53,
        48, 48, 55, 55, 48, null, null, null
      ],
      chords: [[60, 63, 67], [60, 63, 67], [56, 60, 63], [58, 62, 65]]
    },
    midnight_lofi: {
      tempo: 74, wave: "sine", bassWave: "sine", padWave: "triangle", cutoff: 1150, shaker: 0.02,
      melody: [
        69, null, 72, null, 74, 72, 69, null,
        67, null, 71, null, 72, null, null, null,
        65, null, 69, null, 72, 71, 69, null,
        64, null, 67, 69, 69, null, null, null
      ],
      bass: [
        45, null, null, 45, 52, null, null, null,
        43, null, null, 43, 50, null, null, null,
        41, null, null, 41, 48, null, null, null,
        40, null, null, 43, 45, null, null, null
      ],
      chords: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 55, 59]]
    }
  };

  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.noiseBuffer = null;

      this.musicVolume = 0.42;
      this.sfxVolume = 0.78;
      this.musicMuted = false;
      this.sfxMuted = false;

      this.envId = "jungle";
      this.trackId = "original";
      this.musicPlaying = false;
      this.musicTimer = null;
      this.stepIndex = 0;
      this.nextNoteTime = 0;

      // Persistent user-saved local audio library (backed by IndexedDB)
      this.customAudio = new Audio();
      this.customAudio.loop = true;
      this.customAudio.preload = "auto";
      this.savedSongs = []; // [{ id, name, url, size, ephemeral }]
      this.activeCustomId = null;
    }

    syncFromSettings(settings) {
      this.musicVolume = settings.musicVolume ?? 0.42;
      this.sfxVolume = settings.sfxVolume ?? 0.78;
      this.musicMuted = !!settings.musicMuted;
      this.sfxMuted = !!settings.sfxMuted;
      if (settings.musicTrack) {
        if (settings.musicTrack.startsWith("custom:")) {
          const cid = settings.musicTrack.slice(7);
          if (this.savedSongs.some((s) => s.id === cid)) {
            this.trackId = "custom";
            this.activeCustomId = cid;
          }
        } else if (settings.musicTrack === "original" || CUSTOM_TRACKS[settings.musicTrack]) {
          this.trackId = settings.musicTrack;
          this.activeCustomId = null;
        }
      }
      this.applyGains();
    }

    setEnv(envId) {
      this.envId = THEMES[envId] ? envId : "jungle";
    }

    getActiveCustomSong() {
      if (!this.activeCustomId) return null;
      return this.savedSongs.find((s) => s.id === this.activeCustomId) || null;
    }

    async initSavedSongs(savedTrackKey) {
      if (!SP.MusicDB) return [];
      const rows = await SP.MusicDB.listSongs();
      this.savedSongs = rows.map((r) => ({
        id: r.id,
        name: r.name,
        size: r.size || 0,
        url: URL.createObjectURL(r.blob),
        ephemeral: false
      }));

      if (savedTrackKey && savedTrackKey.startsWith("custom:")) {
        const cid = savedTrackKey.slice(7);
        const match = this.savedSongs.find((s) => s.id === cid);
        if (match) {
          this.trackId = "custom";
          this.activeCustomId = match.id;
          this.customAudio.src = match.url;
          this.applyGains();
        }
      }
      return this.savedSongs;
    }

    setTrack(trackId) {
      if (trackId && trackId.startsWith("custom:")) {
        const cid = trackId.slice(7);
        const song = this.savedSongs.find((s) => s.id === cid);
        if (song) {
          this.trackId = "custom";
          this.activeCustomId = cid;
          if (this.customAudio.src !== song.url) {
            this.customAudio.src = song.url;
            this.customAudio.currentTime = 0;
          }
        }
      } else if (CUSTOM_TRACKS[trackId]) {
        this.trackId = trackId;
        this.activeCustomId = null;
      } else {
        this.trackId = "original";
        this.activeCustomId = null;
      }
      this.stepIndex = 0;
      if (this.musicPlaying) {
        if (this.trackId === "custom" && this.getActiveCustomSong()) {
          this.stopSynthScheduler();
          this.playCustomElement();
        } else {
          this.customAudio.pause();
          this.startSynthScheduler();
        }
      }
    }

    async addCustomFile(file) {
      if (!file) return null;
      const record = SP.MusicDB
        ? await SP.MusicDB.saveSong(file)
        : { id: `s_${Date.now()}`, name: file.name.replace(/\.[^.]+$/, ""), size: file.size || 0, blob: file, ephemeral: true };
      const entry = {
        id: record.id,
        name: record.name,
        size: record.size || 0,
        url: URL.createObjectURL(record.blob),
        ephemeral: !!record.ephemeral
      };
      this.savedSongs.push(entry);
      return entry;
    }

    async removeCustomSong(id) {
      const idx = this.savedSongs.findIndex((s) => s.id === id);
      if (idx === -1) return false;
      const [removed] = this.savedSongs.splice(idx, 1);
      if (removed.url) URL.revokeObjectURL(removed.url);
      if (SP.MusicDB) await SP.MusicDB.deleteSong(id);
      if (this.activeCustomId === id) {
        this.customAudio.pause();
        this.customAudio.removeAttribute("src");
        this.activeCustomId = null;
        this.setTrack("original");
        return true; // active song was removed
      }
      return false;
    }

    async clearAllCustomSongs() {
      this.customAudio.pause();
      this.customAudio.removeAttribute("src");
      this.savedSongs.forEach((s) => { if (s.url) URL.revokeObjectURL(s.url); });
      this.savedSongs = [];
      this.activeCustomId = null;
      if (SP.MusicDB) await SP.MusicDB.clearAll();
      if (this.trackId === "custom") this.setTrack("original");
    }

    playCustomElement() {
      const song = this.getActiveCustomSong();
      if (!song) return;
      if (this.customAudio.src !== song.url) {
        this.customAudio.src = song.url;
      }
      this.applyGains();
      if (this.customAudio.paused) {
        this.customAudio.play().catch(() => {});
      }
    }

    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.masterGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain.connect(this.masterGain);
        this.sfxGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
        this.createNoiseBuffer();
        this.applyGains();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }

    createNoiseBuffer() {
      const sr = this.ctx.sampleRate;
      const len = sr * 0.15;
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      this.noiseBuffer = buf;
    }

    applyGains() {
      if (this.customAudio) {
        this.customAudio.volume = this.musicMuted ? 0 : Math.max(0, Math.min(1, this.musicVolume));
        this.customAudio.muted = this.musicMuted;
      }
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const mVal = this.musicMuted ? 0 : this.musicVolume * 0.34;
      const sVal = this.sfxMuted ? 0 : this.sfxVolume * 0.65;
      this.musicGain.gain.setTargetAtTime(mVal, now, 0.03);
      this.sfxGain.gain.setTargetAtTime(sVal, now, 0.02);
    }

    startSynthScheduler() {
      if (this.musicTimer) return;
      this.nextNoteTime = this.ctx.currentTime + 0.06;
      this.stepIndex = 0;
      this.musicTimer = setInterval(() => this.scheduler(), 75);
    }

    stopSynthScheduler() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    startMusic() {
      this.unlock();
      this.musicPlaying = true;
      if (this.trackId === "custom" && this.getActiveCustomSong()) {
        this.stopSynthScheduler();
        this.playCustomElement();
      } else {
        this.customAudio.pause();
        if (this.ctx) this.startSynthScheduler();
      }
    }

    stopMusic() {
      this.musicPlaying = false;
      this.stopSynthScheduler();
      this.customAudio.pause();
    }

    getActiveTheme() {
      if (this.trackId !== "original" && CUSTOM_TRACKS[this.trackId]) {
        return CUSTOM_TRACKS[this.trackId];
      }
      return THEMES[this.envId] || THEMES.jungle;
    }

    scheduler() {
      if (!this.musicPlaying || !this.ctx || this.ctx.state !== "running") return;
      if (this.trackId === "custom") return;
      const theme = this.getActiveTheme();
      const stepDur = 60 / theme.tempo / 2; // eighth notes
      while (this.nextNoteTime < this.ctx.currentTime + 0.22) {
        this.scheduleStep(this.stepIndex, this.nextNoteTime, stepDur, theme);
        this.nextNoteTime += stepDur;
        this.stepIndex = (this.stepIndex + 1) % 32;
      }
    }

    scheduleStep(step, t, stepDur, theme) {
      if (this.musicMuted || this.musicVolume <= 0.001) return;

      // Soft melody pluck
      const mNote = theme.melody[step];
      if (mNote != null) {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = theme.wave;
        osc.frequency.setValueAtTime(midiToFreq(mNote), t);
        filter.type = "lowpass";
        const cutoff = theme.cutoff || (this.envId === "neon" ? 1500 : this.envId === "desert" ? 1400 : 2400);
        filter.frequency.setValueAtTime(cutoff, t);
        gain.gain.setValueAtTime(0.0001, t);
        const peak = theme.wave === "sawtooth" || theme.wave === "square" ? 0.13 : 0.22;
        gain.gain.linearRampToValueAtTime(peak, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * (this.envId === "snow" || theme.tempo < 90 ? 2.4 : 1.65));
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + stepDur * 2.6);
      }

      // Warm bass note
      const bNote = theme.bass[step];
      if (bNote != null) {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = theme.bassWave;
        osc.frequency.setValueAtTime(midiToFreq(bNote), t);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(600, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(this.envId === "neon" ? 0.18 : 0.24, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 1.9);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        osc.start(t);
        osc.stop(t + stepDur * 2.0);
      }

      // Soft chord pad every 8 steps
      if (step % 8 === 0) {
        const chord = theme.chords[(step / 8) % theme.chords.length];
        chord.forEach((n) => {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = theme.padWave;
          osc.frequency.setValueAtTime(midiToFreq(n), t);
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(0.045, t + 0.18);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 7.8);
          osc.connect(gain);
          gain.connect(this.musicGain);
          osc.start(t);
          osc.stop(t + stepDur * 8.0);
        });
      }

      // Gentle shaker / percussion groove on off-beats
      const shakerVol = typeof theme.shaker === "number" ? theme.shaker : (this.envId === "snow" ? 0 : 0.032);
      if (this.noiseBuffer && (step % 2 === 1) && shakerVol > 0) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(5200, t);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(step % 4 === 3 ? shakerVol * 1.6 : shakerVol, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        src.connect(hp);
        hp.connect(gain);
        gain.connect(this.musicGain);
        src.start(t);
      }
    }

    // ---------- SFX Helpers ----------
    tone(freqStart, freqEnd, dur, type = "sine", vol = 0.35, delay = 0) {
      if (!this.unlock() || this.sfxMuted || this.sfxVolume <= 0.001) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, t);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
      }
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    }

    playClick() {
      this.tone(540, 760, 0.075, "triangle", 0.22);
    }

    playTurn() {
      this.tone(280, 340, 0.04, "sine", 0.06);
    }

    playEat(combo = 1) {
      const pitchBoost = Math.min(combo - 1, 6) * 45;
      // Juicy bite pop + bright chime
      this.tone(320 + pitchBoost, 660 + pitchBoost, 0.1, "triangle", 0.36);
      this.tone(587 + pitchBoost, 920 + pitchBoost, 0.16, "sine", 0.28, 0.055);
    }

    playGolden() {
      const notes = [659, 784, 988, 1318];
      notes.forEach((n, i) => {
        this.tone(n, n * 1.03, 0.22, "triangle", 0.32, i * 0.06);
      });
    }

    playPowerUp() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => {
        this.tone(n, n, 0.18, "sine", 0.3, i * 0.05);
      });
    }

    playShieldBreak() {
      this.tone(620, 180, 0.25, "sawtooth", 0.22);
      this.tone(920, 1400, 0.18, "sine", 0.2, 0.04);
    }

    playLevelUp() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.tone(n, n, 0.26, "triangle", 0.35, i * 0.075);
      });
    }

    playCountdown(isGo) {
      if (isGo) {
        this.tone(659, 988, 0.26, "triangle", 0.38);
        this.tone(1046, 1318, 0.3, "sine", 0.25, 0.05);
      } else {
        this.tone(440, 420, 0.14, "triangle", 0.28);
      }
    }

    playGameOver() {
      // Cartoon bonk + comical descending slide
      this.tone(240, 95, 0.18, "sawtooth", 0.28);
      this.tone(520, 390, 0.22, "triangle", 0.28, 0.16);
      this.tone(390, 310, 0.24, "triangle", 0.26, 0.32);
      this.tone(310, 180, 0.42, "triangle", 0.28, 0.48);
    }
  }

  SP.Audio = new AudioEngine();
})();
