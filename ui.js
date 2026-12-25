/* =====================================================================
   SNAKE PARADISE — UI Controller, Controls, Live Background & Modals
   ===================================================================== */
(function () {
  const SP = (window.SnakeParadise = window.SnakeParadise || {});

  const ICONS = {
    "sound-on": `<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7"/><path d="M19 5a9 9 0 010 14"/></svg>`,
    "sound-off": `<svg viewBox="0 0 24 24"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`,
    "fullscreen": `<svg viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 00-2 2v3"/><path d="M21 8V5a2 2 0 00-2-2h-3"/><path d="M3 16v3a2 2 0 002 2h3"/><path d="M16 21h3a2 2 0 002-2v-3"/></svg>`,
    "restart": `<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>`,
    "pause": `<svg viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`
  };

  function $id(id) {
    return document.getElementById(id);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const save = SP.Storage.get();
    SP.Audio.syncFromSettings(save.settings);
    SP.Audio.setEnv(save.selection.env);

    // Populate inline SVG icons
    document.querySelectorAll("[data-icon]").forEach((el) => {
      el.innerHTML = ICONS[el.dataset.icon] || "";
    });

    // Elements
    const homeScreen = $id("homeScreen");
    const gameScreen = $id("gameScreen");
    const gameStage = $id("gameStage");
    const boardFrame = $id("boardFrame");
    const gameCanvas = $id("gameCanvas");
    const bgCanvas = $id("bgCanvas");
    const bgCtx = bgCanvas.getContext("2d");

    const countdownOverlay = $id("countdownOverlay");
    const countdownNumber = $id("countdownNumber");
    const countdownSub = $id("countdownSub");
    const comboBanner = $id("comboBanner");
    const pauseOverlay = $id("pauseOverlay");
    const gameOverOverlay = $id("gameOverOverlay");
    const mobileDpad = $id("mobileDpad");
    const toastContainer = $id("toastContainer");

    let currentScreen = "home";
    let ambientParticles = SP.Art.createAmbientParticles(save.selection.env, 26);
    let bgTime = 0;
    let previewRaf = null;
    let previewSkinId = save.selection.skin;
    let previewTime = 0;

    // Toast helper
    function showToast(msg) {
      const div = document.createElement("div");
      div.className = "toast";
      div.textContent = msg;
      toastContainer.appendChild(div);
      setTimeout(() => div.remove(), 3200);
    }

    // Haptics helper
    function vibrate(pattern) {
      if (!SP.Storage.get().settings.vibration) return;
      if (navigator.vibrate) {
        try { navigator.vibrate(pattern); } catch (e) {}
      }
    }

    // Apply environment theme across the entire website
    function applyTheme(envId) {
      const env = SP.ENVIRONMENTS.find((e) => e.id === envId) || SP.ENVIRONMENTS[0];
      document.documentElement.setAttribute("data-theme", env.id);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute("content", env.themeColor);
      SP.Audio.setEnv(env.id);
      ambientParticles = SP.Art.createAmbientParticles(env.id, SP.Storage.get().settings.perfMode ? 14 : 26);
      game.configure({ env });
      $id("homeEnvSub").textContent = env.name;
    }

    function getSelectedSkin() {
      const s = SP.Storage.get().selection.skin;
      return SP.SKINS.find((k) => k.id === s) || SP.SKINS[0];
    }

    function getSelectedEnv() {
      const e = SP.Storage.get().selection.env;
      return SP.ENVIRONMENTS.find((k) => k.id === e) || SP.ENVIRONMENTS[0];
    }

    // Instantiate game engine
    const game = new SP.SnakeGame(gameCanvas, {
      onHudUpdate(snap, bumpScore) {
        const sEl = $id("hudScore");
        sEl.textContent = snap.score;
        if (bumpScore) {
          sEl.classList.remove("bump");
          void sEl.offsetWidth;
          sEl.classList.add("bump");
          setTimeout(() => sEl.classList.remove("bump"), 180);
        }
        const best = Math.max(snap.score, SP.Storage.getBest(snap.mode, snap.diffId));
        $id("hudBest").textContent = best;
        $id("hudFruits").textContent = snap.fruits;
        $id("hudLevel").textContent = snap.level;

        // Active power-up countdown chips
        const puBox = $id("activePowerUps");
        puBox.innerHTML = "";
        ["double", "slow", "shield"].forEach((id) => {
          const left = snap.activePowerUps[id];
          if (left > 0) {
            const meta = SP.POWERUPS[id];
            const pct = Math.min(100, (left / meta.duration) * 100);
            const chip = document.createElement("div");
            chip.className = `pu-chip pu-${id}`;
            chip.innerHTML = `<span>${meta.emoji}</span><div class="pu-chip-bar"><div class="pu-chip-fill" style="width:${pct}%"></div></div>`;
            puBox.appendChild(chip);
          }
        });
      },
      onCountdown(val, isGo) {
        countdownOverlay.classList.remove("hidden");
        countdownNumber.textContent = val;
        countdownNumber.classList.toggle("go", !!isGo);
        countdownNumber.style.animation = "none";
        void countdownNumber.offsetWidth;
        countdownNumber.style.animation = "";
        countdownSub.textContent = isGo ? "SLITHER!" : "GET READY!";
      },
      onCountdownDone() {
        countdownOverlay.classList.add("hidden");
      },
      onCombo(c) {
        if (c >= 2) {
          comboBanner.textContent = `🔥 COMBO ×${c}!`;
          comboBanner.classList.remove("hidden");
        } else {
          comboBanner.classList.add("hidden");
        }
      },
      onPauseChange(isPaused) {
        pauseOverlay.classList.toggle("hidden", !isPaused);
      },
      onGameOver(info) {
        comboBanner.classList.add("hidden");
        $id("gameOverReasonIcon").textContent = info.icon;
        $id("gameOverReason").textContent = info.reason;
        $id("goScore").textContent = info.score;
        $id("goBest").textContent = info.best;
        $id("goFruits").textContent = info.fruits;
        $id("goLength").textContent = info.maxLen;
        $id("newBestRibbon").classList.toggle("hidden", !info.isNewBest);

        const unlocksEl = $id("goUnlocks");
        if (info.unlocks && info.unlocks.length) {
          unlocksEl.classList.remove("hidden");
          unlocksEl.innerHTML = info.unlocks
            .map((u) => {
              if (u.kind === "skin") return `<div>🐍 Unlocked Skin: <strong>${u.item.name}</strong></div>`;
              if (u.kind === "env") return `<div>${u.item.emoji} Unlocked World: <strong>${u.item.name}</strong></div>`;
              return `<div>${u.item.icon} Badge Earned: <strong>${u.item.title}</strong></div>`;
            })
            .join("");
        } else {
          unlocksEl.classList.add("hidden");
        }

        gameOverOverlay.classList.remove("hidden");
        refreshHomeSummary();
      },
      onToast: showToast,
      onVibrate: vibrate
    });

    // Resize handling
    function resizeBg() {
      const dpr = Math.min(window.devicePixelRatio || 1, SP.Storage.get().settings.perfMode ? 1 : 1.5);
      bgCanvas.width = Math.round(window.innerWidth * dpr);
      bgCanvas.height = Math.round(window.innerHeight * dpr);
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function getStageAvailableSize() {
      const rect = gameStage.getBoundingClientRect();
      const dpadVisible = !mobileDpad.classList.contains("hidden");
      const isLandscape = window.innerWidth > window.innerHeight && window.innerHeight < 540;
      const w = rect.width - (dpadVisible && isLandscape ? 190 : 8);
      const h = rect.height - (dpadVisible && !isLandscape ? 168 : 8);
      return { w: Math.max(220, w), h: Math.max(220, h) };
    }

    function resizeGame() {
      resizeBg();
      if (currentScreen === "game") {
        updateDpadVisibility();
        const { w, h } = getStageAvailableSize();
        game.computeBoardSize(w, h);
      }
    }

    window.addEventListener("resize", resizeGame);
    window.addEventListener("orientationchange", () => setTimeout(resizeGame, 120));

    // Full-screen animated background loop
    let lastBg = performance.now();
    function bgLoop(now) {
      const dt = Math.min(0.05, (now - lastBg) / 1000);
      lastBg = now;
      bgTime += dt;
      const cur = SP.Storage.get();
      SP.Art.drawFullBackground(
        bgCtx,
        window.innerWidth,
        window.innerHeight,
        cur.selection.env,
        bgTime,
        ambientParticles,
        cur.settings.perfMode
      );
      requestAnimationFrame(bgLoop);
    }
    resizeBg();
    requestAnimationFrame(bgLoop);

    // Sync UI helpers
    function updateMuteIcons() {
      const st = SP.Storage.get().settings;
      const allMuted = st.musicMuted && st.sfxMuted;
      const iconHtml = ICONS[allMuted ? "sound-off" : "sound-on"];
      [$id("homeMuteBtn"), $id("gameMuteBtn")].forEach((btn) => {
        const sp = btn.querySelector(".icon-svg");
        if (sp) sp.innerHTML = iconHtml;
      });
      $id("musicMuteToggle").textContent = st.musicMuted ? "OFF" : "ON";
      $id("musicMuteToggle").classList.toggle("off", st.musicMuted);
      $id("sfxMuteToggle").textContent = st.sfxMuted ? "OFF" : "ON";
      $id("sfxMuteToggle").classList.toggle("off", st.sfxMuted);
    }

    function updateDpadVisibility() {
      const mode = SP.Storage.get().settings.dpadMode;
      const isTouch = window.matchMedia("(pointer: coarse)").matches || ("ontouchstart" in window);
      const show = currentScreen === "game" && (mode === "on" || (mode === "auto" && isTouch));
      mobileDpad.classList.toggle("hidden", !show);
    }

    function refreshHomeSummary() {
      const cur = SP.Storage.get();
      $id("homeBestScore").textContent = cur.stats.bestScore;
      $id("homeSkinSub").textContent = getSelectedSkin().name;
      $id("homeEnvSub").textContent = getSelectedEnv().name;
      $id("homeAchSub").textContent = `${cur.achievements.length} / ${SP.ACHIEVEMENTS.length} Badges`;

      document.querySelectorAll("#homeDifficultySeg .seg-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.difficulty === cur.selection.difficulty);
      });
      document.querySelectorAll("#homeModeSeg .seg-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.mode === cur.selection.mode);
      });
      updateMuteIcons();
    }

    function switchScreen(name) {
      currentScreen = name;
      homeScreen.classList.toggle("active", name === "home");
      gameScreen.classList.toggle("active", name === "game");
      updateDpadVisibility();
    }

    function startGame() {
      SP.Audio.unlock();
      SP.Audio.playClick();
      SP.Audio.startMusic();

      const cur = SP.Storage.get();
      game.configure({
        mode: cur.selection.mode,
        diffId: cur.selection.difficulty,
        skin: getSelectedSkin(),
        env: getSelectedEnv(),
        showGrid: cur.settings.showGrid,
        perfMode: cur.settings.perfMode
      });

      const modeLabel = SP.MODES[cur.selection.mode].label;
      const diffLabel = SP.DIFFICULTIES[cur.selection.difficulty].short;
      $id("hudModeTag").textContent = `${modeLabel} · ${diffLabel}`;

      pauseOverlay.classList.add("hidden");
      gameOverOverlay.classList.add("hidden");
      comboBanner.classList.add("hidden");

      switchScreen("game");
      // Measure after screen becomes visible
      requestAnimationFrame(() => {
        updateDpadVisibility();
        const { w, h } = getStageAvailableSize();
        game.startNewRun(w, h);
        game.startLoop();
      });
    }

    function goHome() {
      SP.Audio.playClick();
      game.stopLoop();
      game.state = "idle";
      pauseOverlay.classList.add("hidden");
      gameOverOverlay.classList.add("hidden");
      countdownOverlay.classList.add("hidden");
      switchScreen("home");
      refreshHomeSummary();
    }

    // ============ MODAL MANAGEMENT ============
    function openModal(id) {
      SP.Audio.playClick();
      const modal = $id(id);
      if (!modal) return;
      modal.classList.remove("hidden");
      if (id === "skinsModal") {
        renderSkinsModal();
        startSkinPreview();
      } else if (id === "envModal") {
        renderEnvModal();
      } else if (id === "scoresModal") {
        renderScoresModal();
      } else if (id === "musicModal") {
        renderMusicModal();
      } else if (id === "settingsModal") {
        syncSettingsUI();
      } else if (id === "howToModal") {
        renderFruitLegend();
      }
    }

    function closeAllModals() {
      document.querySelectorAll(".modal-backdrop").forEach((m) => m.classList.add("hidden"));
      stopSkinPreview();
    }

    document.querySelectorAll("[data-modal]").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.dataset.modal));
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        SP.Audio.playClick();
        closeAllModals();
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => {
        if (e.target === bd) {
          SP.Audio.playClick();
          closeAllModals();
        }
      });
    });

    // ============ SKINS MODAL ============
    function startSkinPreview() {
      const cvs = $id("skinPreviewCanvas");
      const ctx = cvs.getContext("2d");
      stopSkinPreview();
      let last = performance.now();
      function loop(now) {
        previewTime += Math.min(0.05, (now - last) / 1000);
        last = now;
        const skin = SP.SKINS.find((s) => s.id === previewSkinId) || SP.SKINS[0];
        SP.Art.drawSkinPreview(ctx, cvs.width, cvs.height, skin, previewTime);
        previewRaf = requestAnimationFrame(loop);
      }
      previewRaf = requestAnimationFrame(loop);
    }

    function stopSkinPreview() {
      if (previewRaf) {
        cancelAnimationFrame(previewRaf);
        previewRaf = null;
      }
    }

    function renderSkinsModal() {
      const cur = SP.Storage.get();
      previewSkinId = cur.selection.skin;
      const grid = $id("skinsGrid");
      grid.innerHTML = "";

      const updatePreviewHeader = (skin) => {
        $id("previewSkinName").textContent = skin.name;
        $id("previewSkinDesc").textContent = skin.desc;
      };
      updatePreviewHeader(getSelectedSkin());

      SP.SKINS.forEach((skin) => {
        const unlocked = cur.unlockedSkins.includes(skin.id);
        const selected = cur.selection.skin === skin.id;
        const prog = SP.getUnlockProgress(skin.unlock, cur.stats);

        const card = document.createElement("button");
        card.type = "button";
        card.className = `pick-card ${selected ? "selected" : ""} ${!unlocked ? "locked" : ""}`;
        card.innerHTML = `
          <div class="swatch-strip" style="background:${skin.swatch}">🐍</div>
          <div class="pick-card-title">
            <span>${skin.name}</span>
            ${selected ? `<span class="pick-badge">EQUIPPED</span>` : !unlocked ? `<span class="pick-badge lock">🔒</span>` : ""}
          </div>
          <div class="pick-card-desc">${unlocked ? skin.desc : `${skin.unlock.label} (${prog.current}/${prog.target})`}</div>
          ${!unlocked ? `<div class="unlock-bar"><div class="unlock-fill" style="width:${prog.pct}%"></div></div>` : ""}
        `;

        card.addEventListener("mouseenter", () => {
          previewSkinId = skin.id;
          updatePreviewHeader(skin);
        });

        card.addEventListener("click", () => {
          SP.Audio.playClick();
          previewSkinId = skin.id;
          updatePreviewHeader(skin);
          if (unlocked) {
            cur.selection.skin = skin.id;
            SP.Storage.save();
            game.configure({ skin });
            refreshHomeSummary();
            renderSkinsModal();
            showToast(`🐍 Equipped ${skin.name}!`);
          } else {
            showToast(`🔒 ${skin.unlock.label} (${prog.current}/${prog.target})`);
          }
        });

        grid.appendChild(card);
      });
    }

    // ============ ENVIRONMENTS MODAL ============
    function renderEnvModal() {
      const cur = SP.Storage.get();
      const grid = $id("envGrid");
      grid.innerHTML = "";

      SP.ENVIRONMENTS.forEach((env) => {
        const unlocked = cur.unlockedEnvs.includes(env.id);
        const selected = cur.selection.env === env.id;
        const prog = SP.getUnlockProgress(env.unlock, cur.stats);

        const card = document.createElement("button");
        card.type = "button";
        card.className = `pick-card ${selected ? "selected" : ""} ${!unlocked ? "locked" : ""}`;
        card.innerHTML = `
          <div class="swatch-strip" style="background:${env.swatch}">${env.emoji}</div>
          <div class="pick-card-title">
            <span>${env.name}</span>
            ${selected ? `<span class="pick-badge">ACTIVE</span>` : !unlocked ? `<span class="pick-badge lock">🔒</span>` : ""}
          </div>
          <div class="pick-card-desc">${unlocked ? env.desc : `${env.unlock.label} (${prog.current}/${prog.target})`}</div>
          ${!unlocked ? `<div class="unlock-bar"><div class="unlock-fill" style="width:${prog.pct}%"></div></div>` : ""}
        `;

        card.addEventListener("click", () => {
          SP.Audio.playClick();
          if (unlocked) {
            cur.selection.env = env.id;
            SP.Storage.save();
            applyTheme(env.id);
            renderEnvModal();
            showToast(`${env.emoji} Switched to ${env.name}!`);
          } else {
            showToast(`🔒 ${env.unlock.label} (${prog.current}/${prog.target})`);
          }
        });
        grid.appendChild(card);
      });
    }

    // ============ HIGH SCORES & ACHIEVEMENTS MODAL ============
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        SP.Audio.playClick();
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        $id(btn.dataset.tab).classList.add("active");
      });
    });

    function renderScoresModal() {
      const cur = SP.Storage.get();
      const s = cur.stats;

      $id("recordsTab").innerHTML = `
        <div class="records-grid">
          <div class="record-box"><small>Global Best</small><strong>${s.bestScore}</strong></div>
          <div class="record-box"><small>Classic Easy</small><strong>${s.bestByKey.classic_easy || 0}</strong></div>
          <div class="record-box"><small>Classic Med</small><strong>${s.bestByKey.classic_medium || 0}</strong></div>
          <div class="record-box"><small>Classic Hard</small><strong>${s.bestByKey.classic_hard || 0}</strong></div>
          <div class="record-box"><small>Endless Easy</small><strong>${s.bestByKey.endless_easy || 0}</strong></div>
          <div class="record-box"><small>Endless Med</small><strong>${s.bestByKey.endless_medium || 0}</strong></div>
          <div class="record-box"><small>Endless Hard</small><strong>${s.bestByKey.endless_hard || 0}</strong></div>
          <div class="record-box"><small>Max Length</small><strong>${s.maxLength}</strong></div>
          <div class="record-box"><small>Top Level</small><strong>${s.maxLevel}</strong></div>
        </div>
      `;

      $id("achievementsTab").innerHTML = `<div class="ach-list">${SP.ACHIEVEMENTS.map((a) => {
        const done = cur.achievements.includes(a.id);
        return `
          <div class="ach-item ${done ? "done" : ""}">
            <div class="ach-icon">${a.icon}</div>
            <div class="ach-body"><strong>${a.title}</strong><span>${a.desc}</span></div>
            <div class="ach-status">${done ? "✓ EARNED" : "LOCKED"}</div>
          </div>
        `;
      }).join("")}</div>`;

      $id("statsTab").innerHTML = `
        <div class="records-grid">
          <div class="record-box"><small>Total Games</small><strong>${s.totalGames}</strong></div>
          <div class="record-box"><small>Total Fruits</small><strong>${s.totalFruits}</strong></div>
          <div class="record-box"><small>Golden Fruits</small><strong>${s.goldenFruits}</strong></div>
          <div class="record-box"><small>Power-Ups</small><strong>${s.powerUpsUsed}</strong></div>
          <div class="record-box"><small>Skins</small><strong>${cur.unlockedSkins.length}/${SP.SKINS.length}</strong></div>
          <div class="record-box"><small>Worlds</small><strong>${cur.unlockedEnvs.length}/${SP.ENVIRONMENTS.length}</strong></div>
        </div>
      `;
    }

    // ============ SETTINGS MODAL ============
    function getTrackLabel() {
      const id = SP.Audio.trackId;
      if (id === "custom") {
        const active = SP.Audio.getActiveCustomSong();
        if (active) return active.name;
      }
      const found = SP.MUSIC_TRACKS.find((t) => t.id === id);
      return found ? found.name : "Original Paradise";
    }

    function syncSettingsUI() {
      const st = SP.Storage.get().settings;
      $id("musicVolumeSlider").value = Math.round(st.musicVolume * 100);
      $id("sfxVolumeSlider").value = Math.round(st.sfxVolume * 100);
      $id("settingsTrackName").textContent = getTrackLabel();
      document.querySelectorAll("#dpadModeSeg .seg-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.dpad === st.dpadMode);
      });
      setSwitch($id("vibrationToggle"), st.vibration);
      setSwitch($id("gridToggle"), st.showGrid);
      setSwitch($id("perfToggle"), st.perfMode);
      updateMuteIcons();
    }

    // ============ MUSIC JUKEBOX MODAL ============
    let currentMusicCat = "All";

    document.querySelectorAll("#musicCatTabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        SP.Audio.playClick();
        currentMusicCat = btn.dataset.cat;
        document.querySelectorAll("#musicCatTabs .tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderMusicModal();
      });
    });

    function formatSize(bytes) {
      if (!bytes) return "Saved locally";
      const mb = bytes / (1024 * 1024);
      return mb >= 1 ? `${mb.toFixed(1)} MB · Saved` : `${Math.round(bytes / 1024)} KB · Saved`;
    }

    function renderMusicModal() {
      const grid = $id("musicGrid");
      const activeId = SP.Audio.trackId;
      const activeCustomId = SP.Audio.activeCustomId;
      const customStatus = $id("customTrackStatus");
      const savedSongs = SP.Audio.savedSongs || [];

      if (savedSongs.length > 0) {
        customStatus.textContent = `${savedSongs.length} song${savedSongs.length > 1 ? "s" : ""} saved permanently in this browser`;
      } else {
        customStatus.textContent = "Saved permanently in this browser (MP3, M4A, WAV, OGG)";
      }

      grid.innerHTML = "";

      // Show saved user songs under All and My Songs
      if (currentMusicCat === "All" || currentMusicCat === "MySongs") {
        if (currentMusicCat === "MySongs" && savedSongs.length === 0) {
          const empty = document.createElement("div");
          empty.className = "music-empty";
          empty.textContent = "No saved songs yet — tap \"+ Add Songs\" above and they'll stay here forever even after refresh!";
          grid.appendChild(empty);
        }

        savedSongs.forEach((song) => {
          const isSel = activeId === "custom" && activeCustomId === song.id;
          const card = document.createElement("div");
          card.className = `track-card ${isSel ? "selected" : ""}`;
          card.setAttribute("role", "button");
          card.tabIndex = 0;
          card.innerHTML = `
            <div class="track-icon">🎧</div>
            <div class="track-body">
              <strong></strong>
              <small>${song.ephemeral ? "Session only (storage blocked)" : formatSize(song.size)}</small>
            </div>
            ${isSel ? `<div class="eq-bars"><span></span><span></span><span></span></div>` : ""}
            <button type="button" class="track-delete-btn" title="Remove saved song" aria-label="Remove saved song">✕</button>
          `;
          card.querySelector("strong").textContent = song.name;

          card.addEventListener("click", (e) => {
            if (e.target.closest(".track-delete-btn")) return;
            SP.Audio.unlock();
            SP.Audio.playClick();
            const key = `custom:${song.id}`;
            const st = SP.Storage.get().settings;
            st.musicTrack = key;
            st.musicMuted = false;
            SP.Storage.save();
            SP.Audio.syncFromSettings(st);
            SP.Audio.setTrack(key);
            SP.Audio.startMusic();
            renderMusicModal();
            syncSettingsUI();
            showToast(`🎧 Playing: ${song.name}`);
          });

          card.querySelector(".track-delete-btn").addEventListener("click", async (e) => {
            e.stopPropagation();
            SP.Audio.playClick();
            const wasActive = await SP.Audio.removeCustomSong(song.id);
            if (wasActive) {
              const st = SP.Storage.get().settings;
              st.musicTrack = "original";
              SP.Storage.save();
            }
            renderMusicModal();
            syncSettingsUI();
            showToast(`🗑️ Removed: ${song.name}`);
          });

          grid.appendChild(card);
        });
      }

      if (currentMusicCat === "MySongs") return;

      const list = SP.MUSIC_TRACKS.filter((t) => currentMusicCat === "All" || t.category === currentMusicCat);
      list.forEach((track) => {
        const isSel = activeId === track.id;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `track-card ${isSel ? "selected" : ""}`;
        card.innerHTML = `
          <div class="track-icon">${track.emoji}</div>
          <div class="track-body">
            <strong>${track.name}</strong>
            <small>${track.desc}</small>
          </div>
          ${isSel ? `<div class="eq-bars"><span></span><span></span><span></span></div>` : ""}
        `;
        card.addEventListener("click", () => {
          SP.Audio.unlock();
          SP.Audio.playClick();
          const st = SP.Storage.get().settings;
          st.musicTrack = track.id;
          st.musicMuted = false;
          SP.Storage.save();
          SP.Audio.syncFromSettings(st);
          SP.Audio.setTrack(track.id);
          SP.Audio.startMusic();
          renderMusicModal();
          syncSettingsUI();
          showToast(`🎵 Now playing: ${track.name}`);
        });
        grid.appendChild(card);
      });
    }

    $id("uploadAudioBtn").addEventListener("click", () => {
      SP.Audio.playClick();
      $id("customAudioInput").click();
    });

    $id("customAudioInput").addEventListener("change", async (e) => {
      const files = [...(e.target.files || [])];
      if (!files.length) return;
      let lastAdded = null;
      for (const file of files) {
        lastAdded = await SP.Audio.addCustomFile(file);
      }
      if (lastAdded) {
        const key = `custom:${lastAdded.id}`;
        const st = SP.Storage.get().settings;
        st.musicTrack = key;
        st.musicMuted = false;
        SP.Storage.save();
        SP.Audio.syncFromSettings(st);
        SP.Audio.setTrack(key);
        SP.Audio.startMusic();
        renderMusicModal();
        syncSettingsUI();
        showToast(files.length > 1
          ? `🎧 Saved ${files.length} songs forever!`
          : `🎧 Saved & playing: ${lastAdded.name}`);
      }
      e.target.value = "";
    });

    $id("openMusicFromSettings").addEventListener("click", () => openModal("musicModal"));
    $id("pauseMusicBtn").addEventListener("click", () => openModal("musicModal"));

    function setSwitch(el, on) {
      el.classList.toggle("on", !!on);
      el.setAttribute("aria-checked", String(!!on));
    }

    $id("musicVolumeSlider").addEventListener("input", (e) => {
      const st = SP.Storage.get().settings;
      st.musicVolume = Number(e.target.value) / 100;
      if (st.musicVolume > 0 && st.musicMuted) st.musicMuted = false;
      SP.Audio.syncFromSettings(st);
      SP.Storage.save();
      updateMuteIcons();
    });

    $id("sfxVolumeSlider").addEventListener("input", (e) => {
      const st = SP.Storage.get().settings;
      st.sfxVolume = Number(e.target.value) / 100;
      if (st.sfxVolume > 0 && st.sfxMuted) st.sfxMuted = false;
      SP.Audio.syncFromSettings(st);
      SP.Storage.save();
      updateMuteIcons();
    });

    $id("musicMuteToggle").addEventListener("click", () => {
      const st = SP.Storage.get().settings;
      st.musicMuted = !st.musicMuted;
      SP.Audio.syncFromSettings(st);
      SP.Storage.save();
      updateMuteIcons();
    });

    $id("sfxMuteToggle").addEventListener("click", () => {
      const st = SP.Storage.get().settings;
      st.sfxMuted = !st.sfxMuted;
      SP.Audio.syncFromSettings(st);
      SP.Storage.save();
      updateMuteIcons();
      if (!st.sfxMuted) SP.Audio.playClick();
    });

    document.querySelectorAll("#dpadModeSeg .seg-btn").forEach((b) => {
      b.addEventListener("click", () => {
        SP.Audio.playClick();
        const st = SP.Storage.get().settings;
        st.dpadMode = b.dataset.dpad;
        SP.Storage.save();
        syncSettingsUI();
        resizeGame();
      });
    });

    $id("vibrationToggle").addEventListener("click", () => {
      const st = SP.Storage.get().settings;
      st.vibration = !st.vibration;
      SP.Storage.save();
      syncSettingsUI();
      if (st.vibration) vibrate(20);
      SP.Audio.playClick();
    });

    $id("gridToggle").addEventListener("click", () => {
      const st = SP.Storage.get().settings;
      st.showGrid = !st.showGrid;
      game.configure({ showGrid: st.showGrid });
      SP.Storage.save();
      syncSettingsUI();
      SP.Audio.playClick();
    });

    $id("perfToggle").addEventListener("click", () => {
      const st = SP.Storage.get().settings;
      st.perfMode = !st.perfMode;
      game.configure({ perfMode: st.perfMode });
      ambientParticles = SP.Art.createAmbientParticles(SP.Storage.get().selection.env, st.perfMode ? 14 : 26);
      SP.Storage.save();
      syncSettingsUI();
      resizeGame();
      SP.Audio.playClick();
    });

    $id("resetDataBtn").addEventListener("click", async () => {
      if (confirm("Reset all Snake Paradise high scores, unlocked skins, worlds, saved songs, and settings?")) {
        await SP.Audio.clearAllCustomSongs();
        const fresh = SP.Storage.reset();
        SP.Audio.syncFromSettings(fresh.settings);
        applyTheme(fresh.selection.env);
        refreshHomeSummary();
        syncSettingsUI();
        showToast("🗑️ Saved data cleared");
      }
    });

    // ============ HOW TO PLAY FRUIT LEGEND ============
    let legendRendered = false;
    function renderFruitLegend() {
      if (legendRendered) return;
      legendRendered = true;
      const box = $id("fruitLegend");
      box.innerHTML = "";
      SP.FRUITS.forEach((f) => {
        const chip = document.createElement("div");
        chip.className = "fruit-chip";
        const cvs = document.createElement("canvas");
        cvs.width = 56;
        cvs.height = 56;
        const cctx = cvs.getContext("2d");
        cctx.translate(28, 28);
        SP.Art.drawFruitShape(cctx, f.id, 22);
        chip.appendChild(cvs);
        const info = document.createElement("div");
        info.innerHTML = `<strong>${f.name}</strong><small>+${f.points} pts</small>`;
        chip.appendChild(info);
        box.appendChild(chip);
      });
      // Golden bonus entry
      const gchip = document.createElement("div");
      gchip.className = "fruit-chip";
      const gcvs = document.createElement("canvas");
      gcvs.width = 56;
      gcvs.height = 56;
      SP.Art.drawFruit(gcvs.getContext("2d"), 28, 28, 44, "apple", true, 0, true);
      gchip.appendChild(gcvs);
      const ginfo = document.createElement("div");
      ginfo.innerHTML = `<strong>Golden</strong><small>3× BONUS!</small>`;
      gchip.appendChild(ginfo);
      box.appendChild(gchip);
    }

    // ============ BUTTON WIRING ============
    $id("playNowBtn").addEventListener("click", startGame);
    $id("playAgainBtn").addEventListener("click", startGame);
    $id("gameRestartBtn").addEventListener("click", startGame);
    $id("pauseRestartBtn").addEventListener("click", startGame);
    $id("resumeBtn").addEventListener("click", () => { SP.Audio.playClick(); game.resume(); });
    $id("pauseHomeBtn").addEventListener("click", goHome);
    $id("goHomeBtn").addEventListener("click", goHome);
    $id("pauseSettingsBtn").addEventListener("click", () => openModal("settingsModal"));
    $id("goSkinsBtn").addEventListener("click", () => {
      goHome();
      openModal("skinsModal");
    });

    $id("gamePauseBtn").addEventListener("click", () => {
      SP.Audio.playClick();
      if (game.state === "playing") game.pause();
      else if (game.state === "paused") game.resume();
    });

    function toggleMasterMute() {
      SP.Audio.unlock();
      const st = SP.Storage.get().settings;
      const muteNext = !(st.musicMuted && st.sfxMuted);
      st.musicMuted = muteNext;
      st.sfxMuted = muteNext;
      SP.Audio.syncFromSettings(st);
      SP.Storage.save();
      updateMuteIcons();
      if (!muteNext) {
        SP.Audio.playClick();
        SP.Audio.startMusic();
      }
    }

    $id("homeMuteBtn").addEventListener("click", toggleMasterMute);
    $id("gameMuteBtn").addEventListener("click", toggleMasterMute);

    function toggleFullscreen() {
      SP.Audio.playClick();
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    }

    $id("homeFullscreenBtn").addEventListener("click", toggleFullscreen);
    $id("gameFullscreenBtn").addEventListener("click", toggleFullscreen);

    // Difficulty & Mode selectors
    document.querySelectorAll("#homeDifficultySeg .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        SP.Audio.playClick();
        SP.Storage.get().selection.difficulty = btn.dataset.difficulty;
        SP.Storage.save();
        refreshHomeSummary();
      });
    });

    document.querySelectorAll("#homeModeSeg .seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        SP.Audio.playClick();
        SP.Storage.get().selection.mode = btn.dataset.mode;
        SP.Storage.save();
        refreshHomeSummary();
      });
    });

    // ============ KEYBOARD CONTROLS ============
    const KEY_MAP = {
      ArrowUp: "up",    w: "up",    W: "up",
      ArrowDown: "down",  s: "down",  S: "down",
      ArrowLeft: "left",  a: "left",  A: "left",
      ArrowRight: "right", d: "right", D: "right"
    };

    window.addEventListener("keydown", (e) => {
      const anyModalOpen = [...document.querySelectorAll(".modal-backdrop")].some(
        (m) => !m.classList.contains("hidden")
      );
      if (e.key === "Escape" && anyModalOpen) {
        closeAllModals();
        return;
      }

      if (KEY_MAP[e.key]) {
        if (currentScreen === "game" && !anyModalOpen) {
          e.preventDefault();
          game.queueDirection(KEY_MAP[e.key]);
        }
        return;
      }

      if (e.key === " " || e.code === "Space") {
        if (currentScreen === "game" && !anyModalOpen) {
          e.preventDefault();
          if (game.state === "playing") game.pause();
          else if (game.state === "paused") game.resume();
        }
        return;
      }

      if (e.key === "Enter" && !anyModalOpen) {
        if (currentScreen === "home" || game.state === "gameover") {
          e.preventDefault();
          startGame();
        }
      }
    });

    // ============ MOBILE SWIPE & D-PAD CONTROLS ============
    let touchStartX = 0;
    let touchStartY = 0;
    let swipeLocked = false;

    boardFrame.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      swipeLocked = false;
    }, { passive: true });

    boardFrame.addEventListener("touchmove", (e) => {
      if (currentScreen === "game") e.preventDefault();
      if (swipeLocked || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;
      const threshold = 22;
      if (Math.hypot(dx, dy) >= threshold) {
        if (Math.abs(dx) > Math.abs(dy)) {
          game.queueDirection(dx > 0 ? "right" : "left");
        } else {
          game.queueDirection(dy > 0 ? "down" : "up");
        }
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        swipeLocked = true;
      }
    }, { passive: false });

    document.querySelectorAll(".dpad-btn").forEach((btn) => {
      const dir = btn.dataset.dir;
      const fire = (e) => {
        e.preventDefault();
        btn.classList.add("pressed");
        game.queueDirection(dir);
        setTimeout(() => btn.classList.remove("pressed"), 110);
      };
      btn.addEventListener("touchstart", fire, { passive: false });
      btn.addEventListener("mousedown", fire);
    });

    // Prevent accidental scroll during gameplay on stage
    gameStage.addEventListener("touchmove", (e) => {
      if (currentScreen === "game") e.preventDefault();
    }, { passive: false });

    // Start music gracefully on homepage (immediately if allowed, and on first touch/click/key)
    const startHomepageMusic = () => {
      const st = SP.Storage.get().settings;
      if (!st.musicMuted) {
        SP.Audio.startMusic();
      }
    };

    const unlockOnce = () => {
      SP.Audio.unlock();
      startHomepageMusic();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce);
    window.addEventListener("keydown", unlockOnce);

    // Initialize UI & restore permanently saved songs from IndexedDB
    applyTheme(save.selection.env);
    refreshHomeSummary();
    SP.Audio.initSavedSongs(save.settings.musicTrack).then(() => {
      syncSettingsUI();
      startHomepageMusic();
      if (!$id("musicModal").classList.contains("hidden")) {
        renderMusicModal();
      }
    });
  });
})();
