(() => {
  const TARGET_DATE = new Date('2027-01-01T00:00:00').getTime();
  const GITHUB_PAGES_FALLBACK = 'https://vidhayakd8-max.github.io/happy_new_year_2027/';

  const DEFAULT_GREETING = {
    to: 'Everyone Everywhere',
    from: 'Your Friend',
    msg: 'May 2027 bring you bold beginnings, quiet mornings, cherished company, and moments worth remembering.',
    theme: 'ivory'
  };

  const THEME_PALETTES = {
    ivory: ['#d9b45d', '#f5dfa1', '#c03945', '#ffffff', '#e6c56f'],
    burgundy: ['#e0b45c', '#f7dfa2', '#ffffff', '#d4828f', '#f0c76b'],
    emerald: ['#d9b45d', '#f4dc9b', '#6ee7b7', '#ffffff', '#facc15'],
    rose: ['#d7948b', '#f7cdc6', '#e8c474', '#ffffff', '#c96f78']
  };

  const THEME_CANVAS_BG = {
    ivory: 'rgba(20, 34, 43, 0.25)',
    burgundy: 'rgba(26, 15, 18, 0.25)',
    emerald: 'rgba(12, 23, 21, 0.25)',
    rose: 'rgba(38, 24, 30, 0.25)'
  };

  // DOM Elements
  const envelopeStage = document.getElementById('envelope-stage');
  const envelopeCard = document.getElementById('envelope-card');
  const openSealBtn = document.getElementById('open-seal-btn');
  const skipEnvelopeBtn = document.getElementById('skip-envelope-btn');
  const replayEnvelopeBtn = document.getElementById('replay-envelope-btn');
  const envRecipient = document.getElementById('env-recipient');
  const cardStage = document.getElementById('card-stage');

  const recipientLine = document.getElementById('recipient-line');
  const greetingMessage = document.getElementById('greeting-message');
  const senderLine = document.getElementById('sender-line');

  const daysVal = document.getElementById('days-val');
  const hoursVal = document.getElementById('hours-val');
  const minutesVal = document.getElementById('minutes-val');
  const secondsVal = document.getElementById('seconds-val');
  const countdownStatusText = document.getElementById('countdown-status-text');
  const timezoneBadge = document.getElementById('timezone-badge');
  const celebrationBanner = document.getElementById('celebration-banner');

  const toggleBuilderBtn = document.getElementById('toggle-builder-btn');
  const closeBuilderBtn = document.getElementById('close-builder-btn');
  const shareBuilder = document.getElementById('share-builder');
  const quickCopyBtn = document.getElementById('quick-copy-btn');

  const inputTo = document.getElementById('input-to');
  const inputFrom = document.getElementById('input-from');
  const inputMsg = document.getElementById('input-msg');
  const shareUrlInput = document.getElementById('share-url-input');
  const copyGeneratedBtn = document.getElementById('copy-generated-btn');
  const nativeShareBtn = document.getElementById('native-share-btn');
  const whatsappShareLink = document.getElementById('whatsapp-share-link');
  const resetFormBtn = document.getElementById('reset-form-btn');
  const presetChips = document.querySelectorAll('.preset-chip');
  const themeChips = document.querySelectorAll('.theme-chip');

  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const musicPlayBtn = document.getElementById('music-play-btn');
  const musicPlayIcon = document.getElementById('music-play-icon');
  const musicEq = document.getElementById('music-eq');
  const songSelect = document.getElementById('song-select');
  const popConfettiBtn = document.getElementById('pop-confetti-btn');
  const launchFireworkBtn = document.getElementById('launch-firework-btn');
  const previewMidnightBtn = document.getElementById('preview-midnight-btn');
  const toastEl = document.getElementById('toast');

  let currentTheme = 'ivory';
  let isPreviewMidnight = false;
  let celebrationTriggered = false;
  let soundEnabled = false;
  let isMusicPlaying = false;
  let userPausedMusic = false;
  let musicLoopTimer = null;
  let activeMusicNodes = [];
  let audioCtx = null;
  let toastTimer = null;
  let lastSecond = '';
  let envelopeOpenInProgress = false;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, 2600);
  }

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function getAudioContext() {
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return null;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playChime(freq = 587.33, duration = 0.3) {
    if (!soundEnabled && !isMusicPlaying) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.032, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Ignore audio errors
    }
  }

  function playMusicBoxNote(ctx, freq, startTime, duration, volume = 0.06) {
    if (!freq) return;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, startTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.gain.linearRampToValueAtTime(volume, startTime + 0.025);
    masterGain.gain.exponentialRampToValueAtTime(volume * 0.32, startTime + Math.min(0.28, duration * 0.6));
    masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.35);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.18, startTime);

    osc1.connect(filter);
    osc2.connect(harmonicGain);
    harmonicGain.connect(filter);
    filter.connect(masterGain);
    masterGain.connect(ctx.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.4);
    osc2.stop(startTime + duration + 0.4);
    activeMusicNodes.push(osc1, osc2);
  }

  function playPadChord(ctx, freqs, startTime, duration, volume = 0.018) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.4);

    filter.connect(gain);
    gain.connect(ctx.destination);

    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.45);
      activeMusicNodes.push(osc);
    });
  }

  // Note frequencies (Hz)
  const N = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, B5: 987.77,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, B3: 246.94
  };

  // Classic New Year's Eve Instrumental: Auld Lang Syne (F Major)
  const SONG_AULD = {
    beatDur: 0.46,
    melody: [
      [N.C4, 1],
      [N.F4, 1.5], [N.F4, 0.5], [N.F4, 1], [N.A4, 1],
      [N.G4, 1.5], [N.F4, 0.5], [N.G4, 1], [N.A4, 1],
      [N.F4, 1.5], [N.F4, 0.5], [N.A4, 1], [N.C5, 1],
      [N.D5, 3], [N.D5, 1],
      [N.C5, 1.5], [N.A4, 0.5], [N.A4, 1], [N.F4, 1],
      [N.G4, 1.5], [N.F4, 0.5], [N.G4, 1], [N.A4, 1],
      [N.F4, 1.5], [N.D4, 0.5], [N.D4, 1], [N.C4, 1],
      [N.F4, 3], [N.D5, 1],
      // Chorus
      [N.C5, 1.5], [N.A4, 0.5], [N.A4, 1], [N.F4, 1],
      [N.G4, 1.5], [N.F4, 0.5], [N.G4, 1], [N.D5, 1],
      [N.C5, 1.5], [N.A4, 0.5], [N.A4, 1], [N.C5, 1],
      [N.D5, 3], [N.D5, 1],
      [N.C5, 1.5], [N.A4, 0.5], [N.A4, 1], [N.F4, 1],
      [N.G4, 1.5], [N.F4, 0.5], [N.G4, 1], [N.A4, 1],
      [N.F4, 1.5], [N.D4, 0.5], [N.D4, 1], [N.C4, 1],
      [N.F4, 4]
    ],
    chords: [
      [1, [N.F3, N.A3, N.C4], 4],
      [5, [N.C3, N.G3, N.Bb3], 4],
      [9, [N.F3, N.A3, N.C4], 4],
      [13, [N.Bb3, N.D4, N.F4], 4],
      [17, [N.F3, N.A3, N.C4], 4],
      [21, [N.C3, N.G3, N.Bb3], 4],
      [25, [N.D3, N.F3, N.A3], 4],
      [29, [N.F3, N.A3, N.C4], 4],
      [33, [N.F3, N.A3, N.C4], 4],
      [37, [N.C3, N.G3, N.Bb3], 4],
      [41, [N.F3, N.A3, N.C4], 4],
      [45, [N.Bb3, N.D4, N.F4], 4],
      [49, [N.F3, N.A3, N.C4], 4],
      [53, [N.C3, N.G3, N.Bb3], 4],
      [57, [N.D3, N.F3, N.A3], 4],
      [61, [N.F3, N.A3, N.C4], 4]
    ]
  };

  // Bright Original Instrumental: New Year Chime Waltz (G Major)
  const SONG_WALTZ = {
    beatDur: 0.4,
    melody: [
      [N.G4, 1], [N.B4, 1], [N.D5, 1], [N.G5, 2], [N.Fs5, 1],
      [N.E5, 2], [N.D5, 1], [N.B4, 3],
      [N.C5, 1], [N.E5, 1], [N.G5, 1], [N.Fs5, 2], [N.E5, 1],
      [N.D5, 3], [N.B4, 2], [N.A4, 1],
      [N.G4, 1], [N.B4, 1], [N.D5, 1], [N.G5, 2], [N.A5, 1],
      [N.B5, 2], [N.G5, 1], [N.E5, 3],
      [N.D5, 1], [N.E5, 1], [N.Fs5, 1], [N.G5, 2], [N.D5, 1],
      [N.G5, 5], [0, 1]
    ],
    chords: [
      [0, [N.G3, N.B3, N.D4], 6],
      [6, [N.E3, N.G3, N.B3], 6],
      [12, [N.C3, N.E3, N.G3], 6],
      [18, [N.D3, N.Fs3 || 185, N.A3], 6],
      [24, [N.G3, N.B3, N.D4], 6],
      [30, [N.C3, N.E3, N.G3], 6],
      [36, [N.D3, 185.00, N.A3], 6],
      [42, [N.G3, N.B3, N.D4], 6]
    ]
  };

  function updateMusicUI() {
    soundToggleBtn.classList.toggle('active', isMusicPlaying);
    soundToggleBtn.innerHTML = isMusicPlaying ? '&#9835; Playing' : '&#9835; Play Song';
    musicPlayIcon.innerHTML = isMusicPlaying ? '&#10074;&#10074;' : '&#9654;';
    musicPlayBtn.setAttribute('aria-label', isMusicPlaying ? 'Pause instrumental music' : 'Play Happy New Year instrumental song');
    musicEq.classList.toggle('playing', isMusicPlaying);
  }

  function clearActiveMusicNodes() {
    clearTimeout(musicLoopTimer);
    musicLoopTimer = null;
    activeMusicNodes.forEach((node) => {
      try { node.stop(); } catch { /* already stopped */ }
    });
    activeMusicNodes = [];
  }

  function scheduleSongLoop() {
    if (!isMusicPlaying) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const song = songSelect && songSelect.value === 'waltz' ? SONG_WALTZ : SONG_AULD;
    const startBase = ctx.currentTime + 0.08;
    let cursorBeats = 0;

    song.melody.forEach(([freq, beats]) => {
      const t = startBase + cursorBeats * song.beatDur;
      if (freq > 0) {
        playMusicBoxNote(ctx, freq, t, beats * song.beatDur * 0.96, 0.055);
      }
      cursorBeats += beats;
    });

    song.chords.forEach(([startBeat, freqs, beats]) => {
      const t = startBase + startBeat * song.beatDur;
      playPadChord(ctx, freqs, t, beats * song.beatDur * 0.98, 0.017);
    });

    const totalMs = cursorBeats * song.beatDur * 1000 + 450;
    musicLoopTimer = setTimeout(() => {
      activeMusicNodes = [];
      scheduleSongLoop();
    }, totalMs);
  }

  function startMusic(fromAuto = false) {
    if (isMusicPlaying) return;
    if (fromAuto && userPausedMusic) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    soundEnabled = true;
    isMusicPlaying = true;
    userPausedMusic = false;
    updateMusicUI();
    scheduleSongLoop();
  }

  function stopMusic(manual = false) {
    isMusicPlaying = false;
    soundEnabled = false;
    if (manual) userPausedMusic = true;
    clearActiveMusicNodes();
    updateMusicUI();
  }

  function toggleMusic() {
    if (isMusicPlaying) {
      stopMusic(true);
    } else {
      startMusic(false);
    }
  }

  function detectTimezone() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) {
        timezoneBadge.textContent = tz.replace(/_/g, ' ');
      }
    } catch {
      timezoneBadge.textContent = 'Local Time';
    }
  }

  function parseQueryParams() {
    const searchParams = new URLSearchParams(window.location.search);
    const hashStr = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
    const hashParams = new URLSearchParams(hashStr);
    const rawTheme = (searchParams.get('theme') || hashParams.get('theme') || 'ivory').trim();
    return {
      to: (searchParams.get('to') || hashParams.get('to') || '').trim(),
      from: (searchParams.get('from') || hashParams.get('from') || '').trim(),
      msg: (searchParams.get('msg') || hashParams.get('msg') || '').trim(),
      theme: THEME_PALETTES[rawTheme] ? rawTheme : 'ivory'
    };
  }

  function getShareBaseUrl() {
    const isWeb = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    if (isWeb && window.location.origin && window.location.origin !== 'null') {
      return window.location.origin + window.location.pathname;
    }
    return GITHUB_PAGES_FALLBACK;
  }

  function buildShareUrl(data) {
    const base = getShareBaseUrl();
    const params = new URLSearchParams();
    if (data.to) params.set('to', data.to);
    if (data.from) params.set('from', data.from);
    if (data.msg) params.set('msg', data.msg);
    if (data.theme && data.theme !== 'ivory') params.set('theme', data.theme);
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }

  function applyTheme(themeName) {
    currentTheme = THEME_PALETTES[themeName] ? themeName : 'ivory';
    document.body.setAttribute('data-theme', currentTheme);
    themeChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.theme === currentTheme);
    });
  }

  function renderGreeting(data) {
    const toText = data.to || DEFAULT_GREETING.to;
    const msgText = data.msg || DEFAULT_GREETING.msg;
    const fromText = data.from || DEFAULT_GREETING.from;

    envRecipient.textContent = toText;
    recipientLine.textContent = `Dearest ${toText},`;
    greetingMessage.textContent = msgText;
    senderLine.textContent = fromText;
    applyTheme(data.theme || currentTheme);

    const url = buildShareUrl(data);
    shareUrlInput.value = url;

    const shareText = `You received a Happy New Year 2027 greeting card${data.to ? ` for ${data.to}` : ''}! Open it here (with live countdown): ${url}`;
    whatsappShareLink.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  }

  function getCurrentFormData() {
    return {
      to: inputTo.value.trim(),
      from: inputFrom.value.trim(),
      msg: inputMsg.value.trim(),
      theme: currentTheme
    };
  }

  function syncFromInputs() {
    const data = getCurrentFormData();
    renderGreeting(data);
    const isWeb = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    if (isWeb && window.location.origin && window.location.origin !== 'null') {
      try {
        window.history.replaceState({}, '', buildShareUrl(data));
      } catch {
        // Ignore history errors in sandboxed frames
      }
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Shareable greeting link copied!');
    } catch {
      shareUrlInput.select();
      document.execCommand('copy');
      showToast('Shareable greeting link copied!');
    }
  }

  // Envelope Open / Replay Flow
  function openEnvelope() {
    if (envelopeOpenInProgress) return;
    envelopeOpenInProgress = true;
    envelopeCard.classList.add('opening');
    getAudioContext();
    playChime(523.25, 0.28);
    setTimeout(() => playChime(659.25, 0.32), 160);

    setTimeout(() => {
      envelopeStage.classList.add('hidden');
      cardStage.classList.remove('hidden');
      popConfettiBurst(60);
      launchFireworkSalvo(3);
      startMusic(true);
      envelopeOpenInProgress = false;
    }, 680);
  }

  function showCardDirectly() {
    envelopeCard.classList.remove('opening');
    envelopeStage.classList.add('hidden');
    cardStage.classList.remove('hidden');
  }

  function replayEnvelope() {
    shareBuilder.classList.add('hidden');
    cardStage.classList.add('hidden');
    envelopeCard.classList.remove('opening');
    envelopeStage.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = isPreviewMidnight ? 0 : TARGET_DATE - now;

    if (diff <= 0) {
      daysVal.textContent = '00';
      hoursVal.textContent = '00';
      minutesVal.textContent = '00';
      secondsVal.textContent = '00';
      countdownStatusText.textContent = isPreviewMidnight
        ? 'Midnight Preview'
        : 'Happy New Year 2027!';
      celebrationBanner.classList.remove('hidden');

      if (!celebrationTriggered) {
        celebrationTriggered = true;
        launchFireworkSalvo(6);
        popConfettiBurst(85);
        playChime(783.99, 0.45);
      }
      return;
    }

    celebrationBanner.classList.add('hidden');
    countdownStatusText.textContent = 'Counting down to midnight';

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    daysVal.textContent = pad(days);
    hoursVal.textContent = pad(hours);
    minutesVal.textContent = pad(minutes);

    const secStr = pad(seconds);
    if (secStr !== lastSecond) {
      lastSecond = secStr;
      secondsVal.textContent = secStr;
      secondsVal.classList.add('tick');
      setTimeout(() => secondsVal.classList.remove('tick'), 180);
    }
  }

  // Ambient Stars + Bokeh + Confetti + Fireworks Canvas
  const canvas = document.getElementById('fireworks-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let rockets = [];
  let confettiPieces = [];
  let stars = [];
  let bokehOrbs = [];

  function initAmbient() {
    const starCount = Math.min(75, Math.floor((window.innerWidth * window.innerHeight) / 18000));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.85,
      r: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.014 + Math.random() * 0.022
    }));

    bokehOrbs = Array.from({ length: 14 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 18 + Math.random() * 34,
      vy: -(0.1 + Math.random() * 0.2),
      vx: (Math.random() - 0.5) * 0.14,
      alpha: 0.03 + Math.random() * 0.045
    }));
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initAmbient();
  }

  class Particle {
    constructor(x, y, color, speed, angle, isSparkle = false) {
      this.x = x;
      this.y = y;
      this.color = color;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.alpha = 1;
      this.decay = isSparkle ? 0.03 + Math.random() * 0.02 : 0.012 + Math.random() * 0.014;
      this.gravity = isSparkle ? 0.02 : 0.045;
      this.size = isSparkle ? 1.2 + Math.random() * 1.1 : 1.7 + Math.random() * 2;
    }

    update() {
      this.vx *= 0.985;
      this.vy *= 0.985;
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= this.decay;
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  class ConfettiPiece {
    constructor(x, y) {
      const palette = THEME_PALETTES[currentTheme] || THEME_PALETTES.ivory;
      this.x = x;
      this.y = y;
      this.w = 6 + Math.random() * 5;
      this.h = 4 + Math.random() * 4;
      this.color = palette[Math.floor(Math.random() * palette.length)];
      this.vx = (Math.random() - 0.5) * 12;
      this.vy = -5 - Math.random() * 8;
      this.gravity = 0.16;
      this.rot = Math.random() * Math.PI * 2;
      this.vRot = (Math.random() - 0.5) * 0.24;
      this.alpha = 1;
    }

    update() {
      this.vx *= 0.986;
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.rot += this.vRot;
      if (this.y > canvas.height * 0.8) {
        this.alpha -= 0.025;
      }
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
      ctx.restore();
    }
  }

  class Rocket {
    constructor(targetX, targetY) {
      const palette = THEME_PALETTES[currentTheme] || THEME_PALETTES.ivory;
      this.x = targetX + (Math.random() - 0.5) * 60;
      this.y = canvas.height + 10;
      this.targetX = targetX;
      this.targetY = targetY;
      this.speed = 9.5 + Math.random() * 3.5;
      const angle = Math.atan2(targetY - this.y, targetX - this.x);
      this.vx = Math.cos(angle) * this.speed;
      this.vy = Math.sin(angle) * this.speed;
      this.color = palette[Math.floor(Math.random() * palette.length)];
      this.exploded = false;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (Math.random() > 0.5) {
        particles.push(new Particle(this.x, this.y, this.color, 0.45, Math.PI / 2, true));
      }
      if (this.y <= this.targetY) {
        this.exploded = true;
        explode(this.x, this.y, this.color);
      }
    }

    draw() {
      ctx.save();
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function explode(x, y, baseColor) {
    const count = 48 + Math.floor(Math.random() * 24);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const speed = 1.6 + Math.random() * 5.0;
      const color = Math.random() > 0.24 ? baseColor : '#ffffff';
      particles.push(new Particle(x, y, color, speed, angle));
    }
    playChime(440 + Math.random() * 260, 0.2);
  }

  function launchFireworkAt(x, y) {
    rockets.push(new Rocket(x, y));
  }

  function launchFireworkSalvo(count = 4) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const x = canvas.width * (0.14 + Math.random() * 0.72);
        const y = canvas.height * (0.14 + Math.random() * 0.34);
        launchFireworkAt(x, y);
      }, i * 250);
    }
  }

  function popConfettiBurst(count = 75) {
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.36;
    const centerCount = Math.floor(count * 0.4);
    for (let i = 0; i < centerCount; i++) {
      confettiPieces.push(new ConfettiPiece(cx + (Math.random() - 0.5) * 180, cy));
    }
    // Dual side party popper cannons!
    const sideCount = Math.floor(count * 0.3);
    for (let i = 0; i < sideCount; i++) {
      const leftPiece = new ConfettiPiece(16, canvas.height * 0.86);
      leftPiece.vx = 4 + Math.random() * 10;
      leftPiece.vy = -10 - Math.random() * 9;
      confettiPieces.push(leftPiece);

      const rightPiece = new ConfettiPiece(canvas.width - 16, canvas.height * 0.86);
      rightPiece.vx = -(4 + Math.random() * 10);
      rightPiece.vy = -10 - Math.random() * 9;
      confettiPieces.push(rightPiece);
    }
    playChime(659.25, 0.24);
  }

  function animateCanvas() {
    ctx.fillStyle = THEME_CANVAS_BG[currentTheme] || THEME_CANVAS_BG.ivory;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const palette = THEME_PALETTES[currentTheme] || THEME_PALETTES.ivory;

    for (let i = 0; i < bokehOrbs.length; i++) {
      const b = bokehOrbs[i];
      b.y += b.vy;
      b.x += b.vx;
      if (b.y < -b.r) {
        b.y = canvas.height + b.r;
        b.x = Math.random() * canvas.width;
      }
      ctx.save();
      ctx.globalAlpha = b.alpha;
      ctx.fillStyle = palette[i % 2];
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      const alpha = 0.2 + ((Math.sin(s.phase) + 1) * 0.22);
      ctx.fillStyle = `rgba(255, 248, 228, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      rockets[i].update();
      rockets[i].draw();
      if (rockets[i].exploded) rockets.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update();
      particles[i].draw();
      if (particles[i].alpha <= 0) particles.splice(i, 1);
    }

    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      confettiPieces[i].update();
      confettiPieces[i].draw();
      if (confettiPieces[i].alpha <= 0 || confettiPieces[i].y > canvas.height + 30) {
        confettiPieces.splice(i, 1);
      }
    }

    requestAnimationFrame(animateCanvas);
  }

  // Event Listeners
  openSealBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openEnvelope();
  });

  envelopeCard.addEventListener('click', openEnvelope);
  envelopeCard.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });

  skipEnvelopeBtn.addEventListener('click', showCardDirectly);
  replayEnvelopeBtn.addEventListener('click', replayEnvelope);

  toggleBuilderBtn.addEventListener('click', () => {
    showCardDirectly();
    shareBuilder.classList.toggle('hidden');
    if (!shareBuilder.classList.contains('hidden')) {
      shareBuilder.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  closeBuilderBtn.addEventListener('click', () => {
    shareBuilder.classList.add('hidden');
  });

  [inputTo, inputFrom, inputMsg].forEach((el) => {
    el.addEventListener('input', syncFromInputs);
  });

  themeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      applyTheme(chip.dataset.theme);
      syncFromInputs();
      popConfettiBurst(30);
    });
  });

  presetChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      inputMsg.value = chip.dataset.wish || '';
      syncFromInputs();
    });
  });

  quickCopyBtn.addEventListener('click', () => {
    copyText(shareUrlInput.value || window.location.href);
  });

  copyGeneratedBtn.addEventListener('click', () => {
    copyText(shareUrlInput.value);
  });

  nativeShareBtn.addEventListener('click', async () => {
    const data = getCurrentFormData();
    const url = shareUrlInput.value;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Happy New Year 2027 Greeting Card',
          text: data.msg || DEFAULT_GREETING.msg,
          url
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      copyText(url);
    }
  });

  resetFormBtn.addEventListener('click', () => {
    inputTo.value = '';
    inputFrom.value = '';
    inputMsg.value = '';
    applyTheme('ivory');
    syncFromInputs();
    showToast('Card reset to default');
  });

  soundToggleBtn.addEventListener('click', toggleMusic);

  musicPlayBtn.addEventListener('click', toggleMusic);

  songSelect.addEventListener('change', () => {
    if (isMusicPlaying) {
      clearActiveMusicNodes();
      scheduleSongLoop();
    } else {
      startMusic(false);
    }
    const label = songSelect.options[songSelect.selectedIndex].text;
    showToast(`Playing: ${label}`);
  });

  popConfettiBtn.addEventListener('click', () => {
    popConfettiBurst(65);
  });

  launchFireworkBtn.addEventListener('click', () => {
    launchFireworkSalvo(4);
  });

  // Wish Lantern Feature
  const lanternLayer = document.getElementById('lantern-layer');
  const lanternWishInput = document.getElementById('lantern-wish-input');
  const releaseLanternBtn = document.getElementById('release-lantern-btn');

  function releaseWishLantern(rawText = '') {
    if (!lanternLayer) return;
    const wish = (rawText || '').trim();
    const el = document.createElement('div');
    el.className = 'sky-lantern';
    const leftPct = 10 + Math.random() * 80;
    const driftPx = (Math.random() - 0.5) * 120;
    const durSec = 9 + Math.random() * 4.5;
    el.style.left = `${leftPct}%`;
    el.style.setProperty('--drift', `${driftPx}px`);
    el.style.setProperty('--dur', `${durSec}s`);

    const body = document.createElement('div');
    body.className = 'lantern-body';
    el.appendChild(body);

    if (wish) {
      const tag = document.createElement('span');
      tag.className = 'lantern-wish-tag';
      tag.textContent = wish;
      el.appendChild(tag);
    }

    lanternLayer.appendChild(el);
    playChime(587.33, 0.35);
    setTimeout(() => el.remove(), durSec * 1000 + 300);
  }

  if (releaseLanternBtn) {
    releaseLanternBtn.addEventListener('click', () => {
      const wish = lanternWishInput.value.trim() || 'Joy & Peace in 2027';
      releaseWishLantern(wish);
      lanternWishInput.value = '';
      showToast('Your 2027 wish lantern is rising into the sky!');
    });
  }

  if (lanternWishInput) {
    lanternWishInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        releaseLanternBtn.click();
      }
    });
  }

  // Dramatic 10-Second Midnight Finale Show
  const finaleOverlay = document.getElementById('finale-overlay');
  const finaleKicker = document.getElementById('finale-kicker');
  const finaleNumber = document.getElementById('finale-number');
  const finaleSub = document.getElementById('finale-sub');
  const closeFinaleBtn = document.getElementById('close-finale-btn');
  let finaleTimer = null;

  function stopFinaleCountdown() {
    clearInterval(finaleTimer);
    finaleTimer = null;
    if (finaleOverlay) finaleOverlay.classList.add('hidden');
    if (finaleNumber) finaleNumber.classList.remove('celebrate', 'pop');
    previewMidnightBtn.classList.remove('active');
    previewMidnightBtn.innerHTML = '&#10024; 10s Finale';
  }

  function startFinaleCountdown() {
    showCardDirectly();
    clearInterval(finaleTimer);
    let count = 10;

    finaleOverlay.classList.remove('hidden');
    previewMidnightBtn.classList.add('active');
    previewMidnightBtn.textContent = 'Running Finale...';
    finaleKicker.textContent = 'Final Seconds to 2027';
    finaleSub.textContent = 'Make a wish and get ready!';
    finaleNumber.classList.remove('celebrate');

    function tickFinale() {
      if (count > 0) {
        finaleNumber.textContent = String(count);
        finaleNumber.classList.remove('pop');
        void finaleNumber.offsetWidth; // trigger reflow for animation
        finaleNumber.classList.add('pop');
        playChime(392 + (10 - count) * 32, 0.22);
        launchFireworkSalvo(count <= 3 ? 3 : 1);
        count -= 1;
      } else {
        clearInterval(finaleTimer);
        finaleTimer = null;
        finaleKicker.textContent = 'It Is Midnight';
        finaleNumber.textContent = 'Happy New Year 2027!';
        finaleNumber.classList.add('celebrate');
        finaleSub.textContent = 'Wishing you magic, joy & new beginnings!';
        launchFireworkSalvo(9);
        popConfettiBurst(120);
        releaseWishLantern('Happy New Year 2027!');
        setTimeout(() => releaseWishLantern('Health & Joy'), 900);
        setTimeout(() => launchFireworkSalvo(6), 1400);
        setTimeout(() => popConfettiBurst(90), 1700);
        startMusic(true);
      }
    }

    tickFinale();
    finaleTimer = setInterval(tickFinale, 950);
  }

  previewMidnightBtn.addEventListener('click', startFinaleCountdown);
  if (closeFinaleBtn) closeFinaleBtn.addEventListener('click', stopFinaleCountdown);

  document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, input, textarea, select, .greeting-card, .envelope-card, .builder-panel')) return;
    launchFireworkAt(e.clientX, e.clientY);
  });

  window.addEventListener('resize', resizeCanvas);

  // Subtle ambient sky fireworks so the evening always feels alive
  setInterval(() => {
    if (document.hidden) return;
    const x = canvas.width * (0.12 + Math.random() * 0.76);
    const y = canvas.height * (0.12 + Math.random() * 0.34);
    launchFireworkAt(x, y);
  }, 5500);

  // Init
  const initial = parseQueryParams();
  inputTo.value = initial.to;
  inputFrom.value = initial.from;
  inputMsg.value = initial.msg;

  detectTimezone();
  renderGreeting(initial);
  updateCountdown();
  setInterval(updateCountdown, 1000);

  resizeCanvas();
  animateCanvas();
})();
