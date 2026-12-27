(() => {
  const TARGET_DATE = new Date('2027-01-01T00:00:00').getTime();

  const DEFAULT_GREETING = {
    to: 'Everyone Everywhere',
    from: 'Warm wishes for the year ahead',
    msg: 'May 2027 bring you bold beginnings, quiet mornings, cherished company, and moments worth remembering.'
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

  const launchFireworkBtn = document.getElementById('launch-firework-btn');
  const previewMidnightBtn = document.getElementById('preview-midnight-btn');
  const toastEl = document.getElementById('toast');

  let isPreviewMidnight = false;
  let celebrationTriggered = false;
  let toastTimer = null;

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

  const GITHUB_PAGES_FALLBACK = 'https://vidhayakd8-max.github.io/happy_new_year_2027/';

  function parseQueryParams() {
    const searchParams = new URLSearchParams(window.location.search);
    const hashStr = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
    const hashParams = new URLSearchParams(hashStr);
    return {
      to: (searchParams.get('to') || hashParams.get('to') || '').trim(),
      from: (searchParams.get('from') || hashParams.get('from') || '').trim(),
      msg: (searchParams.get('msg') || hashParams.get('msg') || '').trim()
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
    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }

  function renderGreeting(data) {
    const toText = data.to || DEFAULT_GREETING.to;
    const msgText = data.msg || DEFAULT_GREETING.msg;
    const fromText = data.from ? `— ${data.from}` : `— ${DEFAULT_GREETING.from}`;

    recipientLine.textContent = `To ${toText},`;
    greetingMessage.textContent = msgText;
    senderLine.textContent = fromText;

    const url = buildShareUrl(data);
    shareUrlInput.value = url;

    const shareText = `Happy New Year 2027${data.to ? `, ${data.to}` : ''}! ${msgText} Live countdown: ${url}`;
    whatsappShareLink.href = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  }

  function getCurrentFormData() {
    return {
      to: inputTo.value.trim(),
      from: inputFrom.value.trim(),
      msg: inputMsg.value.trim()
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
        launchFireworkSalvo(6);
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
    secondsVal.textContent = pad(seconds);
  }

  // Fireworks Canvas Engine
  const canvas = document.getElementById('fireworks-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let rockets = [];
  const COLORS = ['#e5b869', '#f5d89a', '#ffffff', '#ff9e6d', '#8ab4f8', '#ffd166'];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  class Particle {
    constructor(x, y, color, speed, angle) {
      this.x = x;
      this.y = y;
      this.color = color;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.alpha = 1;
      this.decay = 0.012 + Math.random() * 0.014;
      this.gravity = 0.045;
      this.size = 1.6 + Math.random() * 2;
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

  class Rocket {
    constructor(targetX, targetY) {
      this.x = targetX + (Math.random() - 0.5) * 60;
      this.y = canvas.height + 10;
      this.targetX = targetX;
      this.targetY = targetY;
      this.speed = 9 + Math.random() * 3;
      const angle = Math.atan2(targetY - this.y, targetX - this.x);
      this.vx = Math.cos(angle) * this.speed;
      this.vy = Math.sin(angle) * this.speed;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.exploded = false;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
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
    const count = 48 + Math.floor(Math.random() * 28);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 1.5 + Math.random() * 5.2;
      const color = Math.random() > 0.25 ? baseColor : '#ffffff';
      particles.push(new Particle(x, y, color, speed, angle));
    }
  }

  function launchFireworkAt(x, y) {
    rockets.push(new Rocket(x, y));
  }

  function launchFireworkSalvo(count = 4) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const x = canvas.width * (0.18 + Math.random() * 0.64);
        const y = canvas.height * (0.15 + Math.random() * 0.35);
        launchFireworkAt(x, y);
      }, i * 260);
    }
  }

  function animateFireworks() {
    ctx.fillStyle = 'rgba(9, 12, 18, 0.22)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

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
    syncFromInputs();
    showToast('Greeting reset to default');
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
  setTimeout(() => launchFireworkSalvo(3), 450);
})();
