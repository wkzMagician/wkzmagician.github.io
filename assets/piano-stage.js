(function () {
  "use strict";

  var root = document.documentElement;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. 中英双语系统 */
  var I18N = {
    zh: {
      brandSub: "奏鸣曲作品集",
      navIntro: "序曲",
      navLinks: "链接",
      navProjects: "项目",
      navGame: "游戏",
      navResearch: "研究",
      navPosts: "文章",
      heroRole: "独奏者 & 创造者",
      linksKicker: "华彩乐段 · 个人链接",
      staffHint: "拂过五线谱以拨动琴弦",
      mov1Num: "第一乐章",
      mov2Num: "第二乐章",
      mov3Num: "第三乐章",
      mov4Num: "第四乐章",
      projectsTitle: "项目 · Projects",
      gameTitle: "游戏 · Game",
      researchTitle: "研究 · Research",
      postsTitle: "文章 · Posts",
      restTitle: "Tacet · 休止待奏",
      restSub: "乐章谱写中，内容待添加",
      themeToDark: "夜曲模式",
      themeToLight: "象牙白键",
      bgmOn: "BGM · 开",
      bgmOff: "BGM · 关",
      sfxOn: "琴音 · 开",
      sfxOff: "琴音 · 关",
      langBtn: "EN",
      waltzTempo: "Tempo giusto · ♩ = 112 (3/4)",
      waltzPiece: "Chopin · Waltz Op. 64, No. 2 in C♯ Minor · 升c小调圆舞曲",
      nocturneTempo: "Larghetto · ♩ = 58 (6/4)",
      nocturnePiece: "Chopin · Nocturne Op. 9, No. 1 in B♭ Minor · 降b小调夜曲"
    },
    en: {
      brandSub: "Sonata Portfolio",
      navIntro: "Intro",
      navLinks: "Links",
      navProjects: "Projects",
      navGame: "Game",
      navResearch: "Research",
      navPosts: "Posts",
      heroRole: "Soloist & Creator",
      linksKicker: "Cadenza · Links",
      staffHint: "Brush across the staff to pluck the strings",
      mov1Num: "Movement I",
      mov2Num: "Movement II",
      mov3Num: "Movement III",
      mov4Num: "Movement IV",
      projectsTitle: "Projects",
      gameTitle: "Game",
      researchTitle: "Research",
      postsTitle: "Posts",
      restTitle: "Tacet · Silent Rest",
      restSub: "Composing in progress — entries coming soon",
      themeToDark: "Nocturne",
      themeToLight: "Ivory",
      bgmOn: "BGM · On",
      bgmOff: "BGM · Off",
      sfxOn: "Keys · On",
      sfxOff: "Keys · Off",
      langBtn: "中文",
      waltzTempo: "Tempo giusto · ♩ = 112 (3/4)",
      waltzPiece: "Chopin · Waltz Op. 64, No. 2 in C♯ Minor",
      nocturneTempo: "Larghetto · ♩ = 58 (6/4)",
      nocturnePiece: "Chopin · Nocturne Op. 9, No. 1 in B♭ Minor"
    }
  };

  var currentLang = root.getAttribute("data-lang") === "en" ? "en" : "zh";
  var currentTheme = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  var bgmEnabled = true;
  var soundEnabled = true;

  var themeToggle = document.getElementById("theme-toggle");
  var themeLabel = document.getElementById("theme-label");
  var themeIcon = document.getElementById("theme-icon");
  var metaTheme = document.getElementById("meta-theme-color");
  var langToggle = document.getElementById("lang-toggle");
  var langLabel = document.getElementById("lang-label");
  var bgmToggle = document.getElementById("bgm-toggle");
  var bgmLabel = document.getElementById("bgm-label");
  var soundToggle = document.getElementById("sound-toggle");
  var soundLabel = document.getElementById("sound-label");
  var scoreTempo = document.getElementById("score-tempo");
  var scorePiece = document.getElementById("score-piece");

  function syncUI() {
    var dict = I18N[currentLang];
    var isDark = currentTheme === "dark";

    root.setAttribute("data-lang", currentLang);
    root.lang = currentLang === "en" ? "en" : "zh-CN";
    root.setAttribute("data-theme", currentTheme);

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });

    if (themeLabel) themeLabel.textContent = isDark ? dict.themeToLight : dict.themeToDark;
    if (themeIcon) themeIcon.innerHTML = isDark ? "&#9728;" : "&#9680;";
    if (metaTheme) metaTheme.setAttribute("content", isDark ? "#0b0b0d" : "#f7f5f0");
    if (langLabel) langLabel.textContent = dict.langBtn;

    if (bgmToggle) bgmToggle.setAttribute("aria-pressed", String(bgmEnabled));
    if (bgmLabel) bgmLabel.textContent = bgmEnabled ? dict.bgmOn : dict.bgmOff;

    if (soundToggle) soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    if (soundLabel) soundLabel.textContent = soundEnabled ? dict.sfxOn : dict.sfxOff;

    if (scoreTempo) scoreTempo.textContent = isDark ? dict.nocturneTempo : dict.waltzTempo;
    if (scorePiece) scorePiece.textContent = isDark ? dict.nocturnePiece : dict.waltzPiece;
  }

  syncUI();

  if (langToggle) {
    langToggle.addEventListener("click", function () {
      currentLang = currentLang === "zh" ? "en" : "zh";
      syncUI();
      try {
        localStorage.setItem("piano-lang", currentLang);
      } catch (e) {}
    });
  }

  /* 2. Web Audio 触键泛音 + 真实钢琴家演奏录音 BGM 引擎 */
  var audioCtx = null;

  function ensureAudioContext() {
    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function triggerPianoVoice(freq, startTime, duration, velocity, destination) {
    if (!audioCtx || !freq) return;
    var dest = destination || audioCtx.destination;
    var t = Math.max(audioCtx.currentTime, startTime);
    var vol = Math.min(0.16, Math.max(0.015, velocity || 0.06));

    var env = audioCtx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.014);
    env.gain.exponentialRampToValueAtTime(vol * 0.42, t + Math.min(0.28, duration * 0.35));
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration + 0.35);
    env.connect(dest);

    var osc1 = audioCtx.createOscillator();
    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, t);

    var osc2 = audioCtx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, t);

    var g2 = audioCtx.createGain();
    g2.gain.setValueAtTime(0.26, t);
    g2.gain.exponentialRampToValueAtTime(0.02, t + duration * 0.55);

    osc1.connect(env);
    osc2.connect(g2);
    g2.connect(env);

    var stopAt = t + duration + 0.4;
    osc1.start(t);
    osc2.start(t);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  function playSfxNote(freq, duration) {
    if (!soundEnabled || !freq) return;
    var ctx = ensureAudioContext();
    if (!ctx) return;
    triggerPianoVoice(freq, ctx.currentTime, duration || 0.9, 0.075, ctx.destination);
  }

  var BGM_TRACKS = {
    light: "assets/audio/waltz-op64-no2.mp3",
    dark: "assets/audio/nocturne-op9-no1.mp3"
  };

  var bgmTracks = {
    light: null,
    dark: null
  };
  var activeTrackKey = null;
  var fadeIntervals = {};

  function getTrack(key) {
    if (!bgmTracks[key]) {
      var audio = new Audio(BGM_TRACKS[key]);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0;
      bgmTracks[key] = audio;
    }
    return bgmTracks[key];
  }

  // 页面加载即预热当前主题音频与音效上下文，缩短起奏等待
  (function preloadInitialAudio() {
    var initKey = currentTheme === "dark" ? "dark" : "light";
    var initAudio = getTrack(initKey);
    initAudio.load();
  })();

  function fadeTrack(key, targetVol, durationMs, onDone) {
    var audio = bgmTracks[key];
    if (!audio) {
      if (onDone) onDone();
      return;
    }
    if (fadeIntervals[key]) {
      window.clearInterval(fadeIntervals[key]);
      fadeIntervals[key] = null;
    }
    var startVol = audio.volume;
    var steps = Math.max(1, Math.round(durationMs / 30));
    var step = 0;
    fadeIntervals[key] = window.setInterval(function () {
      step += 1;
      var ratio = Math.min(1, step / steps);
      audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * ratio));
      if (ratio >= 1) {
        window.clearInterval(fadeIntervals[key]);
        fadeIntervals[key] = null;
        if (onDone) onDone();
      }
    }, 30);
  }

  function stopBGM() {
    Object.keys(bgmTracks).forEach(function (key) {
      var audio = bgmTracks[key];
      if (audio && !audio.paused) {
        fadeTrack(key, 0, 420, function () {
          audio.pause();
        });
      }
    });
    activeTrackKey = null;
  }

  function startBGM() {
    if (!bgmEnabled) return;
    var nextKey = currentTheme === "dark" ? "dark" : "light";
    var prevKey = activeTrackKey && activeTrackKey !== nextKey ? activeTrackKey : null;

    if (prevKey && bgmTracks[prevKey]) {
      var prevAudio = bgmTracks[prevKey];
      fadeTrack(prevKey, 0, 500, function () {
        prevAudio.pause();
      });
    }

    var nextAudio = getTrack(nextKey);
    activeTrackKey = nextKey;
    if (nextAudio.volume < 0.14) nextAudio.volume = 0.14;
    var playPromise = nextAudio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(function () {
        fadeTrack(nextKey, 0.55, 220);
      }).catch(function () {
        // 浏览器拦截自动播放时保持开启状态，待首次任意交互即刻自动起奏
        bindAutoplayUnlock();
      });
    } else {
      fadeTrack(nextKey, 0.55, 220);
    }
  }

  var unlockBound = false;
  function bindAutoplayUnlock() {
    if (unlockBound) return;
    unlockBound = true;
    function onFirstGesture() {
      document.removeEventListener("pointerdown", onFirstGesture);
      document.removeEventListener("keydown", onFirstGesture);
      unlockBound = false;
      ensureAudioContext();
      if (bgmEnabled) {
        var key = currentTheme === "dark" ? "dark" : "light";
        var audio = getTrack(key);
        if (audio.paused) startBGM();
      }
    }
    document.addEventListener("pointerdown", onFirstGesture, { passive: true });
    document.addEventListener("keydown", onFirstGesture, { passive: true });
  }

  // 页面加载时默认尝试启动 BGM
  startBGM();

  if (bgmToggle) {
    bgmToggle.addEventListener("click", function () {
      bgmEnabled = !bgmEnabled;
      syncUI();
      if (bgmEnabled) {
        startBGM();
      } else {
        stopBGM();
      }
    });
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      currentTheme = currentTheme === "dark" ? "light" : "dark";
      syncUI();
      try {
        localStorage.setItem("piano-theme", currentTheme);
      } catch (e) {}
      if (bgmEnabled) {
        startBGM();
      }
    });
  }

  if (soundToggle) {
    soundToggle.addEventListener("click", function () {
      soundEnabled = !soundEnabled;
      syncUI();
      if (soundEnabled) {
        playSfxNote(554.37, 0.85);
      }
    });
  }

  var interactiveKeys = document.querySelectorAll("[data-note]");
  interactiveKeys.forEach(function (el) {
    el.addEventListener("mouseenter", function () {
      var note = parseFloat(el.getAttribute("data-note"));
      playSfxNote(note, 0.7);
    });
    el.addEventListener("pointerdown", function () {
      el.classList.add("is-pressed");
      var note = parseFloat(el.getAttribute("data-note"));
      playSfxNote(note, 1.05);
    });
    el.addEventListener("pointerup", function () {
      el.classList.remove("is-pressed");
    });
    el.addEventListener("pointercancel", function () {
      el.classList.remove("is-pressed");
    });
    el.addEventListener("mouseleave", function () {
      el.classList.remove("is-pressed");
    });
  });

  /* 2.5 每个乐章超过 3 项时的「更多 / 收起」展开控制 */
  document.querySelectorAll("[data-more-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var list = btn.closest(".entry-list");
      if (!list) return;
      var expanded = list.classList.toggle("is-expanded");
      var total = btn.getAttribute("data-total") || "";
      btn.setAttribute("aria-expanded", String(expanded));

      var zhSpan = btn.querySelector("[data-more-zh]");
      var enSpan = btn.querySelector("[data-more-en]");
      if (zhSpan) {
        zhSpan.textContent = expanded
          ? "收起 · 仅显示前 3 项"
          : "更多 · 查看全部（共 " + total + " 项）";
      }
      if (enSpan) {
        enSpan.textContent = expanded
          ? "Less · Show Top 3"
          : "More · View All (" + total + ")";
      }
      playSfxNote(expanded ? 554.37 : 415.3, 0.8);
    });
  });

  if (reducedMotion) return;

  /* 3. 全屏飘落音符 Canvas 舞台 */
  var stage = document.getElementById("note-stage");
  if (!stage) return;
  var ctx = stage.getContext("2d");
  if (!ctx) return;

  var width = 0;
  var height = 0;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var pointer = { x: -9999, y: -9999, active: false };
  var glyphs = ["♪", "♫", "♩", "𝄞", "♬", "♭"];
  var particles = [];

  function resizeStage() {
    width = window.innerWidth;
    height = window.innerHeight;
    stage.width = Math.floor(width * dpr);
    stage.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createNote(startTop, burstX, burstY) {
    var depth = 0.45 + Math.random() * 0.85;
    var isBurst = typeof burstX === "number";
    return {
      glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
      x: isBurst ? burstX + (Math.random() - 0.5) * 28 : Math.random() * width,
      y: isBurst ? burstY : (startTop ? -24 - Math.random() * 140 : Math.random() * height),
      vx: isBurst ? (Math.random() - 0.5) * 1.4 : 0,
      vy: isBurst ? -(1.1 + Math.random() * 1.5) : (0.32 + depth * 0.48),
      size: Math.round(13 + depth * 14),
      alpha: 0.1 + depth * 0.18,
      gold: Math.random() < 0.24,
      phase: Math.random() * Math.PI * 2,
      sway: 0.25 + Math.random() * 0.45,
      rot: (Math.random() - 0.5) * 0.35,
      rotSpeed: (Math.random() - 0.5) * 0.008,
      burstLife: isBurst ? 110 : 0
    };
  }

  function initParticles() {
    particles = [];
    var count = Math.min(34, Math.max(16, Math.floor(width / 46)));
    for (var i = 0; i < count; i++) {
      particles.push(createNote(false));
    }
  }

  resizeStage();
  initParticles();

  window.addEventListener("resize", function () {
    resizeStage();
    initParticles();
  });

  window.addEventListener("mousemove", function (e) {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  }, { passive: true });

  window.addEventListener("mouseleave", function () {
    pointer.active = false;
  });

  window.addEventListener("click", function (e) {
    if (e.target.closest("a, button")) return;
    for (var i = 0; i < 4; i++) {
      particles.push(createNote(false, e.clientX, e.clientY));
    }
    if (particles.length > 52) {
      particles.splice(0, particles.length - 52);
    }
  });

  function renderNotes(time) {
    var isDark = currentTheme === "dark";
    var baseColor = isDark ? "242, 239, 233" : "17, 17, 19";
    var goldColor = isDark ? "212, 180, 117" : "169, 134, 67";

    ctx.clearRect(0, 0, width, height);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];

      if (p.burstLife > 0) {
        p.burstLife -= 1;
        p.vy += 0.028;
        p.x += p.vx;
        p.y += p.vy;
      } else {
        p.y += p.vy;
        p.x += Math.sin(time * 0.0011 + p.phase) * p.sway;
      }

      p.rot += p.rotSpeed;

      if (pointer.active) {
        var dx = p.x - pointer.x;
        var dy = p.y - pointer.y;
        var distSq = dx * dx + dy * dy;
        if (distSq < 12100 && distSq > 1) {
          var dist = Math.sqrt(distSq);
          var force = (110 - dist) / 110;
          p.x += (dx / dist) * force * 1.9;
          p.y += (dy / dist) * force * 1.1;
        }
      }

      if (p.y > height + 36 || (p.burstLife === 0 && (p.x < -40 || p.x > width + 40))) {
        if (particles.length > 36) {
          particles.splice(i, 1);
          continue;
        }
        particles[i] = createNote(true);
        continue;
      }

      var fade = p.burstLife > 0 ? Math.min(1, p.burstLife / 40) : 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.font = p.size + 'px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(" + (p.gold ? goldColor : baseColor) + ", " + (p.alpha * fade).toFixed(3) + ")";
      ctx.fillText(p.glyph, 0, 0);
      ctx.restore();
    }

    window.requestAnimationFrame(renderNotes);
  }

  window.requestAnimationFrame(renderNotes);

  /* 4. 首屏可拨动五线谱琴弦 */
  var staffContainer = document.querySelector("[data-staff-plucker]");
  var staffCanvas = staffContainer && staffContainer.querySelector(".staff-canvas");
  if (staffContainer && staffCanvas) {
    var sCtx = staffCanvas.getContext("2d");
    var strings = [0, 1, 2, 3, 4].map(function () {
      return { amp: 0, vel: 0, pluckX: 0.5 };
    });
    var sWidth = 0;
    var sHeight = 0;
    var lastY = null;

    function resizeStaff() {
      var rect = staffContainer.getBoundingClientRect();
      sWidth = rect.width;
      sHeight = rect.height;
      staffCanvas.width = Math.floor(sWidth * dpr);
      staffCanvas.height = Math.floor(sHeight * dpr);
      sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeStaff();
    window.addEventListener("resize", resizeStaff);

    var stringNotes = [415.3, 369.99, 329.63, 293.66, 277.18];

    function pluckStaffAt(clientX, clientY) {
      var rect = staffContainer.getBoundingClientRect();
      var xRatio = Math.max(0.08, Math.min(0.92, (clientX - rect.left) / rect.width));
      var y = clientY - rect.top;

      strings.forEach(function (st, idx) {
        var lineY = 14 + idx * 14;
        if (lastY !== null && ((lastY <= lineY && y >= lineY) || (lastY >= lineY && y <= lineY))) {
          st.vel = (y - lastY) * 0.9;
          st.pluckX = xRatio;
          playSfxNote(stringNotes[idx], 0.65);
        } else if (Math.abs(y - lineY) < 6 && Math.abs(st.amp) < 1) {
          st.vel = 4.5;
          st.pluckX = xRatio;
        }
      });
      lastY = y;
    }

    staffContainer.addEventListener("mousemove", function (e) {
      pluckStaffAt(e.clientX, e.clientY);
    });

    staffContainer.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches[0]) {
        lastY = null;
        pluckStaffAt(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    staffContainer.addEventListener("touchmove", function (e) {
      if (e.touches && e.touches[0]) {
        pluckStaffAt(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    staffContainer.addEventListener("mouseleave", function () {
      lastY = null;
    });

    staffContainer.addEventListener("touchend", function () {
      lastY = null;
    });

    function renderStaff() {
      var isDark = currentTheme === "dark";
      sCtx.clearRect(0, 0, sWidth, sHeight);

      strings.forEach(function (st, idx) {
        var baseY = 14 + idx * 14;
        st.vel += -st.amp * 0.24;
        st.vel *= 0.88;
        st.amp += st.vel;

        sCtx.beginPath();
        sCtx.moveTo(0, baseY);
        sCtx.quadraticCurveTo(sWidth * st.pluckX, baseY + st.amp * 2.2, sWidth, baseY);
        var active = Math.abs(st.amp) > 0.35;
        sCtx.strokeStyle = active
          ? (isDark ? "rgba(212, 180, 117, 0.72)" : "rgba(169, 134, 67, 0.75)")
          : (isDark ? "rgba(242, 239, 233, 0.16)" : "rgba(17, 17, 19, 0.14)");
        sCtx.lineWidth = active ? 1.4 : 1;
        sCtx.stroke();
      });

      window.requestAnimationFrame(renderStaff);
    }

    window.requestAnimationFrame(renderStaff);
  }
})();
