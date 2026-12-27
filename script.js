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
  const popConfettiBtn = document.getElementById('pop-confetti-btn');
  const launchFireworkBtn = document.getElementById('launch-firework-btn');
  const previewMidnightBtn = document.getElementById('preview-midnight-btn');
  const toastEl = document.getElementById('toast');

  let currentTheme = 'ivory';
  let isPreviewMidnight = false;
  let celebrationTriggered = false;
  let soundEnabled = false;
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

  function playChime(freq = 587.33, duration = 0.3) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.045, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch {
      // Ignore audio errors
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
    playChime(523.25, 0.28);
    setTimeout(() => playChime(659.25, 0.32), 160);

    setTimeout(() => {
      envelopeStage.classList.add('hidden');
      cardStage.classList.remove('hidden');
      popConfettiBurst(60);
      launchFireworkSalvo(3);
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

  function popConfettiBurst(count = 65) {
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.36;
    for (let i = 0; i < count; i++) {
      confettiPieces.push(new ConfettiPiece(cx + (Math.random() - 0.5) * 160, cy));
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

  soundToggleBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggleBtn.classList.toggle('active', soundEnabled);
    soundToggleBtn.textContent = soundEnabled ? 'Sound: On' : 'Sound: Off';
    if (soundEnabled) {
      playChime(659.25, 0.25);
    }
  });

  popConfettiBtn.addEventListener('click', () => {
    popConfettiBurst(65);
  });

  launchFireworkBtn.addEventListener('click', () => {
    launchFireworkSalvo(4);
  });

  previewMidnightBtn.addEventListener('click', () => {
    showCardDirectly();
    isPreviewMidnight = !isPreviewMidnight;
    previewMidnightBtn.classList.toggle('active', isPreviewMidnight);
    previewMidnightBtn.textContent = isPreviewMidnight ? 'Exit Preview' : 'Preview Midnight';
    celebrationTriggered = false;
    updateCountdown();
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, input, textarea, .greeting-card, .envelope-card, .builder-panel')) return;
    launchFireworkAt(e.clientX, e.clientY);
  });

  window.addEventListener('resize', resizeCanvas);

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
