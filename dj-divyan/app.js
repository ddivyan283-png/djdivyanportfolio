/* ==========================================================================
   DJ DIVYAN — INTERACTIVE CONSOLE, AUDIO PREVIEW & OWNER-EDITABLE CALENDAR
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     0. BACKGROUND SPINNING 3D DISCO BALL & FALLING SPARKLES
     ------------------------------------------------------------------------ */
  const discoCanvas = document.getElementById('discoBgCanvas');
  if (discoCanvas) {
    const ctx = discoCanvas.getContext('2d');
    let cw = 0;
    let ch = 0;
    let dpr = 1;
    let spinAngle = 0;
    const sparkles = [];
    const SPARKLE_COUNT = 85;
    const discoSpots = [];
    const SPOT_COUNT = 26;

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth;
      ch = window.innerHeight;
      discoCanvas.width = Math.floor(cw * dpr);
      discoCanvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const getBallMetrics = () => {
      const radius = Math.max(52, Math.min(82, cw * 0.058));
      const cx = cw * 0.59;
      const cy = radius + Math.max(24, ch * 0.04);
      return { cx, cy, radius };
    };

    const spawnSparkle = (startRandomY = false) => {
      const { cx, cy, radius } = getBallMetrics();
      const spreadX = Math.max(cw * 0.44, 240);
      const x = startRandomY
        ? Math.random() * cw
        : cx + (Math.random() - 0.5) * radius * 2.2 + (Math.random() - 0.5) * 45;
      const y = startRandomY
        ? Math.random() * ch
        : cy + (Math.random() - 0.2) * radius;

      return {
        x,
        y,
        vx: ((x - cx) / Math.max(spreadX, 1)) * 0.36 + (Math.random() - 0.5) * 0.22,
        vy: 0.48 + Math.random() * 1.0,
        size: 1.4 + Math.random() * 2.6,
        alpha: 0.3 + Math.random() * 0.62,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.04 + Math.random() * 0.06,
        isPink: Math.random() < 0.72,
        isCross: Math.random() < 0.58
      };
    };

    resizeCanvas();
    for (let i = 0; i < SPARKLE_COUNT; i++) {
      sparkles.push(spawnSparkle(true));
    }
    for (let i = 0; i < SPOT_COUNT; i++) {
      discoSpots.push({
        angleOffset: (i / SPOT_COUNT) * Math.PI * 2 + Math.random() * 0.25,
        distFactor: 0.22 + Math.random() * 0.75,
        elevation: -0.35 + Math.random() * 1.15,
        size: 7 + Math.random() * 15,
        speed: 0.55 + Math.random() * 0.45,
        isWhiteCore: i % 3 === 0,
        phase: Math.random() * Math.PI * 2
      });
    }
    window.addEventListener('resize', resizeCanvas, { passive: true });

    const drawStarFlare = (x, y, size, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      const flareGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 1.3);
      flareGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      flareGrad.addColorStop(0.35, `rgba(255, 110, 195, ${alpha * 0.65})`);
      flareGrad.addColorStop(1, 'rgba(255, 46, 147, 0)');
      ctx.fillStyle = flareGrad;
      ctx.beginPath();
      ctx.arc(0, 0, size * 1.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 245, 252, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(0, -size * 1.4);
      ctx.lineTo(size * 0.14, -size * 0.14);
      ctx.lineTo(size * 1.4, 0);
      ctx.lineTo(size * 0.14, size * 0.14);
      ctx.lineTo(0, size * 1.4);
      ctx.lineTo(-size * 0.14, size * 0.14);
      ctx.lineTo(-size * 1.4, 0);
      ctx.lineTo(-size * 0.14, -size * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawDiscoSpots = (cx, cy, angle) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const maxSpan = Math.max(cw, ch) * 0.58;
      for (let i = 0; i < discoSpots.length; i++) {
        const sp = discoSpots[i];
        const a = sp.angleOffset + angle * sp.speed;
        const projX = Math.sin(a);
        const depth = Math.cos(a);
        if (depth < -0.25) continue;

        const sx = cx + projX * maxSpan * sp.distFactor;
        const sy = cy + sp.elevation * ch * 0.55 + Math.sin(a * 2 + sp.phase) * 28;
        const vis = Math.max(0, Math.min(1, (depth + 0.25) * 0.9));
        const r = sp.size * (0.7 + vis * 0.55);

        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
        if (sp.isWhiteCore) {
          grad.addColorStop(0, `rgba(255, 235, 248, ${0.22 * vis})`);
          grad.addColorStop(0.45, `rgba(255, 70, 175, ${0.14 * vis})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          grad.addColorStop(0, `rgba(255, 46, 147, ${0.2 * vis})`);
          grad.addColorStop(0.6, `rgba(236, 72, 153, ${0.08 * vis})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(sx, sy, r * 1.25, r * 0.85, a * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawDiscoBall = (cx, cy, radius, angle) => {
      drawDiscoSpots(cx, cy, angle);

      ctx.save();
      // Thin metallic ceiling suspension wire
      ctx.strokeStyle = 'rgba(244, 244, 245, 0.38)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, cy - radius);
      ctx.stroke();

      // Intense shining pink-white radial bloom around disco ball
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 3.8);
      halo.addColorStop(0, 'rgba(255, 220, 242, 0.32)');
      halo.addColorStop(0.28, 'rgba(255, 46, 147, 0.2)');
      halo.addColorStop(0.65, 'rgba(236, 72, 153, 0.06)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 3.8, 0, Math.PI * 2);
      ctx.fill();

      // 12 realistic volumetric shining light beams radiating from spinning facets
      ctx.translate(cx, cy);
      for (let b = 0; b < 12; b++) {
        const beamAngle = angle * (b % 2 === 0 ? 0.85 : -0.55) + (b * Math.PI * 2) / 12;
        const beamLen = Math.max(cw, ch) * (b % 3 === 0 ? 0.68 : 0.48);
        const spread = b % 2 === 0 ? 0.045 : 0.072;
        const pulse = 0.65 + 0.35 * Math.sin(angle * 2.4 + b * 1.3);
        const grad = ctx.createLinearGradient(0, 0, Math.cos(beamAngle) * beamLen, Math.sin(beamAngle) * beamLen);
        if (b % 3 === 0) {
          grad.addColorStop(0, `rgba(255, 235, 248, ${0.18 * pulse})`);
          grad.addColorStop(0.35, `rgba(255, 65, 165, ${0.11 * pulse})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
        } else {
          grad.addColorStop(0, `rgba(255, 46, 147, ${0.15 * pulse})`);
          grad.addColorStop(0.5, `rgba(244, 114, 182, ${0.06 * pulse})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(beamAngle - spread) * beamLen, Math.sin(beamAngle - spread) * beamLen);
        ctx.lineTo(Math.cos(beamAngle + spread) * beamLen, Math.sin(beamAngle + spread) * beamLen);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Clip sphere interior
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      const baseGrad = ctx.createRadialGradient(
        cx - radius * 0.35,
        cy - radius * 0.35,
        radius * 0.08,
        cx,
        cy,
        radius
      );
      baseGrad.addColorStop(0, '#3f2233');
      baseGrad.addColorStop(0.55, '#170b14');
      baseGrad.addColorStop(1, '#040205');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // 3D Spherical Mirror Tiles with realistic specular glints
      const latBands = 15;
      const lonCols = 26;
      const lightDir = { x: -0.42, y: -0.46, z: 0.78 };
      const flares = [];

      for (let i = 0; i < latBands; i++) {
        const phi1 = -Math.PI / 2 + (i / latBands) * Math.PI;
        const phi2 = -Math.PI / 2 + ((i + 1) / latBands) * Math.PI;
        const phiMid = (phi1 + phi2) * 0.5;
        const cosPhi1 = Math.cos(phi1);
        const sinPhi1 = Math.sin(phi1);
        const cosPhi2 = Math.cos(phi2);
        const sinPhi2 = Math.sin(phi2);

        for (let j = 0; j < lonCols; j++) {
          const theta1 = angle + (j / lonCols) * Math.PI * 2;
          const theta2 = angle + ((j + 1) / lonCols) * Math.PI * 2;
          const thetaMid = (theta1 + theta2) * 0.5;

          const nx = Math.cos(phiMid) * Math.sin(thetaMid);
          const ny = Math.sin(phiMid);
          const nz = Math.cos(phiMid) * Math.cos(thetaMid);
          if (nz <= -0.05) continue;

          const dot = Math.max(0, nx * lightDir.x + ny * lightDir.y + nz * lightDir.z);
          const spec = Math.pow(dot, 3.8);
          const shimmer = 0.5 + 0.5 * Math.sin(thetaMid * 4 + i * 2.1);
          const isHotPink = (i + j) % 2 === 0;

          const p1x = cx + radius * cosPhi1 * Math.sin(theta1);
          const p1y = cy + radius * sinPhi1;
          const p2x = cx + radius * cosPhi1 * Math.sin(theta2);
          const p2y = cy + radius * sinPhi1;
          const p3x = cx + radius * cosPhi2 * Math.sin(theta2);
          const p3y = cy + radius * sinPhi2;
          const p4x = cx + radius * cosPhi2 * Math.sin(theta1);
          const p4y = cy + radius * sinPhi2;

          const baseBright = 42 + dot * 135 + spec * 125 + shimmer * 32;
          const v = Math.min(255, Math.floor(baseBright));
          if (spec > 0.55) {
            // Blinding mirror glint
            ctx.fillStyle = `rgba(255, ${Math.min(255, 200 + Math.floor(spec * 55))}, 248, 0.96)`;
            if (spec > 0.74 && (i + j) % 2 === 0) {
              flares.push({
                x: (p1x + p3x) * 0.5,
                y: (p1y + p3y) * 0.5,
                size: 8 + spec * 14,
                alpha: Math.min(0.95, spec)
              });
            }
          } else if (isHotPink) {
            const r = Math.min(255, Math.floor(v + 65));
            const g = Math.floor(v * 0.34 + spec * 110);
            const b = Math.min(255, Math.floor(v * 0.8 + 40));
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.86)`;
          } else {
            ctx.fillStyle = `rgba(${v}, ${Math.floor(v * 0.88)}, ${Math.min(255, v + 18)}, 0.82)`;
          }

          ctx.beginPath();
          ctx.moveTo(p1x, p1y);
          ctx.lineTo(p2x, p2y);
          ctx.lineTo(p3x, p3y);
          ctx.lineTo(p4x, p4y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
      ctx.restore();

      // Subtle pink rim highlight on sphere edge
      ctx.strokeStyle = 'rgba(255, 182, 225, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, radius - 0.6, 0, Math.PI * 2);
      ctx.stroke();

      // Draw shining star flares on peak specular mirror tiles
      for (let f = 0; f < flares.length; f++) {
        drawStarFlare(flares[f].x, flares[f].y, flares[f].size, flares[f].alpha);
      }
      ctx.restore();
    };

    const drawSparkles = () => {
      for (let i = 0; i < sparkles.length; i++) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.twinklePhase += s.twinkleSpeed;

        if (s.y > ch + 12 || s.x < -20 || s.x > cw + 20) {
          sparkles[i] = spawnSparkle(false);
          continue;
        }

        const twinkle = 0.45 + 0.55 * Math.sin(s.twinklePhase);
        const fadeBottom = s.y > ch * 0.8 ? Math.max(0, (ch - s.y) / (ch * 0.2)) : 1;
        const alpha = s.alpha * twinkle * fadeBottom;
        if (alpha <= 0.02) continue;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.fillStyle = s.isPink
          ? `rgba(255, 82, 175, ${alpha})`
          : `rgba(255, 224, 244, ${alpha})`;

        if (s.isCross) {
          const r = s.size * 1.9;
          ctx.beginPath();
          ctx.moveTo(0, -r);
          ctx.lineTo(r * 0.24, -r * 0.24);
          ctx.lineTo(r, 0);
          ctx.lineTo(r * 0.24, r * 0.24);
          ctx.lineTo(0, r);
          ctx.lineTo(-r * 0.24, r * 0.24);
          ctx.lineTo(-r, 0);
          ctx.lineTo(-r * 0.24, -r * 0.24);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, s.size * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const renderDiscoFrame = () => {
      ctx.clearRect(0, 0, cw, ch);
      const { cx, cy, radius } = getBallMetrics();
      spinAngle += 0.011;
      drawDiscoBall(cx, cy, radius, spinAngle);
      drawSparkles();
      window.requestAnimationFrame(renderDiscoFrame);
    };

    window.requestAnimationFrame(renderDiscoFrame);
  }

  /* ------------------------------------------------------------------------
     0B. CURSOR-CONTROLLABLE 3D WHITE HEADPHONES
     ------------------------------------------------------------------------ */
  const hpContainer = document.querySelector('.headphone-spinner-hero');
  const hpImg = document.querySelector('.headphones-real-img');
  if (hpContainer && hpImg) {
    let targetRotY = 0;
    let targetRotX = 0;
    let currentRotY = 0;
    let currentRotX = 0;
    let idleSpin = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragBaseY = 0;
    let dragBaseX = 0;
    let pointerActive = false;
    let pointerTimeout = null;

    // Cursor steering across the hero viewport
    window.addEventListener('pointermove', (e) => {
      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        targetRotY = dragBaseY + dx * 0.9;
        targetRotX = Math.max(-35, Math.min(35, dragBaseX - dy * 0.45));
        return;
      }

      const rect = hpContainer.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const normX = Math.max(-1, Math.min(1, (e.clientX - centerX) / (window.innerWidth * 0.45)));
      const normY = Math.max(-1, Math.min(1, (e.clientY - centerY) / (window.innerHeight * 0.45)));

      pointerActive = true;
      targetRotY = normX * 52;
      targetRotX = -normY * 22;

      clearTimeout(pointerTimeout);
      pointerTimeout = window.setTimeout(() => {
        pointerActive = false;
      }, 2200);
    }, { passive: true });

    // Direct grab & drag on headphones for full 360 spin control
    hpContainer.addEventListener('pointerdown', (e) => {
      isDragging = true;
      hpContainer.classList.add('dragging');
      hpContainer.setPointerCapture(e.pointerId);
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragBaseY = currentRotY;
      dragBaseX = currentRotX;
    });

    const stopDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      hpContainer.classList.remove('dragging');
    };
    hpContainer.addEventListener('pointerup', stopDrag);
    hpContainer.addEventListener('pointercancel', stopDrag);

    const animateHeadphones = () => {
      if (!isDragging && !pointerActive) {
        idleSpin = (idleSpin + 0.65) % 360;
        targetRotY = Math.sin((idleSpin * Math.PI) / 180) * 32;
        targetRotX = Math.cos((idleSpin * Math.PI) / 180) * 6;
      }
      currentRotY += (targetRotY - currentRotY) * 0.14;
      currentRotX += (targetRotX - currentRotX) * 0.14;
      hpImg.style.transform = `rotateY(${currentRotY.toFixed(2)}deg) rotateX(${currentRotX.toFixed(2)}deg)`;
      window.requestAnimationFrame(animateHeadphones);
    };
    window.requestAnimationFrame(animateHeadphones);
  }

  /* ------------------------------------------------------------------------
     1. SINGLE-SLIDE EVENT PHOTOS & LIVE SET VIDEO CAROUSELS + LIGHTBOX
     ------------------------------------------------------------------------ */
  const thumbBtns = Array.from(document.querySelectorAll('#photoThumbsStrip .thumb-btn'));
  const activePhotoStage = document.getElementById('activePhotoStage');
  const activePhotoImg = document.getElementById('activePhotoImg');
  const activePhotoBadge = document.getElementById('activePhotoBadge');
  const activePhotoTitle = document.getElementById('activePhotoTitle');
  const photoCounter = document.getElementById('photoCounter');
  const prevPhotoBtn = document.getElementById('prevPhotoBtn');
  const nextPhotoBtn = document.getElementById('nextPhotoBtn');

  let photoIdx = 0;
  const setPhotoSlide = (idx) => {
    if (!thumbBtns.length) return;
    photoIdx = (idx + thumbBtns.length) % thumbBtns.length;
    const btn = thumbBtns[photoIdx];
    const src = btn.dataset.src || '';
    const badge = btn.dataset.badge || '';
    const title = btn.dataset.title || '';
    const caption = btn.dataset.caption || title;

    if (activePhotoImg) {
      activePhotoImg.src = src;
      activePhotoImg.alt = caption;
    }
    if (activePhotoBadge) activePhotoBadge.textContent = badge;
    if (activePhotoTitle) activePhotoTitle.textContent = title;
    if (activePhotoStage) {
      activePhotoStage.setAttribute('data-src', src);
      activePhotoStage.setAttribute('data-caption', caption);
    }
    if (photoCounter) photoCounter.textContent = `${photoIdx + 1} / ${thumbBtns.length}`;

    thumbBtns.forEach((b, i) => b.classList.toggle('active', i === photoIdx));
  };

  thumbBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => setPhotoSlide(idx));
  });
  prevPhotoBtn?.addEventListener('click', () => setPhotoSlide(photoIdx - 1));
  nextPhotoBtn?.addEventListener('click', () => setPhotoSlide(photoIdx + 1));

  const videoTabBtns = Array.from(document.querySelectorAll('#videoTabsStrip .video-tab-btn'));
  const liveSetVideo = document.getElementById('liveSetVideo');
  const videoCounter = document.getElementById('videoCounter');
  const prevVideoBtn = document.getElementById('prevVideoBtn');
  const nextVideoBtn = document.getElementById('nextVideoBtn');

  let videoIdx = 0;
  const setVideoSlide = (idx) => {
    if (!videoTabBtns.length || !liveSetVideo) return;
    videoIdx = (idx + videoTabBtns.length) % videoTabBtns.length;
    const btn = videoTabBtns[videoIdx];
    const src = btn.dataset.src || '';

    liveSetVideo.pause();
    liveSetVideo.src = src;
    liveSetVideo.load();
    if (videoCounter) videoCounter.textContent = `${videoIdx + 1} / ${videoTabBtns.length}`;

    videoTabBtns.forEach((b, i) => b.classList.toggle('active', i === videoIdx));
  };

  videoTabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => setVideoSlide(idx));
  });
  prevVideoBtn?.addEventListener('click', () => setVideoSlide(videoIdx - 1));
  nextVideoBtn?.addEventListener('click', () => setVideoSlide(videoIdx + 1));

  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  activePhotoStage?.addEventListener('click', () => {
    const src = activePhotoStage.getAttribute('data-src');
    const caption = activePhotoStage.getAttribute('data-caption') || '';
    if (lightboxImg && lightboxCaption && lightboxModal && src) {
      lightboxImg.src = src;
      lightboxImg.alt = caption;
      lightboxCaption.textContent = caption;
      lightboxModal.hidden = false;
    }
  });

  const closeLightbox = () => {
    if (lightboxModal) lightboxModal.hidden = true;
  };
  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxModal?.addEventListener('click', (e) => {
    if (e.target === lightboxModal) closeLightbox();
  });

  /* ------------------------------------------------------------------------
     4. OWNER-ONLY EDITABLE GREEN & RED AVAILABILITY CALENDAR
     ------------------------------------------------------------------------ */
  const CAL_STORAGE_KEY = 'dj_divyan_calendar_v1';
  const PIN_STORAGE_KEY = 'dj_divyan_owner_pin_v1';
  const REQ_STORAGE_KEY = 'dj_divyan_requests_v1';
  const DEFAULT_PIN = '2026';
  const OWNER_WHATSAPP = '918015407748';
  const OWNER_EMAIL = 'ddivyan283@gmail.com';

  // Seed default booked dates for December 2026 & January 2027 so visitors see realistic green/red availability right away
  const DEFAULT_BOOKED_DATES = {
    '2026-12-05': 'booked',
    '2026-12-12': 'booked',
    '2026-12-19': 'booked',
    '2026-12-24': 'booked',
    '2026-12-26': 'booked',
    '2026-12-31': 'booked',
    '2027-01-01': 'booked',
    '2027-01-09': 'booked',
    '2027-01-16': 'booked',
    '2027-01-23': 'booked'
  };

  const loadCalendarState = () => {
    try {
      const raw = localStorage.getItem(CAL_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_BOOKED_DATES };
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : { ...DEFAULT_BOOKED_DATES };
    } catch {
      return { ...DEFAULT_BOOKED_DATES };
    }
  };

  const saveCalendarState = (state) => {
    localStorage.setItem(CAL_STORAGE_KEY, JSON.stringify(state));
  };

  const getOwnerPin = () => localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_PIN;

  const loadRequests = () => {
    try {
      const raw = localStorage.getItem(REQ_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveRequests = (list) => {
    localStorage.setItem(REQ_STORAGE_KEY, JSON.stringify(list));
  };

  let calendarData = loadCalendarState();
  let bookingRequests = loadRequests();
  let viewYear = 2026;
  let viewMonth = 11; // 0-indexed: 11 = December 2026
  let selectedDateStr = '';
  let isOwnerUnlocked = false;
  let ownerPaintMode = 'toggle'; // 'toggle' | 'available' | 'booked'
  let pinModalAction = 'unlock'; // 'unlock' | 'change'

  const calMonthLabel = document.getElementById('calMonthLabel');
  const calDaysGrid = document.getElementById('calDaysGrid');
  const calHelperText = document.getElementById('calHelperText');
  const prevMonthBtn = document.getElementById('prevMonthBtn');
  const nextMonthBtn = document.getElementById('nextMonthBtn');
  const ownerToggleBtn = document.getElementById('ownerToggleBtn');
  const ownerLockIcon = document.getElementById('ownerLockIcon');
  const ownerLockText = document.getElementById('ownerLockText');
  const ownerPanel = document.getElementById('ownerPanel');
  const paintBtns = Array.from(document.querySelectorAll('.paint-btn'));
  const changePinBtn = document.getElementById('changePinBtn');
  const exportCalBtn = document.getElementById('exportCalBtn');
  const lockOwnerBtn = document.getElementById('lockOwnerBtn');
  const ownerRequestsList = document.getElementById('ownerRequestsList');
  const ownerReqCount = document.getElementById('ownerReqCount');

  const pinModal = document.getElementById('pinModal');
  const pinModalTitle = document.getElementById('pinModalTitle');
  const pinModalDesc = document.getElementById('pinModalDesc');
  const pinForm = document.getElementById('pinForm');
  const pinInput = document.getElementById('pinInput');
  const pinError = document.getElementById('pinError');
  const pinCancelBtn = document.getElementById('pinCancelBtn');
  const pinSubmitBtn = document.getElementById('pinSubmitBtn');

  const eventDateInput = document.getElementById('eventDate');

  const formatDateKey = (year, monthZeroIndexed, day) => {
    const m = String(monthZeroIndexed + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const getDateStatus = (dateKey) => {
    return calendarData[dateKey] === 'booked' ? 'booked' : 'available';
  };

  const renderCalendar = () => {
    if (!calDaysGrid || !calMonthLabel) return;
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    calMonthLabel.textContent = `${monthNames[viewMonth]} ${viewYear}`;
    calDaysGrid.innerHTML = '';

    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < firstDayOfWeek; i++) {
      const emptyCell = document.createElement('div');
      emptyCell.className = 'cal-day empty';
      calDaysGrid.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateKey = formatDateKey(viewYear, viewMonth, day);
      const status = getDateStatus(dateKey);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cal-day ${status}`;
      if (selectedDateStr === dateKey) btn.classList.add('selected');
      btn.dataset.date = dateKey;
      btn.setAttribute(
        'aria-label',
        `${dateKey} — ${status === 'available' ? 'Available (Green)' : 'Booked (Red)'}`
      );

      btn.innerHTML = `<span>${day}</span><span class="cal-status-dot"></span>`;

      btn.addEventListener('click', () => handleDayClick(dateKey));
      calDaysGrid.appendChild(btn);
    }
  };

  const handleDayClick = (dateKey) => {
    if (isOwnerUnlocked) {
      // Owner-only editing in Green & Red
      const current = getDateStatus(dateKey);
      let nextStatus = current;
      if (ownerPaintMode === 'toggle') {
        nextStatus = current === 'available' ? 'booked' : 'available';
      } else {
        nextStatus = ownerPaintMode;
      }

      if (nextStatus === 'booked') {
        calendarData[dateKey] = 'booked';
      } else {
        delete calendarData[dateKey];
      }
      saveCalendarState(calendarData);
      renderCalendar();

      if (calHelperText) {
        const colorWord = nextStatus === 'booked' ? '🔴 Booked (Red)' : '🟢 Available (Green)';
        calHelperText.innerHTML = `Updated <strong>${dateKey}</strong> to <strong>${colorWord}</strong>. Saved automatically.`;
      }
      return;
    }

    // Public visitor click behavior
    const status = getDateStatus(dateKey);
    if (status === 'booked') {
      if (calHelperText) {
        calHelperText.innerHTML = `<strong>${dateKey}</strong> is already <strong style="color:#fca5a5">🔴 Booked</strong>. Please pick a green date or reach out directly for standby inquiries.`;
      }
      return;
    }

    selectedDateStr = dateKey;
    if (eventDateInput) eventDateInput.value = dateKey;
    renderCalendar();
    if (calHelperText) {
      calHelperText.innerHTML = `Selected <strong style="color:#86efac">🟢 ${dateKey}</strong> — ready in the booking request form!`;
    }
  };

  const renderOwnerRequests = () => {
    if (!ownerRequestsList) return;
    const pendingCount = bookingRequests.filter((r) => r.status === 'pending').length;
    if (ownerReqCount) ownerReqCount.textContent = `${pendingCount} pending`;

    ownerRequestsList.innerHTML = '';
    if (!bookingRequests.length) {
      const p = document.createElement('p');
      p.className = 'req-empty';
      p.textContent = 'No locally saved requests yet. Incoming client inquiries also go to your WhatsApp & Gmail.';
      ownerRequestsList.appendChild(p);
      return;
    }

    bookingRequests.forEach((req) => {
      const item = document.createElement('div');
      item.className = 'req-item';

      const top = document.createElement('div');
      top.className = 'req-top';
      const title = document.createElement('strong');
      title.textContent = `${req.date} • ${req.name}`;
      const badge = document.createElement('span');
      badge.className = `req-status ${req.status}`;
      badge.textContent = req.status;
      top.append(title, badge);

      const meta = document.createElement('div');
      meta.className = 'req-meta';
      meta.textContent = `${req.type} | ${req.setup} | ${req.venue} | ${req.contact}`;

      const actions = document.createElement('div');
      actions.className = 'req-actions';

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = 'mini-action-btn';
      confirmBtn.textContent = 'Confirm & Mark Red';
      confirmBtn.addEventListener('click', () => {
        req.status = 'confirmed';
        if (req.date) {
          calendarData[req.date] = 'booked';
          saveCalendarState(calendarData);
          renderCalendar();
        }
        saveRequests(bookingRequests);
        renderOwnerRequests();
      });

      const declineBtn = document.createElement('button');
      declineBtn.type = 'button';
      declineBtn.className = 'mini-action-btn';
      declineBtn.textContent = 'Decline';
      declineBtn.addEventListener('click', () => {
        req.status = 'declined';
        saveRequests(bookingRequests);
        renderOwnerRequests();
      });

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'mini-action-btn';
      removeBtn.textContent = 'Remove';
      removeBtn.addEventListener('click', () => {
        bookingRequests = bookingRequests.filter((r) => r.id !== req.id);
        saveRequests(bookingRequests);
        renderOwnerRequests();
      });

      actions.append(confirmBtn, declineBtn, removeBtn);
      item.append(top, meta, actions);
      ownerRequestsList.appendChild(item);
    });
  };

  const setOwnerModeUI = (unlocked) => {
    isOwnerUnlocked = unlocked;
    if (ownerPanel) ownerPanel.hidden = !unlocked;
    if (ownerToggleBtn) ownerToggleBtn.classList.toggle('unlocked', unlocked);
    if (ownerLockIcon) ownerLockIcon.textContent = unlocked ? '🔓' : '🔒';
    if (ownerLockText) ownerLockText.textContent = unlocked ? 'Owner Unlocked' : 'Owner Edit';
    if (unlocked) renderOwnerRequests();
    if (calHelperText) {
      calHelperText.innerHTML = unlocked
        ? '<strong>Owner Mode:</strong> Click any date to toggle or paint 🟢 Available / 🔴 Booked, or confirm pending requests below.'
        : 'Click any <strong>green</strong> date to select it for your booking request. Only DJ Divyan can unlock and edit calendar dates.';
    }
  };

  const openPinModal = (mode) => {
    pinModalAction = mode;
    if (!pinModal || !pinInput || !pinError) return;
    pinError.hidden = true;
    pinInput.value = '';

    if (mode === 'change') {
      if (pinModalTitle) pinModalTitle.textContent = 'Set New Owner PIN';
      if (pinModalDesc) pinModalDesc.innerHTML = 'Enter a new 4+ character PIN for editing the calendar.';
      if (pinSubmitBtn) pinSubmitBtn.textContent = 'Save PIN';
    } else {
      if (pinModalTitle) pinModalTitle.textContent = 'Unlock Owner Calendar';
      if (pinModalDesc) pinModalDesc.textContent = 'Enter DJ Divyan’s owner PIN to edit green (Available) and red (Booked) dates and manage booking requests.';
      if (pinSubmitBtn) pinSubmitBtn.textContent = 'Unlock';
    }

    pinModal.hidden = false;
    window.setTimeout(() => pinInput.focus(), 50);
  };

  const closePinModal = () => {
    if (pinModal) pinModal.hidden = true;
  };

  ownerToggleBtn?.addEventListener('click', () => {
    if (isOwnerUnlocked) {
      setOwnerModeUI(false);
    } else {
      openPinModal('unlock');
    }
  });

  lockOwnerBtn?.addEventListener('click', () => setOwnerModeUI(false));
  changePinBtn?.addEventListener('click', () => openPinModal('change'));
  pinCancelBtn?.addEventListener('click', closePinModal);
  pinModal?.addEventListener('click', (e) => {
    if (e.target === pinModal) closePinModal();
  });

  pinForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = (pinInput?.value || '').trim();
    if (pinModalAction === 'change') {
      if (entered.length < 4) {
        if (pinError) {
          pinError.textContent = 'PIN must be at least 4 characters.';
          pinError.hidden = false;
        }
        return;
      }
      localStorage.setItem(PIN_STORAGE_KEY, entered);
      closePinModal();
      if (calHelperText) calHelperText.innerHTML = 'Owner PIN updated successfully.';
      return;
    }

    if (entered === getOwnerPin()) {
      closePinModal();
      setOwnerModeUI(true);
    } else if (pinError) {
      pinError.textContent = 'Incorrect PIN. Please try again.';
      pinError.hidden = false;
    }
  });

  paintBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      ownerPaintMode = btn.dataset.paint || 'toggle';
      paintBtns.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  exportCalBtn?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(calendarData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dj-divyan-availability.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  prevMonthBtn?.addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    renderCalendar();
  });

  nextMonthBtn?.addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    renderCalendar();
  });

  renderCalendar();

  /* ------------------------------------------------------------------------
     5. BOOKING REQUEST FORM
     ------------------------------------------------------------------------ */
  const bookingForm = document.getElementById('bookingForm');
  const bookingConfirmation = document.getElementById('bookingConfirmation');
  const confirmSummary = document.getElementById('confirmSummary');
  const whatsappSendBtn = document.getElementById('whatsappSendBtn');
  const emailSendBtn = document.getElementById('emailSendBtn');
  const copyBookingBtn = document.getElementById('copyBookingBtn');
  const newRequestBtn = document.getElementById('newRequestBtn');

  let lastInquiryText = '';

  eventDateInput?.addEventListener('change', () => {
    const chosen = eventDateInput.value;
    if (!chosen) return;
    if (getDateStatus(chosen) === 'booked') {
      if (calHelperText) {
        calHelperText.innerHTML = `Heads up: <strong>${chosen}</strong> is currently marked <strong style="color:#fca5a5">🔴 Booked</strong> on the calendar.`;
      }
    } else {
      selectedDateStr = chosen;
      const [y, m] = chosen.split('-').map(Number);
      if (y && m) {
        viewYear = y;
        viewMonth = m - 1;
        renderCalendar();
      }
    }
  });

  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('clientName')?.value.trim() || '';
    const contact = document.getElementById('clientContact')?.value.trim() || '';
    const date = eventDateInput?.value || '';
    const type = document.getElementById('eventType')?.value || '';
    const setup = document.getElementById('audioSetup')?.value || 'DJ Only';
    const venue = document.getElementById('eventVenue')?.value.trim() || '';
    const notes = document.getElementById('eventNotes')?.value.trim() || 'None';

    bookingRequests.unshift({
      id: Date.now(),
      name,
      contact,
      date,
      type,
      setup,
      venue,
      notes,
      status: 'pending'
    });
    saveRequests(bookingRequests);
    if (isOwnerUnlocked) renderOwnerRequests();

    lastInquiryText = [
      'DJ DIVYAN — BOOKING REQUEST',
      `Client: ${name}`,
      `Contact: ${contact}`,
      `Date: ${date}`,
      `Event Type: ${type}`,
      `Audio Setup: ${setup}`,
      `Venue/City: ${venue}`,
      `Notes: ${notes}`
    ].join('\n');

    if (whatsappSendBtn) {
      whatsappSendBtn.href = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(lastInquiryText)}`;
    }
    if (emailSendBtn) {
      const subject = encodeURIComponent(`DJ Booking Request — ${date} (${type})`);
      const body = encodeURIComponent(lastInquiryText);
      emailSendBtn.href = `mailto:${OWNER_EMAIL}?subject=${subject}&body=${body}`;
    }

    if (confirmSummary) {
      confirmSummary.textContent = `Thanks ${name}! Your ${type} request for ${date} at ${venue} (${setup}) is saved. Tap below to send directly to DJ Divyan on WhatsApp (+91 8015407748) or Email (ddivyan283@gmail.com). Payment details will be shared by the DJ himself.`;
    }
    bookingForm.hidden = true;
    if (bookingConfirmation) bookingConfirmation.hidden = false;
  });

  copyBookingBtn?.addEventListener('click', async () => {
    if (!lastInquiryText) return;
    try {
      await navigator.clipboard.writeText(lastInquiryText);
      copyBookingBtn.textContent = 'Copied ✓';
      window.setTimeout(() => {
        copyBookingBtn.textContent = 'Copy Inquiry';
      }, 2000);
    } catch {
      copyBookingBtn.textContent = 'Ready to paste';
    }
  });

  newRequestBtn?.addEventListener('click', () => {
    bookingForm?.reset();
    if (bookingConfirmation) bookingConfirmation.hidden = true;
    if (bookingForm) bookingForm.hidden = false;
  });

  // Escape closes modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closePinModal();
    }
  });
})();
