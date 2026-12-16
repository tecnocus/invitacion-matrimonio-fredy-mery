// Local MP3 Audio Controller (img/musica.mp3), Heart Fireworks, Video Fullscreen & Audio Ducking, Gallery Lightbox & Theme Switch
document.addEventListener('DOMContentLoaded', () => {

  // 1. Theme Toggle (Light / Dark)
  const themeBtn = document.getElementById('themeToggleBtn');
  const themeIcon = themeBtn.querySelector('.theme-icon');
  const themeLabel = themeBtn.querySelector('.theme-label');
  const htmlRoot = document.documentElement;

  themeBtn.addEventListener('click', () => {
    const currentTheme = htmlRoot.getAttribute('data-theme');
    if (currentTheme === 'light') {
      htmlRoot.setAttribute('data-theme', 'dark');
      themeIcon.className = 'fas fa-sun theme-icon';
      if (themeLabel) themeLabel.innerText = 'Modo Claro';
    } else {
      htmlRoot.setAttribute('data-theme', 'light');
      themeIcon.className = 'fas fa-moon theme-icon';
      if (themeLabel) themeLabel.innerText = 'Modo Dark';
    }
  });

  // 2. Local MP3 Audio Controller (Autoplay inmediato desde la portada + desbloqueo universal)
  const musicBtn = document.getElementById('musicToggleBtn');
  const soundIcon = musicBtn.querySelector('.sound-icon');
  const audio = document.getElementById('weddingAudio');
  let isPlaying = false;
  let userPausedManually = false;
  let pausedByVideo = false;

  function updateMusicUI(playing) {
    isPlaying = playing;
    if (playing) {
      soundIcon.className = 'fas fa-music sound-icon';
      musicBtn.classList.add('active-pulse');
    } else {
      soundIcon.className = 'fas fa-volume-xmark sound-icon';
      musicBtn.classList.remove('active-pulse');
    }
  }

  function playMusic(startAtTwo = false) {
    if (!audio) return;
    audio.muted = false;
    audio.volume = 1.0;

    if (startAtTwo && audio.currentTime < 2) {
      try {
        audio.currentTime = 2;
      } catch (e) {}
    }

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          pausedByVideo = false;
          updateMusicUI(true);
          removeUnlockListeners();
        })
        .catch(() => {
          updateMusicUI(false);
        });
    }
  }

  function pauseMusic(isManual = true) {
    if (!audio) return;
    if (isManual) {
      userPausedManually = true;
      pausedByVideo = false;
    }
    audio.pause();
    updateMusicUI(false);
  }

  function pauseBackgroundForVideo() {
    if (!audio) return;
    if (!audio.paused || isPlaying) {
      pausedByVideo = true;
      audio.pause();
      updateMusicUI(false);
    }
  }

  function resumeBackgroundAfterVideo() {
    if (!audio) return;
    if (pausedByVideo && !userPausedManually) {
      pausedByVideo = false;
      playMusic(false);
    }
  }

  // Reintentos automáticos al cargar la portada
  playMusic(false);
  if (audio) {
    audio.addEventListener('canplaythrough', () => {
      if (!isPlaying && !userPausedManually && !pausedByVideo) playMusic(false);
    }, { once: true });
  }
  window.addEventListener('load', () => {
    if (!isPlaying && !userPausedManually && !pausedByVideo) playMusic(false);
  });

  // Desbloquear audio inmediatamente en cualquier gesto del usuario sobre la portada
  const unlockEvents = ['pointerdown', 'touchstart', 'mousedown', 'click', 'keydown'];
  function unlockOnGesture() {
    if (!isPlaying && !userPausedManually && !pausedByVideo) {
      playMusic(false);
    }
  }
  function removeUnlockListeners() {
    unlockEvents.forEach((evt) => document.removeEventListener(evt, unlockOnGesture));
  }
  unlockEvents.forEach((evt) => document.addEventListener(evt, unlockOnGesture, { passive: true }));

  musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isPlaying) {
      pauseMusic(true);
    } else {
      userPausedManually = false;
      pausedByVideo = false;
      playMusic(false);
    }
  });

  // 3. Open Invitation Cover
  const openBtn = document.getElementById('openInvitationBtn');
  const coverOverlay = document.getElementById('coverOverlay');
  const mainFlow = document.getElementById('mainFlow');

  const floralVinesContainer = document.getElementById('floralVinesContainer');

  openBtn.addEventListener('click', () => {
    coverOverlay.classList.add('opened');
    userPausedManually = false;
    if (!isPlaying && !pausedByVideo) {
      playMusic(true);
    }

    // Lanzar ráfaga festiva de fuegos artificiales de corazones al abrir
    launchHeartFirework(window.innerWidth * 0.25, window.innerHeight * 0.28);
    setTimeout(() => launchHeartFirework(window.innerWidth * 0.75, window.innerHeight * 0.25), 280);
    setTimeout(() => launchHeartFirework(window.innerWidth * 0.5, window.innerHeight * 0.22), 560);

    setTimeout(() => {
      mainFlow.classList.add('visible');
      if (floralVinesContainer) floralVinesContainer.classList.add('active');
    }, 600);
  });

  // 4. Gallery Extension Auto-Fallback (.jpg -> .jpeg -> .png -> .webp) & Lightbox
  const galleryCards = Array.from(document.querySelectorAll('.collage-card'));
  const extensions = ['jpg', 'jpeg', 'png', 'webp'];

  galleryCards.forEach((card) => {
    const img = card.querySelector('img');
    const base = img.getAttribute('data-base');
    let extIdx = 0;

    img.addEventListener('error', () => {
      extIdx += 1;
      if (extIdx < extensions.length) {
        img.src = `${base}.${extensions[extIdx]}`;
      }
    });
  });

  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let currentGalleryIndex = 0;

  function openLightbox(index) {
    if (!galleryCards.length) return;
    currentGalleryIndex = (index + galleryCards.length) % galleryCards.length;
    const card = galleryCards[currentGalleryIndex];
    const img = card.querySelector('img');
    const caption = card.getAttribute('data-caption') || '';

    lightboxImg.src = img.currentSrc || img.src;
    lightboxCaption.innerText = caption;
    lightboxCounter.innerText = `${currentGalleryIndex + 1} / ${galleryCards.length}`;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  galleryCards.forEach((card, idx) => {
    card.addEventListener('click', () => openLightbox(idx));
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    openLightbox(currentGalleryIndex - 1);
  });
  if (lightboxNext) lightboxNext.addEventListener('click', (e) => {
    e.stopPropagation();
    openLightbox(currentGalleryIndex + 1);
  });
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(currentGalleryIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(currentGalleryIndex + 1);
  });

  // 5. Falling Hearts + Fuegos Artificiales de Corazones desde abajo
  const canvas = document.getElementById('heartsCanvas');
  const ctx = canvas.getContext('2d');
  let hearts = [];
  let rockets = [];
  let heartSparks = [];

  const fireworkColors = [
    '#ff4d6d',
    '#ff758f',
    '#e8c679',
    '#ffd166',
    '#ffccd5',
    '#c9184a',
    '#ffffff'
  ];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function drawHeartShape(context, x, y, size, color, alpha, rotation = 0) {
    context.save();
    context.translate(x, y);
    context.rotate(rotation);
    context.globalAlpha = Math.max(0, Math.min(1, alpha));
    context.fillStyle = color;
    context.beginPath();
    const topHeight = size * 0.3;
    context.moveTo(0, -size / 2 + topHeight);
    context.bezierCurveTo(0, -size / 2, -size / 2, -size / 2, -size / 2, -size / 2 + topHeight);
    context.bezierCurveTo(-size / 2, (topHeight) / 2, 0, size / 2, 0, size / 2);
    context.bezierCurveTo(0, (topHeight) / 2, size / 2, -size / 2 + topHeight, size / 2, -size / 2 + topHeight);
    context.bezierCurveTo(size / 2, -size / 2, 0, -size / 2, 0, -size / 2 + topHeight);
    context.closePath();
    context.fill();
    context.restore();
  }

  class SoftHeart {
    constructor() {
      this.reset();
      this.y = Math.random() * canvas.height;
    }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = -20;
      this.size = Math.random() * (window.innerWidth < 480 ? 6 : 9) + 5;
      this.speedY = Math.random() * 1.1 + 0.4;
      this.speedX = Math.sin(Math.random() * Math.PI) * 0.35;
      this.opacity = Math.random() * 0.28 + 0.08;
    }
    update() {
      this.y += this.speedY;
      this.x += this.speedX;
      if (this.y > canvas.height + 20) this.reset();
    }
    draw() {
      drawHeartShape(ctx, this.x, this.y, this.size, '#a81c39', this.opacity);
    }
  }

  class HeartRocket {
    constructor(targetX = null, targetY = null) {
      this.x = targetX !== null ? targetX + (Math.random() * 80 - 40) : Math.random() * (canvas.width * 0.8) + canvas.width * 0.1;
      this.y = canvas.height + 10;
      this.targetY = targetY !== null ? targetY : Math.random() * (canvas.height * 0.36) + canvas.height * 0.12;
      this.vx = targetX !== null ? (targetX - this.x) * 0.02 : (Math.random() - 0.5) * 1.8;
      this.vy = -(Math.random() * 4.5 + 8.5);
      this.color = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
      this.trail = [];
      this.exploded = false;
    }
    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 10) this.trail.shift();

      this.x += this.vx;
      this.y += this.vy;
      this.vy *= 0.985;

      if (this.y <= this.targetY || this.vy >= -1.8) {
        this.exploded = true;
        createHeartExplosion(this.x, this.y, this.color);
      }
    }
    draw() {
      for (let i = 0; i < this.trail.length; i++) {
        const pt = this.trail[i];
        const ratio = (i + 1) / this.trail.length;
        ctx.save();
        ctx.globalAlpha = ratio * 0.7;
        ctx.fillStyle = '#ffd984';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, ratio * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawHeartShape(ctx, this.x, this.y, 11, this.color, 0.95);
    }
  }

  class HeartBurstParticle {
    constructor(x, y, vx, vy, color, size) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      this.size = size;
      this.alpha = 1;
      this.decay = Math.random() * 0.014 + 0.011;
      this.gravity = 0.065;
      this.drag = 0.965;
      this.rotation = (Math.random() - 0.5) * 0.6;
      this.rotSpeed = (Math.random() - 0.5) * 0.04;
    }
    update() {
      this.vx *= this.drag;
      this.vy = this.vy * this.drag + this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.rotSpeed;
      this.alpha -= this.decay;
    }
    draw() {
      if (this.alpha <= 0) return;
      drawHeartShape(ctx, this.x, this.y, this.size, this.color, this.alpha, this.rotation);
    }
  }

  function createHeartExplosion(cx, cy, baseColor) {
    const isMobile = window.innerWidth < 480;
    const ringCount = isMobile ? 26 : 38;
    const scale = isMobile ? 0.24 : 0.34;
    const secondaryColor = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];

    for (let i = 0; i < ringCount; i++) {
      const t = (Math.PI * 2 * i) / ringCount;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const speedJitter = 0.88 + Math.random() * 0.24;
      const vx = hx * scale * speedJitter;
      const vy = hy * scale * speedJitter;
      const color = i % 3 === 0 ? secondaryColor : baseColor;
      const size = (isMobile ? 8 : 11) + Math.random() * 4;
      heartSparks.push(new HeartBurstParticle(cx, cy, vx, vy, color, size));
    }

    const innerCount = isMobile ? 10 : 16;
    for (let j = 0; j < innerCount; j++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * (isMobile ? 2.4 : 3.4) + 0.8;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const sparkColor = j % 2 === 0 ? '#ffd984' : '#ffffff';
      heartSparks.push(new HeartBurstParticle(cx, cy, vx, vy, sparkColor, isMobile ? 6.5 : 8.5));
    }
  }

  function launchHeartFirework(targetX = null, targetY = null) {
    rockets.push(new HeartRocket(targetX, targetY));
  }

  const heartCount = window.innerWidth < 480 ? 18 : 32;
  for (let i = 0; i < heartCount; i++) {
    hearts.push(new SoftHeart());
  }

  setTimeout(() => launchHeartFirework(window.innerWidth * 0.3, window.innerHeight * 0.25), 500);
  setTimeout(() => launchHeartFirework(window.innerWidth * 0.72, window.innerHeight * 0.22), 1100);

  setInterval(() => {
    if (document.hidden) return;
    launchHeartFirework();
    if (Math.random() > 0.55) {
      setTimeout(() => launchHeartFirework(), 320);
    }
  }, 2400);

  function renderHearts() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    hearts.forEach((h) => {
      h.update();
      h.draw();
    });

    for (let i = rockets.length - 1; i >= 0; i--) {
      rockets[i].update();
      rockets[i].draw();
      if (rockets[i].exploded) {
        rockets.splice(i, 1);
      }
    }

    for (let j = heartSparks.length - 1; j >= 0; j--) {
      heartSparks[j].update();
      heartSparks[j].draw();
      if (heartSparks[j].alpha <= 0) {
        heartSparks.splice(j, 1);
      }
    }

    requestAnimationFrame(renderHearts);
  }
  renderHearts();

  // 6. GENERADOR BOTÁNICO PROCEDURAL EN JAVASCRIPT (ROSAS 3D EN ESPIRAL + ENREDADERAS AL SCROLLEAR)
  const trackLeft = document.getElementById('vineTrackLeft');
  const trackRight = document.getElementById('vineTrackRight');

  function drawBotanicalLeaf(ctx, angle, length, width) {
    ctx.save();
    ctx.rotate(angle);

    const grad = ctx.createLinearGradient(0, 0, 0, -length);
    grad.addColorStop(0, '#234528');
    grad.addColorStop(0.55, '#3b6b41');
    grad.addColorStop(1, '#5a8f5e');

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-width * 0.68, -length * 0.28, -width * 0.56, -length * 0.74, 0, -length);
    ctx.bezierCurveTo(width * 0.56, -length * 0.74, width * 0.68, -length * 0.28, 0, 0);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill();

    // Nervadura central y nervaduras laterales
    ctx.strokeStyle = 'rgba(143, 191, 138, 0.65)';
    ctx.lineWidth = Math.max(0.8, length * 0.022);
    ctx.beginPath();
    ctx.moveTo(0, -length * 0.08);
    ctx.lineTo(0, -length * 0.90);
    ctx.stroke();

    ctx.lineWidth = Math.max(0.5, length * 0.013);
    for (let v = 0.28; v <= 0.72; v += 0.22) {
      const yBase = -length * v;
      const span = width * 0.28 * (1 - v * 0.45);
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      ctx.lineTo(-span, yBase - length * 0.10);
      ctx.moveTo(0, yBase - length * 0.03);
      ctx.lineTo(span, yBase - length * 0.13);
      ctx.stroke();
    }

    ctx.restore();
  }

  function createPerfectRoseCanvas(logicalSize, seed = 0) {
    const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 2));
    const px = Math.round(logicalSize * dpr);
    const canvas = document.createElement('canvas');
    canvas.width = px;
    canvas.height = px;

    const ctx = canvas.getContext('2d');
    const cx = px * 0.5;
    const cy = px * 0.5;
    const R = px * 0.44;

    ctx.translate(cx, cy);

    // 1. Hojas botánicas posteriores con nervaduras
    const leafAngles = [2.12 + seed * 0.25, 2.72 + seed * 0.25, -2.35 + seed * 0.25];
    const leafScales = [1.04, 0.88, 0.92];
    leafAngles.forEach((la, idx) => {
      drawBotanicalLeaf(ctx, la, R * leafScales[idx], R * 0.54 * leafScales[idx]);
    });

    // 2. Cinco sépalos puntiagudos del cáliz asomando entre pétalos
    for (let i = 0; i < 5; i++) {
      const sa = i * ((Math.PI * 2) / 5) + 0.42 + seed * 0.15;
      ctx.save();
      ctx.rotate(sa);
      const sGrad = ctx.createLinearGradient(0, -R * 0.15, 0, -R * 1.04);
      sGrad.addColorStop(0, '#274a2c');
      sGrad.addColorStop(0.6, '#487a4d');
      sGrad.addColorStop(1, '#75a874');

      ctx.beginPath();
      ctx.moveTo(-R * 0.08, -R * 0.15);
      ctx.bezierCurveTo(-R * 0.14, -R * 0.52, -R * 0.04, -R * 0.82, R * 0.03, -R * 1.04);
      ctx.bezierCurveTo(R * 0.05, -R * 0.80, R * 0.13, -R * 0.50, R * 0.08, -R * 0.15);
      ctx.closePath();
      ctx.fillStyle = sGrad;
      ctx.fill();
      ctx.restore();
    }

    // 3. Pétalos exteriores y medios aterciopelados (3 coronas orgánicas con sombra proyectada)
    const outerLayers = [
      { count: 5, L: 0.90, W: 0.96, wave: 0.032, off: 0.0 + seed, cBase: '#450413', cMid: '#c41d3f', cTop: '#e83a5c', cRim: 'rgba(255, 185, 202, 0.72)' },
      { count: 6, L: 0.76, W: 0.82, wave: 0.035, off: 0.54 + seed, cBase: '#3b0310', cMid: '#b51738', cTop: '#de3153', cRim: 'rgba(255, 198, 212, 0.78)' },
      { count: 6, L: 0.61, W: 0.67, wave: 0.030, off: 1.08 + seed, cBase: '#30020c', cMid: '#a11230', cTop: '#d1284b', cRim: 'rgba(255, 210, 222, 0.82)' }
    ];

    outerLayers.forEach((layer) => {
      const L = R * layer.L;
      const W = R * layer.W;
      for (let i = 0; i < layer.count; i++) {
        const ang = layer.off + i * ((Math.PI * 2) / layer.count) + 0.09 * Math.sin(i * 1.9 + seed);
        const skew = Math.sin(i * 2.3 + layer.off);

        ctx.save();
        ctx.rotate(ang);

        // Sombra suave proyectada sobre los pétalos inferiores
        ctx.shadowColor = 'rgba(22, 1, 7, 0.55)';
        ctx.shadowBlur = R * 0.09;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = R * 0.025;

        const pGrad = ctx.createLinearGradient(0, -L * 0.05, 0, -L * 1.03);
        pGrad.addColorStop(0.0, layer.cBase);
        pGrad.addColorStop(0.38, layer.cMid);
        pGrad.addColorStop(0.84, layer.cTop);
        pGrad.addColorStop(1.0, '#ff8ca6');

        ctx.beginPath();
        ctx.moveTo(0, -L * 0.05);
        ctx.bezierCurveTo(-W * 0.48, -L * 0.22, -W * 0.66, -L * 0.72, -W * 0.30, -L * 0.95);
        ctx.bezierCurveTo(
          -W * 0.12,
          -L * (1.02 + layer.wave),
          W * 0.12 + skew * W * 0.08,
          -L * (0.98 - layer.wave * 0.6),
          W * 0.32,
          -L * 0.94
        );
        ctx.bezierCurveTo(W * 0.66, -L * 0.72, W * 0.48, -L * 0.22, 0, -L * 0.05);
        ctx.closePath();

        ctx.fillStyle = pGrad;
        ctx.fill();

        // Brillo sedoso en el borde superior curvado del pétalo
        ctx.shadowColor = 'transparent';
        ctx.beginPath();
        ctx.moveTo(-W * 0.30, -L * 0.95);
        ctx.bezierCurveTo(
          -W * 0.12,
          -L * (1.02 + layer.wave),
          W * 0.12 + skew * W * 0.08,
          -L * (0.98 - layer.wave * 0.6),
          W * 0.32,
          -L * 0.94
        );
        ctx.strokeStyle = layer.cRim;
        ctx.lineWidth = Math.max(1.0, R * 0.018);
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.restore();
      }
    });

    // 4. Núcleo central en espiral de Fibonacci (16 pétalos crecientes enrollados)
    // Base profunda en el corazón para evitar cualquier hueco
    const coreBaseGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.22);
    coreBaseGrad.addColorStop(0, '#240108');
    coreBaseGrad.addColorStop(1, '#6e091f');
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.20, 0, Math.PI * 2);
    ctx.fillStyle = coreBaseGrad;
    ctx.fill();

    const goldenAngle = 2.39996323; // ~137.508° filotaxis real de la rosa
    const numInner = 16;

    for (let k = 0; k < numInner; k++) {
      const prog = k / (numInner - 1); // 0 = copa media -> 1 = espiral cerrada del centro
      const rOuter = R * 0.50 * (1 - prog * 0.85);
      const thickness = R * 0.24 * (1 - prog * 0.76);
      const spanRad = 2.42 + prog * 0.48;
      const ang = k * goldenAngle + seed;
      const steps = 24;

      const outerPts = [];
      const innerPts = [];

      for (let s = 0; s <= steps; s++) {
        const u = -1 + (2 * s) / steps; // -1 a 1
        const t = u * (spanRad * 0.5);
        const taper = Math.pow(Math.cos(u * Math.PI * 0.5), 0.75);
        const ro = rOuter * (0.72 + 0.28 * taper);
        const ri = Math.max(R * 0.008, ro - thickness * taper);

        outerPts.push([Math.sin(t) * ro, -Math.cos(t) * ro]);
        innerPts.push([Math.sin(t) * ri, -Math.cos(t) * ri]);
      }

      ctx.save();
      ctx.rotate(ang);

      ctx.shadowColor = 'rgba(18, 1, 6, 0.62)';
      ctx.shadowBlur = R * (0.075 * (1 - prog * 0.45));
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = R * 0.015;

      const cGrad = ctx.createRadialGradient(0, 0, Math.max(1, rOuter - thickness), 0, 0, rOuter * 1.04);
      cGrad.addColorStop(0.0, '#260109');
      cGrad.addColorStop(0.45, prog > 0.6 ? '#9e112e' : '#850d26');
      cGrad.addColorStop(0.85, prog > 0.6 ? '#e03558' : '#c92043');
      cGrad.addColorStop(1.0, '#ffa3b8');

      ctx.beginPath();
      outerPts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      });
      for (let idx = innerPts.length - 1; idx >= 0; idx--) {
        ctx.lineTo(innerPts[idx][0], innerPts[idx][1]);
      }
      ctx.closePath();

      ctx.fillStyle = cGrad;
      ctx.fill();

      // Filo iluminado del pétalo enrollado en espiral
      ctx.shadowColor = 'transparent';
      ctx.beginPath();
      outerPts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt[0], pt[1]);
        else ctx.lineTo(pt[0], pt[1]);
      });
      ctx.strokeStyle = `rgba(255, 206, 219, ${(0.84 - prog * 0.22).toFixed(2)})`;
      ctx.lineWidth = Math.max(0.85, R * 0.016 * (1 - prog * 0.35));
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.restore();
    }

    return canvas;
  }

  function createPerfectRoseBudCanvas(logicalSize, seed = 0) {
    const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 2));
    const px = Math.round(logicalSize * dpr);
    const canvas = document.createElement('canvas');
    canvas.width = px;
    canvas.height = px;

    const ctx = canvas.getContext('2d');
    const cx = px * 0.5;
    const cy = px * 0.56;
    const R = px * 0.42;

    ctx.translate(cx, cy);
    ctx.rotate(seed % 2 === 0 ? -0.18 : 0.18);

    // Tallito curvo inferior
    ctx.strokeStyle = '#3a663f';
    ctx.lineWidth = R * 0.09;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, R * 0.18);
    ctx.quadraticCurveTo(R * 0.06, R * 0.52, -R * 0.04, R * 0.82);
    ctx.stroke();

    // Dos hojitas laterales en la base del capullo
    drawBotanicalLeaf(ctx, -1.05, R * 0.72, R * 0.36);
    drawBotanicalLeaf(ctx, 1.05, R * 0.72, R * 0.36);

    // Cuerpo del capullo de rosa (pétalos enrollados en punta)
    const budGrad = ctx.createLinearGradient(-R * 0.25, R * 0.15, R * 0.25, -R * 0.92);
    budGrad.addColorStop(0.0, '#470413');
    budGrad.addColorStop(0.45, '#b81738');
    budGrad.addColorStop(0.85, '#e83c5e');
    budGrad.addColorStop(1.0, '#ff9eb5');

    ctx.beginPath();
    ctx.moveTo(0, R * 0.16);
    ctx.bezierCurveTo(-R * 0.46, R * 0.02, -R * 0.42, -R * 0.58, 0, -R * 0.92);
    ctx.bezierCurveTo(R * 0.42, -R * 0.58, R * 0.46, R * 0.02, 0, R * 0.16);
    ctx.closePath();
    ctx.fillStyle = budGrad;
    ctx.fill();

    // Pétalo interior envolvente con filo iluminado
    ctx.beginPath();
    ctx.moveTo(-R * 0.06, R * 0.10);
    ctx.bezierCurveTo(-R * 0.24, -R * 0.28, -R * 0.16, -R * 0.68, R * 0.05, -R * 0.86);
    ctx.bezierCurveTo(R * 0.26, -R * 0.55, R * 0.22, -R * 0.15, -R * 0.06, R * 0.10);
    ctx.fillStyle = 'rgba(255, 168, 188, 0.28)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 208, 220, 0.78)';
    ctx.lineWidth = Math.max(0.9, R * 0.022);
    ctx.stroke();

    // Sépalos verdes abrazando el capullo
    [
      [-0.36, -0.58, -0.18],
      [0.36, -0.58, 0.18],
      [0.0, -0.44, 0.02]
    ].forEach(([tipX, tipY, ctrlX]) => {
      ctx.beginPath();
      ctx.moveTo(0, R * 0.18);
      ctx.quadraticCurveTo(R * ctrlX, -R * 0.15, R * tipX, R * tipY);
      ctx.quadraticCurveTo(R * (ctrlX * 0.4), -R * 0.05, 0, R * 0.18);
      ctx.fillStyle = '#3f6e44';
      ctx.fill();
    });

    return canvas;
  }

  function createPerfectLeafSprigCanvas(logicalSize, seed = 0) {
    const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 2));
    const px = Math.round(logicalSize * dpr);
    const canvas = document.createElement('canvas');
    canvas.width = px;
    canvas.height = px;

    const ctx = canvas.getContext('2d');
    ctx.translate(px * 0.5, px * 0.55);
    ctx.rotate(seed % 2 === 0 ? -0.15 : 0.15);

    const R = px * 0.44;
    drawBotanicalLeaf(ctx, -0.78, R * 0.92, R * 0.48);
    drawBotanicalLeaf(ctx, 0.78, R * 0.92, R * 0.48);
    drawBotanicalLeaf(ctx, 0.0, R * 1.02, R * 0.46);

    return canvas;
  }

  function buildVineSide(trackEl, isRightSide) {
    if (!trackEl) return null;
    const prefix = isRightSide ? 'R' : 'L';
    const phase = isRightSide ? 1.15 : 0.0;

    function curveX(t) {
      return 36 + 18 * Math.sin(t * Math.PI * 3.1 + phase);
    }

    const steps = 40;
    let dMain = '';
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = (t * 1020 - 10).toFixed(1);
      const rawX = curveX(t);
      const svgX = (isRightSide ? 100 - rawX : rawX).toFixed(2);
      dMain += i === 0 ? `M ${svgX} ${y}` : ` L ${svgX} ${y}`;
    }

    const tendrilTs = [0.16, 0.34, 0.52, 0.70, 0.86];
    let tendrilsMarkup = '';
    tendrilTs.forEach((t, idx) => {
      const y0 = t * 1000;
      const rawX0 = curveX(t);
      const x0 = isRightSide ? 100 - rawX0 : rawX0;
      const dir = (idx % 2 === 0 ? 1 : -1) * (isRightSide ? -1 : 1);
      const cx1 = x0 + dir * 24;
      const cy1 = y0 + 18;
      const cx2 = x0 + dir * 34;
      const cy2 = y0 + 44;
      const xEnd = x0 + dir * 18;
      const yEnd = y0 + 54;
      tendrilsMarkup += `
        <path
          class="vine-tendril-path"
          data-trigger="${Math.max(0.02, t - 0.03).toFixed(2)}"
          pathLength="100"
          stroke-dasharray="100"
          stroke-dashoffset="100"
          d="M ${x0.toFixed(1)} ${y0.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${xEnd.toFixed(1)} ${yEnd.toFixed(1)}"
        />
      `;
    });

    const svgHTML = `
      <svg class="vine-svg" viewBox="0 0 100 1000" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="vineStemGrad_${prefix}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#6b9668"/>
            <stop offset="50%" stop-color="#3d6642"/>
            <stop offset="100%" stop-color="#cfa144"/>
          </linearGradient>
        </defs>
        <path class="vine-stem-shadow" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="920" d="${dMain}"/>
        <path class="vine-stem-main" style="stroke: url(#vineStemGrad_${prefix});" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="920" d="${dMain}"/>
        ${tendrilsMarkup}
      </svg>
    `;
    trackEl.innerHTML = svgHTML;

    const milestones = isRightSide
      ? [
          { t: 0.08, type: 'leaf' },
          { t: 0.19, type: 'rose' },
          { t: 0.31, type: 'bud' },
          { t: 0.44, type: 'rose' },
          { t: 0.56, type: 'leaf' },
          { t: 0.68, type: 'rose' },
          { t: 0.80, type: 'bud' },
          { t: 0.91, type: 'rose' }
        ]
      : [
          { t: 0.06, type: 'bud' },
          { t: 0.15, type: 'rose' },
          { t: 0.27, type: 'leaf' },
          { t: 0.38, type: 'rose' },
          { t: 0.50, type: 'bud' },
          { t: 0.62, type: 'rose' },
          { t: 0.75, type: 'leaf' },
          { t: 0.87, type: 'rose' }
        ];

    const nodes = milestones.map((m, idx) => {
      const node = document.createElement('div');
      node.className = `vine-blossom-node type-${m.type}`;
      node.style.top = `${(m.t * 100).toFixed(2)}%`;

      const xFromEdge = curveX(m.t);
      if (isRightSide) {
        node.style.right = `${xFromEdge.toFixed(2)}%`;
        node.style.left = 'auto';
        node.style.transform = 'translate(50%, -50%) scale(0) rotate(24deg)';
      } else {
        node.style.left = `${xFromEdge.toFixed(2)}%`;
      }

      const inner = document.createElement('div');
      inner.className = 'vine-blossom-inner';
      inner.style.setProperty('--sway-delay', `${(idx * 0.45).toFixed(2)}s`);

      const seedVal = idx + (isRightSide ? 3 : 0);
      let artCanvas;
      if (m.type === 'rose') {
        artCanvas = createPerfectRoseCanvas(68, seedVal);
      } else if (m.type === 'bud') {
        artCanvas = createPerfectRoseBudCanvas(44, seedVal);
      } else {
        artCanvas = createPerfectLeafSprigCanvas(38, seedVal);
      }

      inner.appendChild(artCanvas);
      node.appendChild(inner);
      trackEl.appendChild(node);

      return { el: node, t: m.t, isRightSide };
    });

    return {
      stemMain: trackEl.querySelector('.vine-stem-main'),
      stemShadow: trackEl.querySelector('.vine-stem-shadow'),
      tendrils: Array.from(trackEl.querySelectorAll('.vine-tendril-path')),
      nodes
    };
  }

  const leftVine = buildVineSide(trackLeft, false);
  const rightVine = buildVineSide(trackRight, true);

  let currentVineProgress = 0.08;
  let targetVineProgress = 0.08;

  function computeScrollProgress() {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollableHeight <= 10) return 0.12;
    const raw = window.scrollY / scrollableHeight;
    return Math.min(1, Math.max(0.08, 0.08 + raw * 0.92));
  }

  function applyVineGrowth(vineObj, progress) {
    if (!vineObj) return;
    const dashOffset = (1000 * (1 - progress)).toFixed(1);
    if (vineObj.stemMain) vineObj.stemMain.style.strokeDashoffset = dashOffset;
    if (vineObj.stemShadow) vineObj.stemShadow.style.strokeDashoffset = dashOffset;

    vineObj.tendrils.forEach((tendril) => {
      const trig = parseFloat(tendril.getAttribute('data-trigger') || '0.2');
      const localP = Math.min(1, Math.max(0, (progress - trig) / 0.12));
      tendril.style.strokeDashoffset = (100 * (1 - localP)).toFixed(1);
    });

    vineObj.nodes.forEach((n) => {
      const isBloomed = progress >= n.t - 0.025;
      if (isBloomed) {
        n.el.classList.add('bloomed');
        n.el.style.transform = n.isRightSide
          ? 'translate(50%, -50%) scale(1) rotate(0deg)'
          : 'translate(-50%, -50%) scale(1) rotate(0deg)';
      } else {
        n.el.classList.remove('bloomed');
        n.el.style.transform = n.isRightSide
          ? 'translate(50%, -50%) scale(0) rotate(24deg)'
          : 'translate(-50%, -50%) scale(0) rotate(-24deg)';
      }
    });
  }

  function animateVinesLoop() {
    targetVineProgress = computeScrollProgress();
    currentVineProgress += (targetVineProgress - currentVineProgress) * 0.12;

    if (Math.abs(targetVineProgress - currentVineProgress) < 0.0005) {
      currentVineProgress = targetVineProgress;
    }

    applyVineGrowth(leftVine, currentVineProgress);
    applyVineGrowth(rightVine, currentVineProgress);

    requestAnimationFrame(animateVinesLoop);
  }
  animateVinesLoop();

  // 7. WhatsApp RSVP Handler
  const rsvpForm = document.getElementById('rsvpForm');
  const rsvpSuccessMsg = document.getElementById('rsvpSuccessMsg');

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('guestName').value;
      const status = document.getElementById('attendanceStatus').value;
      const passes = document.getElementById('numPasses').value;

      const message = `¡Hola Fredy y Mery! Confirmo mi asistencia a su boda.%0A%0A*Nombre:* ${encodeURIComponent(name)}%0A*Estado:* ${encodeURIComponent(status)}%0A*Pases:* ${encodeURIComponent(passes)}`;
      const phone = "51901740422";

      window.open(`https://wa.me/${phone}?text=${message}`, '_blank');

      rsvpForm.style.display = 'none';
      rsvpSuccessMsg.style.display = 'block';
    });
  }

  // Countdown Timer
  const targetDate = new Date('December 19, 2026 07:30:00').getTime();

  function updateCountdown() {
    const now = new Date().getTime();
    const diff = targetDate - now;

    if (diff < 0) {
      document.getElementById('countdownTimer').innerHTML = "<h3>¡Hoy es el gran día!</h3>";
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById('days').innerText = String(d).padStart(2, '0');
    document.getElementById('hours').innerText = String(h).padStart(2, '0');
    document.getElementById('minutes').innerText = String(m).padStart(2, '0');
    document.getElementById('seconds').innerText = String(s).padStart(2, '0');
  }

  setInterval(updateCountdown, 1000);
  updateCountdown();

  // 8. Reproducción Manual del Video (sin autoplay para ahorrar ancho de banda) + Pantalla Completa y Audio
  const storyVideo = document.getElementById('weddingStoryVideo');
  const videoCenterPlayBtn = document.getElementById('videoCenterPlayBtn');
  const videoPlayToggle = document.getElementById('videoPlayToggle');
  const videoSoundBtn = document.getElementById('videoSoundToggle');
  const videoFullscreenBtn = document.getElementById('videoFullscreenBtn');

  function updateVideoPlayUI() {
    if (!storyVideo) return;
    const isPaused = storyVideo.paused || storyVideo.ended;
    if (videoCenterPlayBtn) {
      if (isPaused) {
        videoCenterPlayBtn.classList.remove('hidden');
      } else {
        videoCenterPlayBtn.classList.add('hidden');
      }
    }
    if (videoPlayToggle) {
      const icon = videoPlayToggle.querySelector('i');
      if (icon) {
        icon.className = isPaused ? 'fas fa-play' : 'fas fa-pause';
      }
    }
  }

  function updateVideoSoundIcon() {
    if (!videoSoundBtn || !storyVideo) return;
    const icon = videoSoundBtn.querySelector('i');
    if (storyVideo.muted || storyVideo.volume === 0) {
      icon.className = 'fas fa-volume-xmark';
    } else {
      icon.className = 'fas fa-volume-high';
    }
  }

  function syncBackgroundMusicWithVideo() {
    if (!storyVideo) return;
    const videoHasAudibleSound = !storyVideo.paused && !storyVideo.ended && !storyVideo.muted && storyVideo.volume > 0;
    if (videoHasAudibleSound) {
      pauseBackgroundForVideo();
    } else {
      resumeBackgroundAfterVideo();
    }
  }

  function toggleManualVideoPlayback() {
    if (!storyVideo) return;
    if (storyVideo.paused || storyVideo.ended) {
      storyVideo.muted = false;
      storyVideo.volume = 1.0;
      updateVideoSoundIcon();
      const p = storyVideo.play();
      if (p !== undefined) {
        p.then(() => {
          updateVideoPlayUI();
          syncBackgroundMusicWithVideo();
        }).catch(() => {
          storyVideo.muted = true;
          updateVideoSoundIcon();
          storyVideo.play().then(() => {
            updateVideoPlayUI();
            syncBackgroundMusicWithVideo();
          }).catch(() => {});
        });
      }
    } else {
      storyVideo.pause();
      updateVideoPlayUI();
      resumeBackgroundAfterVideo();
    }
  }

  if (storyVideo) {
    // Pausar si el usuario sale completamente de la sección mientras estaba reproduciéndose (sin autoiniciar nunca)
    const videoPauseOnLeaveObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && !storyVideo.paused) {
            storyVideo.pause();
            updateVideoPlayUI();
            resumeBackgroundAfterVideo();
          }
        });
      },
      { threshold: 0.1 }
    );
    videoPauseOnLeaveObserver.observe(storyVideo);

    storyVideo.addEventListener('play', () => {
      updateVideoPlayUI();
      syncBackgroundMusicWithVideo();
    });
    storyVideo.addEventListener('volumechange', () => {
      updateVideoSoundIcon();
      syncBackgroundMusicWithVideo();
    });
    storyVideo.addEventListener('pause', () => {
      updateVideoPlayUI();
      resumeBackgroundAfterVideo();
    });
    storyVideo.addEventListener('ended', () => {
      updateVideoPlayUI();
      resumeBackgroundAfterVideo();
    });

    if (videoCenterPlayBtn) {
      videoCenterPlayBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleManualVideoPlayback();
      });
    }

    if (videoPlayToggle) {
      videoPlayToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleManualVideoPlayback();
      });
    }

    storyVideo.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleManualVideoPlayback();
    });

    // Botón activar / silenciar sonido del video
    if (videoSoundBtn) {
      videoSoundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        storyVideo.muted = !storyVideo.muted;
        updateVideoSoundIcon();
        if (!storyVideo.muted && !storyVideo.paused) {
          storyVideo.volume = 1.0;
        }
        syncBackgroundMusicWithVideo();
      });
    }

    // Botón Pantalla Completa
    if (videoFullscreenBtn) {
      videoFullscreenBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isFullscreen =
          document.fullscreenElement === storyVideo ||
          document.webkitFullscreenElement === storyVideo;

        if (isFullscreen) {
          if (document.exitFullscreen) {
            document.exitFullscreen();
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        } else {
          // Al abrir en pantalla completa, iniciar reproducción con sonido y pausar música de fondo
          storyVideo.muted = false;
          storyVideo.volume = 1.0;
          updateVideoSoundIcon();
          storyVideo.play().then(() => {
            updateVideoPlayUI();
            syncBackgroundMusicWithVideo();
          }).catch(() => {});

          if (storyVideo.requestFullscreen) {
            storyVideo.requestFullscreen();
          } else if (storyVideo.webkitRequestFullscreen) {
            storyVideo.webkitRequestFullscreen();
          } else if (storyVideo.webkitEnterFullscreen) {
            storyVideo.webkitEnterFullscreen();
          }
        }
      });
    }

    // Mostrar controles nativos mientras está en pantalla completa (útil en móviles y PC)
    function handleFullscreenChange() {
      const isFs =
        document.fullscreenElement === storyVideo ||
        document.webkitFullscreenElement === storyVideo;
      storyVideo.controls = Boolean(isFs);
      if (videoFullscreenBtn) {
        const icon = videoFullscreenBtn.querySelector('i');
        icon.className = isFs ? 'fas fa-compress' : 'fas fa-expand';
      }
      updateVideoPlayUI();
      syncBackgroundMusicWithVideo();
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    storyVideo.addEventListener('webkitendfullscreen', () => {
      storyVideo.controls = false;
      if (videoFullscreenBtn) {
        videoFullscreenBtn.querySelector('i').className = 'fas fa-expand';
      }
      updateVideoPlayUI();
      syncBackgroundMusicWithVideo();
    });
  }
});
