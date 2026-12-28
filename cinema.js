(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     1. FULLSCREEN PURE-BLACK PARTICLE / MORPHING SCULPTURE
        Inspired by Of/Horse dot-matrix + smooth scroll parallax.
        Strictly Black (#000) / White (#FFF) / Emerald (#10B981).
        Chapter targets on index.html morph seamlessly via lerp!
  ========================================================= */
  const canvas = document.getElementById("cinemaCanvas");
  const isCinemaPage = Boolean(document.getElementById("cinemaTrack"));
  let scrollProgress = 0; // 0..1 smooth target
  let smoothProgress = 0; // 0..1 lerped display
  let mx = 0.5, my = 0.5;
  let w = 0, h = 0, dpr = 1;

  if (canvas) {
    const ctx = canvas.getContext("2d");
    const isMob = () => window.innerWidth < 720;
    const COUNT = isMob() ? 440 : 680;
    const TOTAL_CHAPTERS = 9;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => {
      mx = e.clientX / Math.max(1, w);
      my = e.clientY / Math.max(1, h);
    }, { passive: true });

    /* Precompute exact crisp geometric coordinates in [-1, 1] space (zero fuzzy clouds!) */
    const shapes = Array.from({ length: TOTAL_CHAPTERS }, () => []);
    const rng = (seed) => {
      const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
      return x - Math.floor(x);
    };

    /* Exact TS monogram sampler directly from ts-logo-final.svg geometry (viewBox 256x256 -> centered [-0.66..+0.66]) */
    const sPts = [
      [205, 93], [198, 84], [186, 81], [171, 81], [156, 82],
      [147, 90], [145, 101], [149, 113], [160, 122], [177, 127],
      [194, 132], [205, 141], [207, 154], [202, 166], [190, 173],
      [174, 175], [158, 174], [145, 170], [139, 162]
    ];
    function sampleTS(i, total) {
      const tCut = Math.floor(total * 0.44);
      if (i < tCut) {
        // Exact T: top bar (x:42..118, y:68..94) + stem (x:67..93, y:94..188)
        const u = i / Math.max(1, tCut);
        if (u < 0.42) {
          const cols = 16;
          const k = Math.floor((u / 0.42) * cols * 4);
          const col = k % cols;
          const row = Math.floor(k / cols) % 4;
          const gx = 42 + (col / (cols - 1)) * 76;
          const gy = 68 + (row / 3) * 26;
          return { x: (gx - 128) / 118, y: (gy - 128) / 118, c: 0 };
        }
        const rows = 18;
        const k = Math.floor(((u - 0.42) / 0.58) * rows * 4);
        const col = k % 4;
        const row = Math.floor(k / 4) % rows;
        const gx = 67 + (col / 3) * 26;
        const gy = 94 + (row / (rows - 1)) * 94;
        return { x: (gx - 128) / 118, y: (gy - 128) / 118, c: 0 };
      }
      // Exact S centerline + crisp normal stroke thickness (26px)
      const sCount = Math.max(1, total - tCut);
      const local = i - tCut;
      const lane = (local % 5) - 2; // 5 clean parallel lanes across stroke width
      const along = Math.floor(local / 5) / Math.max(1, Math.floor(sCount / 5));
      const f = Math.min(sPts.length - 1.001, along * (sPts.length - 1));
      const idx = Math.floor(f);
      const frac = f - idx;
      const p0 = sPts[idx], p1 = sPts[idx + 1];
      const cx = p0[0] + (p1[0] - p0[0]) * frac;
      const cy = p0[1] + (p1[1] - p0[1]) * frac;
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      const len = Math.max(0.001, Math.hypot(dx, dy));
      const nx = -dy / len, ny = dx / len;
      const offset = lane * 5.2;
      return { x: (cx + nx * offset - 128) / 118, y: (cy + ny * offset - 128) / 118, c: 1 };
    }

    for (let i = 0; i < COUNT; i++) {
      const u = i / COUNT;
      const r1 = rng(i * 1.13);

      /* 00: Intro — 7 razor-clean concentric dot spheres (3 white + 4 emerald) on an exact orbital arc */
      const cIdx = i % 7;
      const cAng = -Math.PI * 0.85 + (cIdx / 6) * (Math.PI * 1.7);
      const localIdx = Math.floor(i / 7);
      const perDot = Math.ceil(COUNT / 7);
      const ringT = (localIdx % perDot) / perDot;
      const rSub = ringT < 0.25 ? 0.032 : (ringT < 0.58 ? 0.068 : 0.106);
      const tNorm = ringT < 0.25 ? (ringT / 0.25) : (ringT < 0.58 ? ((ringT - 0.25) / 0.33) : ((ringT - 0.58) / 0.42));
      const ringA = tNorm * Math.PI * 2;
      shapes[0].push({
        x: Math.cos(cAng) * 0.56 + Math.cos(ringA) * rSub,
        y: Math.sin(cAng) * 0.44 + Math.sin(ringA) * rSub,
        c: cIdx < 3 ? 0 : 1
      });

      /* 01: Concierge — Crisp symmetric voice equalizer bars (3 clean ribbons) */
      const barCount = 34;
      const bIdx = i % barCount;
      const rowB = Math.floor(i / barCount);
      const maxRowB = Math.ceil(COUNT / barCount);
      const bxNorm = bIdx / (barCount - 1) - 0.5;
      const barH = Math.max(0.05, Math.abs(Math.sin(bxNorm * 8.4)) * Math.cos(bxNorm * Math.PI * 0.88) * 0.56);
      const yFrac = (rowB / Math.max(1, maxRowB - 1)) * 2 - 1;
      shapes[1].push({
        x: bxNorm * 1.5,
        y: yFrac * barH,
        c: (bIdx % 3 === 1) ? 1 : 0
      });

      /* 02: Recovery — Exact concentric target rings (intent bullseye locking into emerald core) */
      const ringId = i % 5;
      const ringAngle = (Math.floor(i / 5) / Math.ceil(COUNT / 5)) * Math.PI * 2;
      const radii = [0.09, 0.22, 0.36, 0.52, 0.68];
      shapes[2].push({
        x: Math.cos(ringAngle) * radii[ringId],
        y: Math.sin(ringAngle) * radii[ringId],
        c: ringId <= 1 ? 1 : 0
      });

      /* 03: Support — Razor-clean 95% emerald matrix + separated 5% white human escalation top row */
      const isHuman = (i % 20) === 0;
      if (isHuman) {
        const hCount = Math.ceil(COUNT / 20);
        const hIdx = Math.floor(i / 20);
        shapes[3].push({
          x: (hIdx / Math.max(1, hCount - 1) - 0.5) * 1.18,
          y: -0.52,
          c: 0
        });
      } else {
        const col = i % 24;
        const row = Math.floor(i / 24);
        const totalRows = Math.ceil(COUNT / 24);
        shapes[3].push({
          x: (col / 23 - 0.5) * 1.32,
          y: -0.26 + (row / Math.max(1, totalRows - 1)) * 0.72,
          c: 1
        });
      }

      /* 04: Ad Guard — Exact vertical size-curve bars (US 9/10/11 depleted emerald) */
      const sBars = 10;
      const sb = i % sBars;
      const sRow = Math.floor(i / sBars);
      const sRows = Math.ceil(COUNT / sBars);
      const depleted = sb === 4 || sb === 5 || sb === 6;
      const hLimit = depleted ? 0.09 : (0.3 + Math.sin((sb / 9) * Math.PI) * 0.48);
      shapes[4].push({
        x: (sb / 9 - 0.5) * 1.44 + ((sRow % 3) - 1) * 0.022,
        y: 0.42 - (sRow / Math.max(1, sRows - 1)) * hLimit,
        c: depleted ? 1 : 0
      });

      /* 05: Freight Audit — Exact perspective wireframe cross-section grid */
      const gxCols = 28;
      const gxRows = Math.ceil(COUNT / gxCols);
      const tc = i % gxCols;
      const tr = Math.floor(i / gxCols);
      const xn = tc / (gxCols - 1) - 0.5;
      const zn = tr / Math.max(1, gxRows - 1) - 0.5;
      const waveH = Math.sin(xn * 6.5) * Math.cos(zn * 4.2) * 0.24;
      shapes[5].push({
        x: xn * 1.56 * (1 - zn * 0.22),
        y: zn * 0.56 - waveH,
        c: waveH > 0.04 ? 1 : 0
      });

      /* 06: Return Shield — Clean double orbital quarantine ring + emerald PO hold line */
      if (i % 7 === 0) {
        const bPos = Math.floor(i / 7) / Math.ceil(COUNT / 7);
        shapes[6].push({ x: 0.44 + bPos * 0.46, y: 0, c: 1 });
      } else {
        const isOuter = i % 2 === 0;
        const rad = isOuter ? 0.44 : 0.30;
        const ang = u * Math.PI * 2;
        shapes[6].push({ x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, c: isOuter ? 0 : 1 });
      }

      /* 07: Invoice Check — Exact rectangular document rows + slid-out rogue emerald row */
      const docCols = 22;
      const dRows = Math.ceil(COUNT / docCols);
      const dc = i % docCols;
      const dr = Math.floor(i / docCols);
      const rogue = dr === Math.floor(dRows * 0.65) || dr === Math.floor(dRows * 0.65) + 1;
      shapes[7].push({
        x: (dc / (docCols - 1) - 0.5) * 0.92 + (rogue ? 0.30 : 0),
        y: (dr / Math.max(1, dRows - 1) - 0.5) * 0.98,
        c: rogue ? 1 : 0
      });

      /* 08: Exact TS monogram sampled directly from ts-logo-final.svg */
      shapes[8].push(sampleTS(i, COUNT));
      void r1;
    }

    const pos = shapes[0].map((p) => ({ x: p.x, y: p.y, c: p.c }));
    let t = 0;

    function frame() {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, w, h);

      /* Hairline architectural vertical guides */
      ctx.strokeStyle = "rgba(16, 185, 129, 0.045)";
      ctx.lineWidth = isMob() ? 0.7 : 1;
      const step = isMob() ? 72 : 96;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }

      if (isCinemaPage) {
        smoothProgress += (scrollProgress - smoothProgress) * (reduced ? 1 : 0.18);
        const f = smoothProgress * (TOTAL_CHAPTERS - 1);
        const a = Math.min(TOTAL_CHAPTERS - 1, Math.floor(f));
        const b = Math.min(TOTAL_CHAPTERS - 1, a + 1);
        const mix = f - a;
        const ease = mix * mix * (3 - 2 * mix);

        const cx = isMob() ? w * 0.5 : w * 0.66;
        const cy = isMob() ? h * 0.28 : h * 0.50;
        const scale = isMob() ? Math.min(w, h) * 0.39 : Math.min(w * 0.35, h * 0.54);

        /* Subtle clean ring guide behind Chapter 00 & 06 */
        if (Math.abs(f - 0) < 0.6) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.08 * (1 - f)).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(cx, cy, scale * 0.56, scale * 0.44, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        for (let i = 0; i < COUNT; i++) {
          const pa = shapes[a][i], pb = shapes[b][i];
          const tx = pa.x + (pb.x - pa.x) * ease;
          const ty = pa.y + (pb.y - pa.y) * ease;
          const tc = pa.c + (pb.c - pa.c) * ease;

          const wobbleX = Math.sin(t * 0.8 + i * 0.15) * 0.005;
          const wobbleY = Math.cos(t * 0.7 + i * 0.17) * 0.005;
          const parX = (mx - 0.5) * 0.045;
          const parY = (my - 0.5) * 0.045;

          pos[i].x += (tx + wobbleX + parX - pos[i].x) * (reduced ? 1 : 0.22);
          pos[i].y += (ty + wobbleY + parY - pos[i].y) * (reduced ? 1 : 0.22);

          const sx = Math.round((cx + pos[i].x * scale) * 2) / 2;
          const sy = Math.round((cy + pos[i].y * scale) * 2) / 2;
          const sz = isMob() ? (i % 7 === 0 ? 1.9 : 1.3) : (i % 7 === 0 ? 2.4 : 1.55);

          ctx.beginPath();
          ctx.arc(sx, sy, sz, 0, Math.PI * 2);
          if (tc > 0.5) {
            ctx.fillStyle = `rgba(16, 185, 129, ${(0.72 + Math.sin(t * 1.4 + i) * 0.18).toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(255, 255, 255, ${(0.66 + Math.cos(t * 1.2 + i) * 0.16).toFixed(2)})`;
          }
          ctx.fill();
        }

        /* Crisp parallel wireframe lines on Chapter 05 (Freight Audit terrain) */
        if (b === 5 || a === 5) {
          ctx.strokeStyle = "rgba(16, 185, 129, 0.16)";
          ctx.lineWidth = isMob() ? 0.75 : 1;
          for (let i = 0; i < COUNT - 1; i++) {
            if (i % 28 === 27) continue;
            const x1 = cx + pos[i].x * scale, y1 = cy + pos[i].y * scale;
            const x2 = cx + pos[i + 1].x * scale, y2 = cy + pos[i + 1].y * scale;
            if (Math.hypot(x2 - x1, y2 - y1) < 70) {
              ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            }
          }
        }
      } else {
        /* Subpages: Giant crisp TS particle monogram breathing cleanly in the background! */
        const cx = isMob() ? w * 0.5 : w * 0.62;
        const cy = h * 0.52;
        const scale = isMob() ? Math.min(w, h) * 0.42 : Math.min(w * 0.36, h * 0.58);
        const parX = (mx - 0.5) * 0.05;
        const parY = (my - 0.5) * 0.05;

        for (let i = 0; i < COUNT; i++) {
          const pt = shapes[8][i];
          const wx = Math.sin(t * 0.65 + i * 0.13) * 0.004;
          const wy = Math.cos(t * 0.55 + i * 0.15) * 0.004;
          const sx = Math.round((cx + (pt.x + wx + parX) * scale) * 2) / 2;
          const sy = Math.round((cy + (pt.y + wy + parY) * scale) * 2) / 2;
          const sz = isMob() ? 1.3 : 1.5;

          ctx.beginPath();
          ctx.arc(sx, sy, sz, 0, Math.PI * 2);
          ctx.fillStyle = pt.c > 0.5
            ? `rgba(16, 185, 129, ${(0.28 + Math.sin(t + i * 0.3) * 0.07).toFixed(2)})`
            : `rgba(255, 255, 255, ${(0.20 + Math.cos(t + i * 0.3) * 0.06).toFixed(2)})`;
          ctx.fill();
        }
      }

      if (!reduced) {
        t += 0.015;
        requestAnimationFrame(frame);
      }
    }
    frame();
  }

  /* =========================================================
     2. SCROLL CHAPTER CONTROLLER (index.html)
  ========================================================= */
  const track = document.getElementById("cinemaTrack");
  if (track) {
    const chapters = Array.from(document.querySelectorAll(".chapter"));
    const railDots = Array.from(document.querySelectorAll(".rail-dot"));
    const railFill = document.getElementById("railFill");
    const chapterNum = document.getElementById("chapterNum");
    const prevBtn = document.getElementById("stepPrev");
    const nextBtn = document.getElementById("stepNext");
    const prevLabel = document.getElementById("stepPrevLabel");
    const nextLabel = document.getElementById("stepNextLabel");
    const total = chapters.length;
    let activeIdx = 0;

    function updateChapter(idx) {
      const c = Math.max(0, Math.min(total - 1, idx));
      activeIdx = c;
      chapters.forEach((ch, i) => {
        ch.classList.toggle("is-active", i === c);
        ch.classList.toggle("is-past", i < c);
        ch.setAttribute("aria-hidden", String(i !== c));
      });
      railDots.forEach((d, i) => {
        d.classList.toggle("is-active", i === c);
        d.setAttribute("aria-current", i === c ? "step" : "false");
      });
      if (chapterNum) chapterNum.textContent = `0${c}`;
      if (railFill) railFill.style.width = `${(c / Math.max(1, total - 1)) * 100}%`;
      if (prevBtn) prevBtn.style.visibility = c === 0 ? "hidden" : "visible";
      if (prevLabel && c > 0) prevLabel.textContent = chapters[c - 1].dataset.name || `0${c - 1}`;
      if (nextLabel) nextLabel.textContent = c < total - 1 ? (chapters[c + 1].dataset.name || `0${c + 1}`) : "Explore pages";
    }

    const bottomRail = document.querySelector(".bottom-rail");
    function syncScroll() {
      const r = track.getBoundingClientRect();
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      scrollProgress = Math.max(0, Math.min(1, -r.top / maxScroll));
      const idx = Math.min(total - 1, Math.round(scrollProgress * (total - 1)));
      if (idx !== activeIdx) updateChapter(idx);
      if (bottomRail) bottomRail.classList.toggle("is-hidden", r.bottom < window.innerHeight * 0.72);
    }

    function goTo(idx) {
      if (idx >= total) {
        const end = document.getElementById("exploreBand");
        if (end) end.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        return;
      }
      const clamped = Math.max(0, Math.min(total - 1, idx));
      updateChapter(clamped);
      scrollProgress = clamped / Math.max(1, total - 1);
      const top = track.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const y = top + (clamped / Math.max(1, total - 1)) * maxScroll;
      window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
    }

    window.addEventListener("scroll", syncScroll, { passive: true });
    railDots.forEach((d, i) => d.addEventListener("click", () => goTo(i)));
    if (prevBtn) prevBtn.addEventListener("click", () => goTo(activeIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goTo(activeIdx + 1));
    window.addEventListener("keydown", (e) => {
      if (document.getElementById("menuOverlay")?.classList.contains("is-open")) return;
      if (e.key === "ArrowRight") goTo(activeIdx + 1);
      if (e.key === "ArrowLeft") goTo(activeIdx - 1);
    });
    updateChapter(0);
    syncScroll();
  }

  /* =========================================================
     3. FULLSCREEN BLACK MENU OVERLAY
  ========================================================= */
  const menuOpen = document.getElementById("menuOpen");
  const menuOverlay = document.getElementById("menuOverlay");
  const menuClose = document.getElementById("menuClose");
  function setMenu(open) {
    if (!menuOverlay) return;
    menuOverlay.classList.toggle("is-open", open);
    if (menuOpen) menuOpen.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (menuOpen && menuOverlay) {
    menuOpen.addEventListener("click", () => setMenu(true));
    if (menuClose) menuClose.addEventListener("click", () => setMenu(false));
    menuOverlay.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  }

  /* =========================================================
     4. SCROLL REVEAL (Subpages & end band)
  ========================================================= */
  const reveals = document.querySelectorAll("[data-reveal]");
  if (reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04 });
    reveals.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.96) el.classList.add("is-in");
      else io.observe(el);
    });
  }

  /* =========================================================
     5. SYSTEM STACK HUB (system.html)
  ========================================================= */
  const stackBtns = document.querySelectorAll("[data-stack-detail]");
  const stackTitle = document.getElementById("stackTitle");
  const stackText = document.getElementById("stackText");
  if (stackBtns.length && stackTitle && stackText) {
    stackBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        stackBtns.forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        stackTitle.textContent = btn.dataset.stackTitle;
        stackText.textContent = btn.dataset.stackDetail;
      });
    });
  }

  /* =========================================================
     6. ACTIVITY RIBBON (lab.html — pure black/white/emerald)
  ========================================================= */
  const ribbonCard = document.getElementById("activityRibbon");
  if (ribbonCard) {
    const ribbonChart = document.getElementById("ribbonChart");
    const ribbonBasePath = document.getElementById("ribbonBasePath");
    const ribbonAreaPath = document.getElementById("ribbonAreaPath");
    const ribbonActivePath = document.getElementById("ribbonActivePath");
    const ribbonClipRect = document.getElementById("ribbonClipRect");
    const ribbonCursorLine = document.getElementById("ribbonCursorLine");
    const ribbonHalo = document.getElementById("ribbonHalo");
    const ribbonDot = document.getElementById("ribbonDot");
    const ribbonPill = document.getElementById("ribbonPill");
    const ribbonVal = document.getElementById("ribbonVal");
    const ribbonDelta = document.getElementById("ribbonDelta");
    const ribbonNote = document.getElementById("ribbonNote");
    const traceBtns = document.querySelectorAll("[data-trace-mode]");

    const lossSeries = [
      { day: 0, val: 96.9, label: "Day 0 — Depleted-size ad spend absorbed (-$3.10)" },
      { day: 1, val: 96.9, label: "Day 1 — Order packed and dispatched" },
      { day: 3, val: 94.7, label: "Day 3 — Carrier weight tier drift buried (-$2.20)" },
      { day: 14, val: 94.7, label: "Day 14 — Carrier dispute window closes" },
      { day: 19, val: 94.7, label: "Day 19 — Return enters inspection queue" },
      { day: 30, val: 91.9, label: "Day 30 — Delayed return & reorder drag (-$2.80)" },
      { day: 42, val: 89.5, label: "Day 42 — Expired tooling fee clears wire (-$2.40)" },
      { day: 60, val: 89.5, label: "Day 60 — Illustrative $10.50 silent drag" }
    ];
    const watchedSeries = [
      { day: 0, val: 100.0, label: "Day 0 — Depleted-size spend flagged early" },
      { day: 1, val: 100.0, label: "Day 1 — Order packed and dispatched" },
      { day: 3, val: 100.0, label: "Day 3 — Credit-memo packet queued in window" },
      { day: 14, val: 100.0, label: "Day 14 — Zero expired carrier claims" },
      { day: 19, val: 100.0, label: "Day 19 — Return tracked past dwell threshold" },
      { day: 30, val: 100.0, label: "Day 30 — Duplicate PO held for dock check" },
      { day: 42, val: 100.0, label: "Day 42 — Expired tooling fee caught pre-wire" },
      { day: 60, val: 100.0, label: "Day 60 — Full $100.00 order value protected" }
    ];

    let watched = false;
    let day = 60;
    const mapX = (d) => (d / 60) * 600;
    const mapY = (v) => 162 - ((v - 86) / 16) * 134;
    const sample = (s, d) => {
      if (d <= s[0].day) return s[0];
      for (let i = 0; i < s.length - 1; i++) {
        const a = s[i], b = s[i + 1];
        if (d >= a.day && d <= b.day) {
          const p = (d - a.day) / Math.max(1, b.day - a.day);
          return { day: d, val: a.val + (b.val - a.val) * p, label: p < 0.5 ? a.label : b.label };
        }
      }
      return s[s.length - 1];
    };

    function render() {
      const s = watched ? watchedSeries : lossSeries;
      const lineD = `M ${s.map((p) => `${mapX(p.day).toFixed(1)},${mapY(p.val).toFixed(1)}`).join(" L ")}`;
      ribbonBasePath.setAttribute("d", lineD);
      ribbonActivePath.setAttribute("d", lineD);
      ribbonAreaPath.setAttribute("d", `${lineD} L 600,180 L 0,180 Z`);
      ribbonAreaPath.setAttribute("fill", watched ? "url(#gradOk)" : "url(#gradDrag)");
      ribbonCard.classList.toggle("is-watched", watched);
      const cur = sample(s, day);
      const cx = mapX(day), cy = mapY(cur.val);
      ribbonClipRect.setAttribute("width", String(cx));
      ribbonCursorLine.setAttribute("x1", String(cx));
      ribbonCursorLine.setAttribute("x2", String(cx));
      ribbonHalo.setAttribute("cx", String(cx));
      ribbonHalo.setAttribute("cy", String(cy));
      ribbonDot.setAttribute("cx", String(cx));
      ribbonDot.setAttribute("cy", String(cy));
      ribbonPill.style.left = `${Math.max(10, Math.min(90, (day / 60) * 100))}%`;
      ribbonPill.textContent = `Day ${Math.round(day)}`;
      ribbonVal.textContent = `$${cur.val.toFixed(2)}`;
      const diff = cur.val - 100;
      ribbonDelta.textContent = Math.abs(diff) < 0.05 ? "0% drag" : `-$${Math.abs(diff).toFixed(2)} drag`;
      ribbonDelta.className = Math.abs(diff) < 0.05 ? "mono emerald" : "mono";
      ribbonNote.textContent = cur.label;
    }

    const scrub = (x) => {
      const r = ribbonChart.getBoundingClientRect();
      day = Math.max(0, Math.min(1, (x - r.left) / Math.max(1, r.width))) * 60;
      render();
    };
    let down = false;
    ribbonChart.addEventListener("pointerdown", (e) => { down = true; scrub(e.clientX); });
    window.addEventListener("pointermove", (e) => { if (down) scrub(e.clientX); }, { passive: true });
    window.addEventListener("pointerup", () => { down = false; });
    ribbonChart.addEventListener("pointermove", (e) => { if (!down) scrub(e.clientX); }, { passive: true });
    ribbonChart.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { day = Math.max(0, day - 3); render(); }
      if (e.key === "ArrowRight") { day = Math.min(60, day + 3); render(); }
    });
    traceBtns.forEach((b) => b.addEventListener("click", () => {
      watched = b.dataset.traceMode === "watched";
      traceBtns.forEach((x) => {
        x.classList.toggle("is-active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      render();
    }));
    render();
  }

  /* 7. Invoice Rewrite Diff */
  const diffRange = document.getElementById("diffRange");
  const diffStage = document.getElementById("diffStage");
  if (diffRange && diffStage) {
    const sync = () => diffStage.style.setProperty("--split", `${diffRange.value}%`);
    diffRange.addEventListener("input", sync);
    sync();
  }

  /* 8. Recovery Tone Toggle */
  const recBtns = document.querySelectorAll("[data-recovery]");
  const recMsg = document.getElementById("recoveryMsg");
  const recMeta = document.getElementById("recoveryMeta");
  if (recBtns.length && recMsg && recMeta) {
    recBtns.forEach((b) => b.addEventListener("click", () => {
      const smart = b.dataset.recovery === "smart";
      recBtns.forEach((x) => {
        x.classList.toggle("is-active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      recMsg.style.color = smart ? "var(--emerald)" : "var(--white)";
      recMsg.textContent = smart
        ? "“Still eyeing the Slate Low in UK 9? Pairs cleanly with relaxed charcoal denim — only 3 pairs left before restock. Want me to hold one for 20 min?”"
        : "“COME BACK! Use code SAVE15 for 15% off your cart before midnight. Don't miss out!!”";
      recMeta.textContent = smart
        ? "Intent score: 9.1 / 10 · Zero discount burned · Benchmark WhatsApp recovery band: 5–15% (top tier 15–22%)"
        : "Generic blast · Erodes gross margin · Typical email recovery band: 1–3%";
    }));
  }

  /* 9. Exposure Calculator */
  const slider = document.getElementById("revSlider");
  if (slider) {
    const sym = { USD: "$", GBP: "£", EUR: "€" };
    let cur = "USD";
    const fmt = (m) => m < 1 ? `${sym[cur]}${Math.round(m * 1000)}K` : `${sym[cur]}${(m % 1 === 0 ? m.toFixed(0) : m.toFixed(2).replace(/0$/, ""))}M`;
    const update = () => {
      const rev = Number(slider.value);
      document.getElementById("revOutput").textContent = `${sym[cur]}${rev}M / year`;
      document.getElementById("lowLeak").textContent = fmt(rev * 0.06);
      document.getElementById("highLeak").textContent = fmt(rev * 0.12);
      document.getElementById("monthlyNote").textContent = `Roughly ${fmt(rev * 0.06 / 12)} to ${fmt(rev * 0.12 / 12)} per month crossing between systems without an automated check.`;
      document.getElementById("rangeMin").textContent = `${sym[cur]}5M`;
      document.getElementById("rangeMid").textContent = `${sym[cur]}20M`;
      document.getElementById("rangeMax").textContent = `${sym[cur]}40M`;
    };
    document.querySelectorAll("[data-currency]").forEach((b) => b.addEventListener("click", () => {
      cur = b.dataset.currency;
      document.querySelectorAll("[data-currency]").forEach((x) => {
        x.classList.toggle("is-active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      update();
    }));
    slider.addEventListener("input", update);
    update();
  }

  /* 10. Private Request Brief Builder */
  const brandInput = document.getElementById("brandInput");
  if (brandInput) {
    const region = document.getElementById("regionSelect");
    const band = document.getElementById("bandSelect");
    const mailto = document.getElementById("mailtoBtn");
    const copyBtn = document.getElementById("copyBriefBtn");
    const status = document.getElementById("briefStatus");
    const build = () => {
      const name = brandInput.value.trim() || "[Brand Name]";
      return {
        subject: `Private TS@1 look - ${name}`,
        body: `Hi Tailor Systems,\n\nWe would like a private walkthrough of TS@1 for ${name}.\nPrimary market: ${region.value}\nRevenue band: ${band.value}\n\nLet us know a good time for a brief call.\n\nBest,`
      };
    };
    const refresh = () => {
      const { subject, body } = build();
      mailto.href = `mailto:audit@tailorsystems.run.place?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };
    [brandInput, region, band].forEach((el) => el.addEventListener("input", refresh));
    refresh();
    if (copyBtn) copyBtn.addEventListener("click", async () => {
      const { subject, body } = build();
      try {
        await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
        status.textContent = "Note copied. Send to audit@tailorsystems.run.place.";
        setTimeout(() => { status.textContent = ""; }, 2800);
      } catch {
        status.textContent = "Copy unavailable — email audit@tailorsystems.run.place directly.";
      }
    });
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => btn.addEventListener("click", async () => {
    const orig = btn.textContent;
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.textContent = "Copied";
      setTimeout(() => { btn.textContent = orig; }, 1600);
    } catch {
      btn.textContent = "Select text";
    }
  }));
})();
