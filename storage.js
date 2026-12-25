/* =====================================================================
   SNAKE PARADISE — LocalStorage Persistence Layer
   ===================================================================== */
(function () {
  const SP = (window.SnakeParadise = window.SnakeParadise || {});
  const KEY = "snake_paradise_save_v1";

  function defaultData() {
    return {
      stats: {
        bestScore: 0,
        bestByKey: {
          classic_easy: 0,
          classic_medium: 0,
          classic_hard: 0,
          endless_easy: 0,
          endless_medium: 0,
          endless_hard: 0
        },
        totalGames: 0,
        totalFruits: 0,
        goldenFruits: 0,
        powerUpsUsed: 0,
        maxLength: 3,
        maxLevel: 1,
        fruitsByType: {}
      },
      selection: {
        difficulty: "medium",
        mode: "classic",
        skin: "emerald",
        env: "jungle"
      },
      unlockedSkins: ["emerald"],
      unlockedEnvs: ["jungle"],
      achievements: [],
      settings: {
        musicVolume: 0.42,
        sfxVolume: 0.78,
        musicMuted: false,
        sfxMuted: false,
        musicTrack: "original",
        dpadMode: "auto", // auto | on | off
        vibration: true,
        showGrid: true,
        perfMode: false
      }
    };
  }

  function mergeDeep(target, source) {
    if (!source || typeof source !== "object") return target;
    for (const k of Object.keys(target)) {
      if (!(k in source)) continue;
      if (target[k] && typeof target[k] === "object" && !Array.isArray(target[k])) {
        mergeDeep(target[k], source[k]);
      } else {
        target[k] = source[k];
      }
    }
    return target;
  }

  let state = defaultData();

  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = mergeDeep(defaultData(), parsed);
      // Preserve dynamic fruitsByType map keys
      if (parsed.stats && parsed.stats.fruitsByType && typeof parsed.stats.fruitsByType === "object") {
        state.stats.fruitsByType = { ...parsed.stats.fruitsByType };
      }
      if (Array.isArray(parsed.unlockedSkins)) state.unlockedSkins = [...new Set(["emerald", ...parsed.unlockedSkins])];
      if (Array.isArray(parsed.unlockedEnvs)) state.unlockedEnvs = [...new Set(["jungle", ...parsed.unlockedEnvs])];
      if (Array.isArray(parsed.achievements)) state.achievements = [...new Set(parsed.achievements)];
    }
  } catch (e) {
    // localStorage may be disabled in strict privacy contexts
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      // ignore storage errors
    }
  }

  function evaluateUnlocks() {
    const newly = [];

    for (const skin of SP.SKINS) {
      if (!state.unlockedSkins.includes(skin.id)) {
        const prog = SP.getUnlockProgress(skin.unlock, state.stats);
        if (prog.unlocked) {
          state.unlockedSkins.push(skin.id);
          newly.push({ kind: "skin", item: skin });
        }
      }
    }

    for (const env of SP.ENVIRONMENTS) {
      if (!state.unlockedEnvs.includes(env.id)) {
        const prog = SP.getUnlockProgress(env.unlock, state.stats);
        if (prog.unlocked) {
          state.unlockedEnvs.push(env.id);
          newly.push({ kind: "env", item: env });
        }
      }
    }

    for (const ach of SP.ACHIEVEMENTS) {
      if (!state.achievements.includes(ach.id)) {
        if (ach.check(state.stats)) {
          state.achievements.push(ach.id);
          newly.push({ kind: "achievement", item: ach });
        }
      }
    }

    if (newly.length) save();
    return newly;
  }

  SP.Storage = {
    get: () => state,
    save,
    evaluateUnlocks,
    reset() {
      state = defaultData();
      save();
      return state;
    },
    getBest(mode, diff) {
      return state.stats.bestByKey[`${mode}_${diff}`] || 0;
    },
    recordFruit(fruitId, isGolden) {
      state.stats.totalFruits += 1;
      state.stats.fruitsByType[fruitId] = (state.stats.fruitsByType[fruitId] || 0) + 1;
      if (isGolden) state.stats.goldenFruits += 1;
      return evaluateUnlocks();
    },
    recordRun({ score, mode, diff, maxLen, level, powerUps }) {
      const key = `${mode}_${diff}`;
      const prevModeBest = state.stats.bestByKey[key] || 0;
      const isNewGlobalBest = score > state.stats.bestScore;
      const isNewModeBest = score > prevModeBest;

      if (score > state.stats.bestScore) state.stats.bestScore = score;
      if (score > prevModeBest) state.stats.bestByKey[key] = score;
      state.stats.totalGames += 1;
      state.stats.powerUpsUsed += powerUps || 0;
      if (maxLen > state.stats.maxLength) state.stats.maxLength = maxLen;
      if (level > state.stats.maxLevel) state.stats.maxLevel = level;

      const newly = evaluateUnlocks();
      save();
      return { isNewGlobalBest, isNewModeBest, newly };
    }
  };

  /* ===================================================================
     IndexedDB Persistent Audio Library ("My Songs")
     Stores uploaded MP3/M4A/WAV/OGG blobs permanently in the browser
     so user-added songs stay saved across page refreshes & restarts!
     =================================================================== */
  const DB_NAME = "snake_paradise_music_db";
  const DB_STORE = "songs";
  const DB_VER = 1;

  function openMusicDB() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB unavailable"));
      const req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE, { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("Failed to open music DB"));
    });
  }

  SP.MusicDB = {
    async saveSong(file) {
      const id = `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const cleanName = (file.name || "My Song").replace(/\.[^.]+$/, "");
      const record = {
        id,
        name: cleanName,
        type: file.type || "audio/mpeg",
        size: file.size || 0,
        blob: file,
        addedAt: Date.now()
      };
      try {
        const db = await openMusicDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(DB_STORE, "readwrite");
          tx.objectStore(DB_STORE).put(record);
          tx.oncomplete = resolve;
          tx.onerror = () => reject(tx.error);
        });
        db.close();
      } catch (e) {
        // Still return record so it plays in-session if storage is blocked
        record.ephemeral = true;
      }
      return record;
    },

    async listSongs() {
      try {
        const db = await openMusicDB();
        const rows = await new Promise((resolve, reject) => {
          const tx = db.transaction(DB_STORE, "readonly");
          const req = tx.objectStore(DB_STORE).getAll();
          req.onsuccess = () => resolve(req.result || []);
          req.onerror = () => reject(req.error);
        });
        db.close();
        return rows.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
      } catch (e) {
        return [];
      }
    },

    async deleteSong(id) {
      try {
        const db = await openMusicDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(DB_STORE, "readwrite");
          tx.objectStore(DB_STORE).delete(id);
          tx.oncomplete = resolve;
          tx.onerror = () => reject(tx.error);
        });
        db.close();
      } catch (e) {
        // ignore
      }
    },

    async clearAll() {
      try {
        const db = await openMusicDB();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(DB_STORE, "readwrite");
          tx.objectStore(DB_STORE).clear();
          tx.oncomplete = resolve;
          tx.onerror = () => reject(tx.error);
        });
        db.close();
      } catch (e) {
        // ignore
      }
    }
  };
})();
