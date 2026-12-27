(() => {
  const TARGET_DATE = new Date('2027-01-01T00:00:00').getTime();
  const GITHUB_PAGES_FALLBACK = 'https://vidhayakd8-max.github.io/happy_new_year_2027/';

  const DEFAULT_GREETING = {
    to: 'Everyone Everywhere',
    from: 'Warm wishes for the year ahead',
    msg: 'May 2027 bring you bold beginnings, quiet mornings, cherished company, and moments worth remembering.',
    theme: 'sapphire'
  };

  const THEME_PALETTES = {
    sapphire: ['#f6c453', '#ffe28a', '#38bdf8', '#ffffff', '#fbbf24'],
    aurora: ['#34d399', '#99f6e4', '#38bdf8', '#ffffff', '#fde047'],
    ember: ['#fb923c', '#fed7aa', '#f43f5e', '#ffffff', '#fbbf24'],
    rose: ['#f472b6', '#fbcfe8', '#fbbf24', '#ffffff', '#fb7185']
  };

  const THEME_CANVAS_BG = {
    sapphire: 'rgba(6, 16, 34, 0.24)',
    aurora: 'rgba(4, 19, 21, 0.24)',
    ember: 'rgba(24, 9, 7, 0.24)',
    rose: 'rgba(23, 8, 17, 0.24)'
  };

  // DOM elements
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

  let currentTheme = 'sapphire';
  let isPreviewMidnight = false;
  let celebrationTriggered = false;
  let soundEnabled = false;
  let audioCtx = null;
  let toastTimer = null;
  let lastSecond = '';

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

  function playChime(freq = 587.33, duration = 0.28) {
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
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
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
    const theme = (searchParams.get('theme') || hashParams.get('theme') || 'sapphire').trim();
    return {
      to: (searchParams.get('to') || hashParams.get('to') || '').trim(),
      from: (searchParams.get('from') || hashParams.get('from') || '').trim(),
      msg: (searchParams.get('msg') || hashParams.get('msg') || '').trim(),
      theme: THEME_PALETTES[theme] ? theme : 'sapphire'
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
    if (data.theme && data.theme !== 'sapphire') params.set('theme', data.theme);
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }

  function applyTheme(themeName) {
    currentTheme = THEME_PALETTES[themeName] ? themeName : 'sapphire';
    document.body.setAttribute('data-theme', currentTheme);
    themeChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.theme === currentTheme);
    });
  }

  function renderGreeting(data) {
    const toText = data.to || DEFAULT_GREETING.to;
    const msgText = data.msg || DEFAULT_GREETING.msg;
    const fromText = data.from ? `— ${data.from}` : `— ${DEFAULT_GREETING.from}`;

    recipientLine.textContent = `To ${toText},`;
    greetingMessage.textContent = msgText;
    senderLine.textContent = fromText;
    applyTheme(data.theme || currentTheme);

    const url = buildShareUrl(data);
    shareUrlInput.value = url;

    const shareText = `Happy New Year 2027${data.to ? `, ${data.to}` : ''}! ${msgText} Live countdown: ${url}`;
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
        // Ignore history errors in sandboxed contexts
      }
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Shareable link copied to clipboard!');
    } catch {
      shareUrlInput.select();
      document.execCommand('copy');
      showToast('Shareable link copied!');
    }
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
        ? 'Midnight Preview Mode'
        : 'Happy New Year 2027!';
      celebrationBanner.classList.remove('hidden');

      if (!celebrationTriggered) {
        celebrationTriggered = true;
        launchFireworkSalvo(7);
        popConfettiBurst(85);
        playChime(783.99, 0.45);
      }
      return;
    }

    celebrationBanner.classList.add('hidden');
    countdownStatusText.textContent = 'Counting down to January 1, 2027';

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

  // Celestial Starfield + Bokeh + Confetti + Fireworks Canvas Engine
  const canvas = document.getElementById('fireworks-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let rockets = [];
  let confettiPieces = [];
  let stars = [];
  let bokehOrbs = [];

  function initAmbient() {
    const starCount = Math.min(95, Math.floor((window.innerWidth * window.innerHeight) / 15000));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.82,
      r: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.025
    }));

    const orbCount = 18;
    bokehOrbs = Array.from({ length: orbCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 14 + Math.random() * 34,
      vy: -(0.12 + Math.random() * 0.25),
      vx: (Math.random() - 0.5) * 0.18,
      alpha: 0.03 + Math.random() * 0.05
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
      this.decay = isSparkle ? 0.03 + Math.random() * 0.02 : 0.011 + Math.random() * 0.013;
      this.gravity = isSparkle ? 0.02 : 0.045;
      this.size = isSparkle ? 1.2 + Math.random() * 1.2 : 1.7 + Math.random() * 2.1;
    }

    update() {
      this.vx *= 0.984;
      this.vy *= 0.984;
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
      const palette = THEME_PALETTES[currentTheme] || THEME_PALETTES.sapphire;
      this.x = x;
      this.y = y;
      this.w = 6 + Math.random() * 5;
      this.h = 4 + Math.random() * 4;
      this.color = palette[Math.floor(Math.random() * palette.length)];
      this.vx = (Math.random() - 0.5) * 11;
      this.vy = -4 - Math.random() * 8;
      this.gravity = 0.16;
      this.rot = Math.random() * Math.PI * 2;
      this.vRot = (Math.random() - 0.5) * 0.25;
      this.alpha = 1;
    }

    update() {
      this.vx *= 0.985;
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.rot += this.vRot;
      if (this.y > canvas.height * 0.78) {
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
      const palette = THEME_PALETTES[currentTheme] || THEME_PALETTES.sapphire;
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
      if (Math.random() > 0.45) {
        particles.push(new Particle(this.x, this.y, this.color, 0.5, Math.PI / 2, true));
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
      ctx.arc(this.x, this.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function explode(x, y, baseColor) {
    const count = 56 + Math.floor(Math.random() * 28);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const speed = 1.6 + Math.random() * 5.4;
      const color = Math.random() > 0.22 ? baseColor : '#ffffff';
      particles.push(new Particle(x, y, color, speed, angle));
    }
    playChime(440 + Math.random() * 280, 0.22);
  }

  function launchFireworkAt(x, y) {
    rockets.push(new Rocket(x, y));
  }

  function launchFireworkSalvo(count = 4) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const x = canvas.width * (0.16 + Math.random() * 0.68);
        const y = canvas.height * (0.14 + Math.random() * 0.36);
        launchFireworkAt(x, y);
      }, i * 240);
    }
  }

  function popConfettiBurst(count = 65) {
    const cx = canvas.width * 0.5;
    const cy = canvas.height * 0.42;
    for (let i = 0; i < count; i++) {
      confettiPieces.push(new ConfettiPiece(cx + (Math.random() - 0.5) * 140, cy));
    }
    playChime(659.25, 0.25);
  }

  function animateFireworks() {
    ctx.fillStyle = THEME_CANVAS_BG[currentTheme] || THEME_CANVAS_BG.sapphire;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const palette = THEME_PALETTES[currentTheme] || THEME_PALETTES.sapphire;

    // Floating bokeh orbs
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
      ctx.fillStyle = palette[i % 3];
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Twinkling stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      const alpha = 0.2 + ((Math.sin(s.phase) + 1) * 0.24);
      ctx.fillStyle = `rgba(255, 250, 240, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      rockets[i].update();
      rockets[i].draw();
      if (rockets[i].exploded) {
        rockets.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update();
      particles[i].draw();
      if (particles[i].alpha <= 0) {
        particles.splice(i, 1);
      }
    }

    for (let i = confettiPieces.length - 1; i >= 0; i--) {
      confettiPieces[i].update();
      confettiPieces[i].draw();
      if (confettiPieces[i].alpha <= 0 || confettiPieces[i].y > canvas.height + 30) {
        confettiPieces.splice(i, 1);
      }
    }

    requestAnimationFrame(animateFireworks);
  }

  // Event listeners
  toggleBuilderBtn.addEventListener('click', () => {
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
      launchFireworkSalvo(2);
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
          title: 'Happy New Year 2027!',
          text: data.msg || DEFAULT_GREETING.msg,
          url
        });
      } catch {
        // User cancelled native share
      }
    } else {
      copyText(url);
    }
  });

  resetFormBtn.addEventListener('click', () => {
    inputTo.value = '';
    inputFrom.value = '';
    inputMsg.value = '';
    applyTheme('sapphire');
    syncFromInputs();
    showToast('Greeting reset to default');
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
    popConfettiBurst(70);
  });

  launchFireworkBtn.addEventListener('click', () => {
    launchFireworkSalvo(4);
  });

  previewMidnightBtn.addEventListener('click', () => {
    isPreviewMidnight = !isPreviewMidnight;
    previewMidnightBtn.classList.toggle('active', isPreviewMidnight);
    previewMidnightBtn.textContent = isPreviewMidnight ? 'Exit Preview' : 'Preview Midnight';
    celebrationTriggered = false;
    updateCountdown();
  });

  let lastSparkTime = 0;
  document.addEventListener('mousemove', (e) => {
    const now = performance.now();
    if (now - lastSparkTime < 45) return;
    lastSparkTime = now;
    if (e.target.closest('.hero-card, .builder-panel')) return;
    const palette = THEME_PALETTES[currentTheme] || THEME_PALETTES.sapphire;
    particles.push(new Particle(e.clientX, e.clientY, palette[0], 0.4 + Math.random() * 0.8, Math.random() * Math.PI * 2, true));
  });

  document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, input, textarea, .hero-card, .builder-panel')) return;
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
  animateFireworks();
  setTimeout(() => launchFireworkSalvo(3), 400);
})();
