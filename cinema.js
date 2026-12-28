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

    /* Precompute normalized shape coordinates in [-1, 1] space */
    const shapes = Array.from({ length: TOTAL_CHAPTERS }, () => []);
    const rng = (seed) => {
      const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
      return x - Math.floor(x);
    };

    for (let i = 0; i < COUNT; i++) {
      const u = i / COUNT;
      const r1 = rng(i * 1.13);
      const r2 = rng(i * 2.71);

      /* 00: Intro — 7 glowing clusters on an orbital ring */
      const cIdx = i % 7;
      const cAng = (cIdx / 7) * Math.PI * 2 - Math.PI / 2;
      const spread = 0.08 + r1 * 0.14;
      const pAng = r2 * Math.PI * 2;
      shapes[0].push({
        x: Math.cos(cAng) * 0.54 + Math.cos(pAng) * spread,
        y: Math.sin(cAng) * 0.44 + Math.sin(pAng) * spread * 0.9,
        c: cIdx < 3 ? 0 : 1
      });

      /* 01: Concierge — Crisp acoustic voice waveform */
      const wx = (u * 2 - 1) * 0.88;
      const env = Math.pow(Math.max(0, Math.cos(wx * Math.PI * 0.54)), 0.8);
      const waveIdx = i % 3;
      const phase = waveIdx * 0.55;
      shapes[1].push({
        x: wx,
        y: Math.sin(wx * 10 + phase) * 0.28 * env + (waveIdx - 1) * 0.055,
        c: waveIdx === 1 ? 1 : 0
      });

      /* 02: Recovery — Intent convergence funnel (pulling dots to center) */
      const fAngle = r1 * Math.PI * 2;
      const fLayer = Math.pow(r2, 0.72);
      shapes[2].push({
        x: Math.cos(fAngle) * (0.08 + fLayer * 0.72),
        y: Math.sin(fAngle) * (0.06 + fLayer * 0.55) + (fLayer > 0.7 ? (r1 - 0.5) * 0.1 : 0),
        c: fLayer < 0.36 ? 1 : 0
      });

      /* 03: Support — 95% crisp emerald flow / 5% steady white human nodes */
      const col = i % 26;
      const row = Math.floor(i / 26);
      const gx = (col / 25 - 0.5) * 1.38;
      const gy = (row / Math.ceil(COUNT / 26) - 0.5) * 0.82;
      const isHuman = (i % 20) === 0;
      shapes[3].push({
        x: gx,
        y: isHuman ? -0.58 + (r1 - 0.5) * 0.08 : gy + Math.sin(gx * 4) * 0.06,
        c: isHuman ? 0 : 1
      });

      /* 04: Ad Guard — Size-curve bar chart with depleted core sizes */
      const bar = i % 10;
      const bx = (bar / 9 - 0.5) * 1.35;
      const depleted = bar === 4 || bar === 5 || bar === 6;
      const maxH = depleted ? 0.1 : 0.4 + Math.sin(bar * 0.55) * 0.25;
      shapes[4].push({
        x: bx + (r1 - 0.5) * 0.075,
        y: 0.42 - r2 * maxH,
        c: depleted ? 1 : 0
      });

      /* 05: Freight Audit — 3D undulating cross-section terrain wave (Of/Horse vibe!) */
      const tx = ((i % 34) / 33 - 0.5) * 1.55;
      const tz = (Math.floor(i / 34) / Math.ceil(COUNT / 34) - 0.5) * 0.9;
      const ridge = Math.sin(tx * 4.2) * Math.cos(tz * 3.8) * 0.28 + Math.sin(tx * 1.8 + tz * 2.5) * 0.12;
      shapes[5].push({
        x: tx * (1 - tz * 0.18),
        y: tz * 0.58 - ridge,
        c: ridge > 0.05 ? 1 : 0
      });

      /* 06: Return Shield — Orbital quarantine ring holding inventory + PO branch */
      const ringA = u * Math.PI * 2;
      const onBranch = i % 6 === 0;
      shapes[6].push(onBranch
        ? { x: 0.42 + (r1 * 0.45), y: -0.04 + (r2 - 0.5) * 0.08, c: 1 }
        : {
            x: Math.cos(ringA) * (0.42 + (r1 - 0.5) * 0.1),
            y: Math.sin(ringA) * (0.42 + (r2 - 0.5) * 0.1),
            c: i % 3 === 0 ? 1 : 0
          });

      /* 07: Invoice Check — Architectural document grid with rogue line split out */
      const docCol = i % 22;
      const docRow = Math.floor(i / 22);
      const totalRows = Math.ceil(COUNT / 22);
      const dy = (docRow / totalRows - 0.5) * 1.05;
      const rogue = docRow >= Math.floor(totalRows * 0.62) && docRow <= Math.floor(totalRows * 0.72);
      shapes[7].push({
        x: (docCol / 21 - 0.5) * 0.92 + (rogue ? 0.26 : 0),
        y: dy,
        c: rogue ? 1 : 0
      });

      /* 08: One System — Razor-sharp giant TS particle monogram (matched cap/base) */
      if (i < COUNT * 0.45) {
        // Letter T: cap -0.38, base +0.38, centered around x = -0.38
        const isTop = r1 < 0.38;
        shapes[8].push({
          x: isTop ? -0.66 + r2 * 0.56 : -0.45 + r2 * 0.14,
          y: isTop ? -0.38 + (r1 / 0.38) * 0.14 : -0.25 + ((r1 - 0.38) / 0.62) * 0.63,
          c: 0
        });
      } else {
        // Letter S: exact cap -0.38, exact base +0.38, centered around x = +0.38
        const sT = rng(i * 3.17);
        let sx = 0, sy = 0;
        if (sT < 0.22) {
          const p = sT / 0.22;
          sx = 0.62 - p * 0.44; sy = -0.31;
        } else if (sT < 0.46) {
          const p = (sT - 0.22) / 0.24;
          sx = 0.18 - Math.sin(p * Math.PI) * 0.055; sy = -0.31 + p * 0.31;
        } else if (sT < 0.56) {
          const p = (sT - 0.46) / 0.1;
          sx = 0.18 + p * 0.42; sy = 0.0;
        } else if (sT < 0.8) {
          const p = (sT - 0.56) / 0.24;
          sx = 0.6 + Math.sin(p * Math.PI) * 0.055; sy = p * 0.31;
        } else {
          const p = (sT - 0.8) / 0.2;
          sx = 0.6 - p * 0.44; sy = 0.31;
        }
        shapes[8].push({
          x: sx + (r1 - 0.5) * 0.09,
          y: sy + (r2 - 0.5) * 0.09,
          c: 1
        });
      }
    }

    const pos = shapes[0].map((p) => ({ x: p.x, y: p.y, c: p.c }));
    let t = 0;

    function frame() {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, w, h);

      /* Ultra-subtle horizon & depth lines */
      ctx.strokeStyle = "rgba(16, 185, 129, 0.045)";
      ctx.lineWidth = 1;
      const step = isMob() ? 72 : 96;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }

      if (isCinemaPage) {
        smoothProgress += (scrollProgress - smoothProgress) * (reduced ? 1 : 0.085);
        const f = smoothProgress * (TOTAL_CHAPTERS - 1);
        const a = Math.min(TOTAL_CHAPTERS - 1, Math.floor(f));
        const b = Math.min(TOTAL_CHAPTERS - 1, a + 1);
        const mix = f - a;
        const ease = mix * mix * (3 - 2 * mix);

        const cx = isMob() ? w * 0.5 : w * 0.65;
        const cy = isMob() ? h * 0.28 : h * 0.50;
        const scale = isMob() ? Math.min(w, h) * 0.38 : Math.min(w * 0.34, h * 0.52);

        for (let i = 0; i < COUNT; i++) {
          const pa = shapes[a][i], pb = shapes[b][i];
          const tx = pa.x + (pb.x - pa.x) * ease;
          const ty = pa.y + (pb.y - pa.y) * ease;
          const tc = pa.c + (pb.c - pa.c) * ease;

          const wobbleX = Math.sin(t * 0.9 + i * 0.17) * 0.014;
          const wobbleY = Math.cos(t * 0.75 + i * 0.19) * 0.014;
          const parX = (mx - 0.5) * 0.06;
          const parY = (my - 0.5) * 0.06;

          pos[i].x += (tx + wobbleX + parX - pos[i].x) * (reduced ? 1 : 0.12);
          pos[i].y += (ty + wobbleY + parY - pos[i].y) * (reduced ? 1 : 0.12);

          const sx = Math.round((cx + pos[i].x * scale) * 2) / 2;
          const sy = Math.round((cy + pos[i].y * scale) * 2) / 2;
          const sz = isMob() ? (i % 7 === 0 ? 2.1 : 1.35) : (i % 7 === 0 ? 2.5 : 1.55);

          ctx.beginPath();
          ctx.arc(sx, sy, sz, 0, Math.PI * 2);
          if (tc > 0.5) {
            ctx.fillStyle = `rgba(16, 185, 129, ${(0.58 + Math.sin(t * 1.4 + i) * 0.24).toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(255, 255, 255, ${(0.52 + Math.cos(t * 1.2 + i) * 0.2).toFixed(2)})`;
          }
          ctx.fill();
        }

        /* Faint emerald connective filaments across 16 key samples */
        if (b === 5 || a === 5) {
          ctx.strokeStyle = "rgba(16, 185, 129, 0.12)";
          ctx.lineWidth = 1;
          for (let i = 0; i < COUNT - 1; i += 2) {
            if (i % 34 === 33) continue;
            const x1 = cx + pos[i].x * scale, y1 = cy + pos[i].y * scale;
            const x2 = cx + pos[i + 1].x * scale, y2 = cy + pos[i + 1].y * scale;
            if (Math.abs(x2 - x1) < 60 && Math.abs(y2 - y1) < 60) {
              ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            }
          }
        }
      } else {
        /* Subpage calm ambient emerald/white topographic lines on pure black */
        const lines = isMob() ? 8 : 13;
        const stepX = 24;
        for (let i = 0; i < lines; i++) {
          const baseY = (i / (lines - 1)) * h;
          ctx.beginPath();
          for (let x = 0; x <= w + stepX; x += stepX) {
            const xn = x / Math.max(1, w);
            const y = baseY + Math.sin(xn * 4 + t * 0.45 + i * 0.4) * 26 + (my - 0.5) * 18;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = i % 3 === 0 ? "rgba(255,255,255,0.06)" : "rgba(16,185,129,0.11)";
          ctx.lineWidth = isMob() ? 0.85 : 1;
          ctx.stroke();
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
