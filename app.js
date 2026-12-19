(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. HERO FORENSIC CONDUIT CANVAS (GPU-smooth 60fps, pointer parallax) */
  const canvas = document.getElementById("signalCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mx = 0.5;
    let my = 0.5;
    let tx = 0.5;
    let ty = 0.5;
    let active = true;
    let rafId = null;
    let tick = 0;

    const particles = Array.from({ length: 44 }, (_, i) => ({
      lane: i % 4,
      t: Math.random(),
      speed: 0.0022 + Math.random() * 0.0026,
      anomaly: i % 5 === 0
    }));

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function bezier(p0, p1, p2, p3, t) {
      const u = 1 - t;
      return {
        x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
        y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
      };
    }

    function drawGrid(ox, oy) {
      /* Topography-inspired subtle animated contour waves */
      ctx.strokeStyle = "rgba(16, 185, 129, 0.055)";
      ctx.lineWidth = 1;
      for (let row = 0; row < 11; row++) {
        ctx.beginPath();
        const baseY = (row / 10) * height;
        for (let x = 0; x <= width; x += 28) {
          const wave = Math.sin(x * 0.0045 + tick * 0.7 + row * 0.65) * 18 + Math.cos(x * 0.009 - tick * 0.35 + row) * 8;
          const y = baseY + wave + oy * 0.25;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255,255,255,0.025)";
      for (let x = 0; x < width + 80; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x + ox * 0.28, 0);
        ctx.lineTo(x + ox * 0.28, height);
        ctx.stroke();
      }
    }

    function frame() {
      if (!active) return;
      tick += 0.014;
      mx += (tx - mx) * 0.055;
      my += (ty - my) * 0.055;
      const ox = (mx - 0.5) * 28;
      const oy = (my - 0.5) * 20;

      ctx.clearRect(0, 0, width, height);
      drawGrid(ox, oy);

      const core = {
        x: width * 0.78 + ox * 0.8,
        y: height * 0.44 + oy * 0.7
      };

      const startY = [0.16, 0.36, 0.58, 0.8];
      const lanes = startY.map((ry) => ({
        p0: { x: width * 1.05, y: height * ry + oy * 0.3 },
        p1: { x: width * 0.88 + ox * 0.2, y: height * ry },
        p2: { x: core.x + width * 0.09, y: core.y + (ry - 0.48) * height * 0.14 },
        p3: core
      }));

      // Left-side incoming faint conduits from origin rooms
      const inStart = [0.18, 0.39, 0.61, 0.82];
      const inLanes = inStart.map((ry) => ({
        p0: { x: width * 0.32, y: height * ry + oy * 0.15 },
        p1: { x: width * 0.52 + ox * 0.3, y: height * ry },
        p2: { x: core.x - width * 0.11, y: core.y + (ry - 0.5) * height * 0.18 },
        p3: core
      }));

      inLanes.forEach((l) => {
        ctx.beginPath();
        ctx.moveTo(l.p0.x, l.p0.y);
        ctx.bezierCurveTo(l.p1.x, l.p1.y, l.p2.x, l.p2.y, l.p3.x, l.p3.y);
        ctx.strokeStyle = "rgba(16, 185, 129, 0.14)";
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      lanes.forEach((l) => {
        ctx.beginPath();
        ctx.moveTo(l.p0.x, l.p0.y);
        ctx.bezierCurveTo(l.p1.x, l.p1.y, l.p2.x, l.p2.y, l.p3.x, l.p3.y);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Moving signal packets converging on TS@1 prism core
      particles.forEach((pt) => {
        pt.t += pt.speed;
        if (pt.t >= 1) pt.t = 0;
        const l = inLanes[pt.lane];
        const pos = bezier(l.p0, l.p1, l.p2, l.p3, pt.t);
        const caught = pt.t > 0.72;
        const color = pt.anomaly && !caught
          ? "rgba(239, 68, 68, 0.9)"
          : "rgba(16, 185, 129, 0.85)";
        const glow = pt.anomaly && !caught
          ? "rgba(239, 68, 68, 0.25)"
          : "rgba(16, 185, 129, 0.22)";

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pt.anomaly ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pt.anomaly ? 2.2 : 1.7, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });

      // Central TS@1 prism rings
      const rPulse = 1 + Math.sin(tick * 2) * 0.06;
      const g = ctx.createRadialGradient(core.x, core.y, 4, core.x, core.y, 130 * rPulse);
      g.addColorStop(0, "rgba(16, 185, 129, 0.26)");
      g.addColorStop(0.45, "rgba(16, 185, 129, 0.08)");
      g.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(core.x, core.y, 130 * rPulse, 0, Math.PI * 2);
      ctx.fill();

      [42, 74, 112].forEach((rad, i) => {
        ctx.beginPath();
        ctx.arc(core.x, core.y, rad * (i === 0 ? rPulse : 1), 0, Math.PI * 2);
        ctx.strokeStyle = i === 0 ? "rgba(16, 185, 129, 0.55)" : "rgba(16, 185, 129, 0.14)";
        ctx.lineWidth = i === 0 ? 1.5 : 1;
        ctx.stroke();
      });

      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = "rgba(244, 246, 249, 0.9)";
      ctx.textAlign = "center";
      ctx.fillText("TS@1", core.x, core.y + 4);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(frame);
      }
    }

    resize();
    frame();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX / Math.max(1, window.innerWidth);
      ty = e.clientY / Math.max(1, window.innerHeight);
    }, { passive: true });

    const heroObserver = new IntersectionObserver((entries) => {
      active = entries[0].isIntersecting;
      if (active && !prefersReduced) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(frame);
      }
    }, { threshold: 0.01 });
    heroObserver.observe(canvas.parentElement);
  }

  /* 2. HEADER SCROLL STATE + TOP PROGRESS RAIL */
  const header = document.getElementById("siteHeader");
  const rail = document.getElementById("scrollRail");

  function onScrollSimple() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 24);
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    rail.style.transform = `scaleX(${Math.min(1, y / max)})`;
  }
  window.addEventListener("scroll", onScrollSimple, { passive: true });
  onScrollSimple();

  /* 3. SPECULAR POINTER BORDER + SUBTLE 3D TILT CARDS */
  if (!prefersReduced) {
    document.querySelectorAll(".specular-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
        if (card.classList.contains("tilt-card")) {
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-py * 3.8).toFixed(2)}deg) rotateY(${(px * 3.8).toFixed(2)}deg)`;
        }
      });
      card.addEventListener("pointerleave", () => {
        if (card.classList.contains("tilt-card")) {
          card.style.transform = "";
        }
      });
    });

    /* Magnetic pill buttons */
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* 4. COMMAND CENTER STAGES + GSAP SCROLLTRIGGER PIN */
  const workstation = document.getElementById("workstation");
  const wsStageLabel = document.getElementById("wsStageLabel");
  const wsCounter = document.getElementById("wsCounter");
  const scanBeam = document.getElementById("scanBeam");
  const ccProgressFill = document.getElementById("ccProgressFill");
  const stagePills = document.querySelectorAll("[data-cc-stage]");

  const stageNames = ["INGESTION", "FORENSIC SCAN", "PROTECTED"];
  const stageTotals = [0, 80588, 80588];
  const stageWidths = ["33%", "66%", "100%"];
  let currentStage = -1;

  function animateCounter(target) {
    const start = Number(wsCounter.dataset.val || 0);
    wsCounter.dataset.val = String(target);
    const t0 = performance.now();
    const dur = 480;
    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = Math.round(start + (target - start) * eased);
      wsCounter.textContent = `$${cur.toLocaleString("en-US")}`;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function applyStage(idx) {
    if (idx === currentStage) return;
    currentStage = idx;
    workstation.dataset.stage = String(idx);
    wsStageLabel.textContent = stageNames[idx];
    ccProgressFill.style.width = stageWidths[idx];
    animateCounter(stageTotals[idx]);

    stagePills.forEach((pill) => {
      const active = Number(pill.dataset.ccStage) === idx;
      pill.classList.toggle("is-active", active);
      pill.setAttribute("aria-selected", String(active));
    });

    workstation.querySelectorAll(".ws-status").forEach((el) => {
      el.textContent = el.dataset[`s${idx}`];
    });
  }

  applyStage(0);

  stagePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const idx = Number(pill.dataset.ccStage);
      applyStage(idx);
      if (scanBeam && !prefersReduced && idx === 1) {
        scanBeam.style.opacity = "1";
        scanBeam.style.top = "0%";
        if (window.gsap) {
          window.gsap.fromTo(scanBeam, { top: "0%", opacity: 1 }, { top: "98%", opacity: 0, duration: 0.9, ease: "power2.inOut" });
        }
      }
    });
  });

  if (window.gsap && window.ScrollTrigger && !prefersReduced) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    /* Orchestrated hero entrance (single moment, crisp Apple ease) */
    gsap.from(".hero .reveal-line", {
      yPercent: 105,
      opacity: 0,
      duration: 0.9,
      stagger: 0.08,
      ease: "power4.out",
      clearProps: "transform"
    });

    /* Desktop pinned ScrollTrigger keynote stage */
    const mm = gsap.matchMedia();
    mm.add("(min-width: 961px)", () => {
      ScrollTrigger.create({
        trigger: "#command-center",
        start: "top top",
        end: "+=1500",
        pin: "#ccPin",
        scrub: 0.4,
        onUpdate: (self) => {
          const p = self.progress;
          if (p < 0.34) {
            applyStage(0);
            scanBeam.style.opacity = "0";
          } else if (p < 0.72) {
            applyStage(1);
            const local = (p - 0.34) / 0.38;
            scanBeam.style.opacity = "1";
            scanBeam.style.top = `${(local * 96).toFixed(1)}%`;
          } else {
            applyStage(2);
            scanBeam.style.opacity = "0";
          }
        }
      });
    });

    /* Subtle batch entrance on autopsy cards */
    ScrollTrigger.batch(".autopsy-card", {
      start: "top 86%",
      once: true,
      onEnter: (els) => {
        gsap.from(els, {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: "power3.out",
          clearProps: "transform"
        });
      }
    });
  }

  /* 5. FORENSIC EVIDENCE SLIDE-OVER DRAWER */
  const caseData = {
    "CASE-SKU-904": {
      title: "Sold-out size consuming active ad spend",
      delta: "$18,400 illustrative 90-day waste",
      excerpt: `AD SET: "Drop_04_Core_Sneaker" · STATUS: <span class="pdf-hit">ACTIVE ($620/day)</span>\nSHOPIFY INVENTORY · SIZE 9: <span class="pdf-hit">QTY = 0 (depleted 4d ago)</span>\nSIZE 10: QTY = 1 · SIZE 8: QTY = 0`,
      rule: "IF (active_ad_spend > 0) AND (core_size_depth_pct < 0.35) => FLAG_BROKEN_SIZE_RUN",
      action: "Pushes an immediate alert to the growth lead with exact depleted variant IDs and estimated daily wasted spend before budget compounds."
    },
    "CASE-14D-881": {
      title: "Dimensional weight bump inside 14-day clock",
      delta: "$11,260 illustrative recoverable freight",
      excerpt: `CARRIER CSV ROW #28,412 · AWB: 7749-****-1082\nACTUAL WEIGHT: 0.90 kg · <span class="pdf-hit">BILLED TIER: 2.00 kg DIM</span>\nDISPUTE WINDOW: <span class="pdf-hit">DAY 2 OF 14 REMAINING</span>`,
      rule: "IF (billed_dim_kg - expected_sku_kg > 0.25) AND (days_left >= 2) => QUEUE_CREDIT_MEMO",
      action: "Assembles a timestamped credit-memo evidence packet inside the dispute window. Never blindly short-pay a tech-enabled 3PL, which triggers warehouse credit holds."
    },
    "CASE-BIN-219": {
      title: "Return quarantine blocking duplicate PO check",
      delta: "$34,800 illustrative trapped working capital",
      excerpt: `BIN: "QC-RETURN-HOLD-B4" · UNITS: <span class="pdf-hit">1,420 units ungraded</span>\nDWELL TIME: <span class="pdf-hit">18 days (threshold: 48h)</span>\nOPEN DRAFT PO #PO-1189: 1,500 duplicate units pending sign-off`,
      rule: "IF (quarantine_hours > 48) AND (draft_po_sku IN bin_skus) => HOLD_PO_FOR_NETTING",
      action: "Escalates the aging warehouse bin and nets recoverable dock returns against pending draft purchase orders before capital commits twice."
    },
    "CASE-MOLD-042": {
      title: "Expired mold amortization fee on PDF page 9",
      delta: "$16,128 illustrative pre-wire catch",
      excerpt: `FACTORY PDF · PAGE 9 · LINE 14\n"Custom EVA sole mold amortization": <span class="pdf-hit">$0.42 × 38,400 units = $16,128</span>\nMSA CLAUSE 7.3 CAP: 100,000 units · <span class="pdf-hit">CUMULATIVE BILLED: 138,400 (EXPIRED)</span>`,
      rule: "IF (cumulative_units > msa_mold_cap) AND (tooling_fee > 0) => FREEZE_WIRE_APPROVAL",
      action: "Document parsing extracts unstructured PDF clauses while deterministic arithmetic rules verify unit totals and stop payment approval before funds leave the bank."
    }
  };

  const drawer = document.getElementById("evidenceDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const drawerCase = document.getElementById("drawerCase");
  const drawerTitle = document.getElementById("drawerTitle");
  const drawerBody = document.getElementById("drawerBody");
  const drawerClose = document.getElementById("drawerClose");
  const drawerCta = document.getElementById("drawerCta");

  function openDrawer(caseId) {
    const item = caseData[caseId];
    if (!item) return;
    drawerCase.textContent = `${caseId} · ${item.delta}`;
    drawerTitle.textContent = item.title;
    drawerBody.innerHTML = `
      <div class="drawer-block">
        <h4>Raw conflict excerpt</h4>
        <div class="pdf-excerpt">${item.excerpt.replace(/\n/g, "<br>")}</div>
      </div>
      <div class="drawer-block">
        <h4>Deterministic check rule (no LLM arithmetic)</h4>
        <div class="rule-code">${item.rule}</div>
      </div>
      <div class="drawer-block">
        <h4>Action taken before cash leaves</h4>
        <p>${item.action}</p>
      </div>
    `;
    backdrop.hidden = false;
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add("is-open"));
    drawerClose.focus();
  }

  function closeDrawer() {
    drawer.classList.remove("is-open");
    window.setTimeout(() => {
      drawer.hidden = true;
      backdrop.hidden = true;
    }, 320);
  }

  document.querySelectorAll(".ws-row").forEach((row) => {
    row.addEventListener("click", () => openDrawer(row.dataset.case));
  });
  drawerClose.addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);
  drawerCta.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !drawer.hidden) closeDrawer();
  });

  /* 6. ORDER AUTOPSY TOGGLE + LIVE MARGIN BAR + ACTIVITY RIBBON + REWRITE DIFF */
  const traceBtns = document.querySelectorAll("[data-trace-mode]");
  const autopsyGrid = document.getElementById("autopsyGrid");
  const segIntact = document.getElementById("segIntact");
  const segLeaks = [
    document.getElementById("segL1"),
    document.getElementById("segL2"),
    document.getElementById("segL3"),
    document.getElementById("segL4")
  ];
  const leakWidths = ["3.1%", "2.2%", "2.8%", "2.4%"];
  const unitBarReadout = document.getElementById("unitBarReadout");

  const ribbonCard = document.getElementById("activityRibbon");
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

  const lossSeries = [
    { day: 0, val: 96.9, label: "9:03 PM — Broken-size ad tax absorbed (-$3.10)" },
    { day: 1, val: 96.9, label: "Day 1 — Order packed at 0.9 kg" },
    { day: 3, val: 94.7, label: "Day 3 — Dim-weight surcharge buried in CSV (-$2.20)" },
    { day: 14, val: 94.7, label: "Day 14 — Carrier dispute window closes permanently" },
    { day: 19, val: 94.7, label: "Day 19 — Wrong-fit return enters Inspection Queue" },
    { day: 30, val: 91.9, label: "Day 30 — Unchecked return + dup PO holding drag (-$2.80)" },
    { day: 42, val: 89.5, label: "Day 42 — Expired mold fee clears wire on PDF p.9 (-$2.40)" },
    { day: 60, val: 89.5, label: "Day 60 — Autopsy complete ($10.50 silent drag)" }
  ];
  const watchedSeries = [
    { day: 0, val: 100.0, label: "9:03 PM — Depleted variant spend flagged early" },
    { day: 1, val: 100.0, label: "Day 1 — Order packed at 0.9 kg" },
    { day: 3, val: 100.0, label: "Day 2 — Credit-memo packet queued inside window" },
    { day: 14, val: 100.0, label: "Day 14 — Zero expired carrier claims" },
    { day: 19, val: 100.0, label: "Day 19 — Return logged with 48h SLA timer" },
    { day: 30, val: 100.0, label: "Day 22 — Duplicate PO blocked pending dock netting" },
    { day: 42, val: 100.0, label: "Day 42 — Expired mold fee held pre-wire" },
    { day: 60, val: 100.0, label: "Day 60 — Full $100.00 order value protected" }
  ];

  let ribbonWatched = false;
  let ribbonDay = 60;

  function sampleSeries(series, day) {
    if (day <= series[0].day) return series[0];
    for (let i = 0; i < series.length - 1; i++) {
      const a = series[i];
      const b = series[i + 1];
      if (day >= a.day && day <= b.day) {
        const t = (day - a.day) / Math.max(1, b.day - a.day);
        return { day, val: a.val + (b.val - a.val) * t, label: t < 0.5 ? a.label : b.label };
      }
    }
    return series[series.length - 1];
  }

  function mapX(day) { return (day / 60) * 600; }
  function mapY(val) { return 160 - ((val - 86) / 16) * 136; }

  function renderRibbon() {
    const series = ribbonWatched ? watchedSeries : lossSeries;
    const pts = series.map((p) => `${mapX(p.day).toFixed(1)},${mapY(p.val).toFixed(1)}`);
    const lineD = `M ${pts.join(" L ")}`;
    const areaD = `${lineD} L 600,180 L 0,180 Z`;
    ribbonBasePath.setAttribute("d", lineD);
    ribbonActivePath.setAttribute("d", lineD);
    ribbonAreaPath.setAttribute("d", areaD);
    ribbonAreaPath.setAttribute("fill", ribbonWatched ? "url(#ribbonGradOk)" : "url(#ribbonGradLoss)");
    ribbonCard.classList.toggle("is-watched", ribbonWatched);

    const sample = sampleSeries(series, ribbonDay);
    const cx = mapX(ribbonDay);
    const cy = mapY(sample.val);
    ribbonClipRect.setAttribute("width", String(cx));
    ribbonCursorLine.setAttribute("x1", String(cx));
    ribbonCursorLine.setAttribute("x2", String(cx));
    ribbonHalo.setAttribute("cx", String(cx));
    ribbonHalo.setAttribute("cy", String(cy));
    ribbonDot.setAttribute("cx", String(cx));
    ribbonDot.setAttribute("cy", String(cy));
    const pct = Math.max(6, Math.min(94, (ribbonDay / 60) * 100));
    ribbonPill.style.left = `${pct}%`;
    ribbonPill.textContent = `Day ${Math.round(ribbonDay)}`;
    ribbonVal.textContent = `$${sample.val.toFixed(2)}`;
    const diff = sample.val - 100;
    if (Math.abs(diff) < 0.05) {
      ribbonDelta.textContent = "0.0% leaked";
      ribbonDelta.className = "ribbon-delta is-ok";
    } else {
      ribbonDelta.textContent = `-$${Math.abs(diff).toFixed(2)} vs Day 0`;
      ribbonDelta.className = "ribbon-delta is-loss";
    }
    ribbonNote.textContent = sample.label;
    ribbonChart.setAttribute("aria-valuenow", String(Math.round(ribbonDay)));
  }

  function scrubRibbon(clientX) {
    const r = ribbonChart.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
    ribbonDay = t * 60;
    renderRibbon();
  }

  let ribbonDragging = false;
  ribbonChart.addEventListener("pointerdown", (e) => {
    ribbonDragging = true;
    scrubRibbon(e.clientX);
  });
  window.addEventListener("pointermove", (e) => {
    if (ribbonDragging) scrubRibbon(e.clientX);
  }, { passive: true });
  window.addEventListener("pointerup", () => { ribbonDragging = false; });
  ribbonChart.addEventListener("pointermove", (e) => {
    if (!ribbonDragging) scrubRibbon(e.clientX);
  }, { passive: true });
  ribbonChart.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { ribbonDay = Math.max(0, ribbonDay - 3); renderRibbon(); }
    if (e.key === "ArrowRight") { ribbonDay = Math.min(60, ribbonDay + 3); renderRibbon(); }
  });
  renderRibbon();

  /* Rewrite Diff slider */
  const diffRange = document.getElementById("diffRange");
  const diffStage = document.getElementById("diffStage");
  if (diffRange && diffStage) {
    const updateDiff = () => diffStage.style.setProperty("--split", `${diffRange.value}%`);
    diffRange.addEventListener("input", updateDiff);
    updateDiff();
  }

  traceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const watched = btn.dataset.traceMode === "watched";
      ribbonWatched = watched;
      renderRibbon();
      traceBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      autopsyGrid.querySelectorAll(".state-unwatched").forEach((el) => { el.hidden = watched; });
      autopsyGrid.querySelectorAll(".state-watched").forEach((el) => { el.hidden = !watched; });
      if (watched) {
        segIntact.style.width = "100%";
        segLeaks.forEach((s) => { s.style.width = "0%"; s.style.opacity = "0"; });
        unitBarReadout.textContent = "$100.00 watched · 4 handoffs intercepted pre-payout";
        unitBarReadout.style.color = "var(--emerald)";
      } else {
        segIntact.style.width = "89.5%";
        segLeaks.forEach((s, i) => { s.style.width = leakWidths[i]; s.style.opacity = "1"; });
        unitBarReadout.textContent = "$89.50 intact · $10.50 silent drag";
        unitBarReadout.style.color = "";
      }
    });
  });

  /* 7. INTERACTIVE 6-12% LEAK ESTIMATOR */
  const slider = document.getElementById("revSlider");
  const revOutput = document.getElementById("revOutput");
  const lowLeak = document.getElementById("lowLeak");
  const highLeak = document.getElementById("highLeak");
  const monthlyNote = document.getElementById("monthlyNote");
  const rangeMin = document.getElementById("rangeMin");
  const rangeMid = document.getElementById("rangeMid");
  const rangeMax = document.getElementById("rangeMax");
  const estFill = document.getElementById("estFill");
  const calcBtns = document.querySelectorAll("[data-calc-currency]");

  let calcCurrency = "USD";

  function formatUsd(m) {
    if (m < 1) return `$${Math.round(m * 1000)}K`;
    return `$${(m % 1 === 0 ? m.toFixed(0) : m.toFixed(2).replace(/0$/, ""))}M`;
  }

  function formatInr(cr) {
    if (cr < 1) return `₹${Math.round(cr * 100)}L`;
    return `₹${(cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(1).replace(/\.0$/, ""))}Cr`;
  }

  function updateEstimator() {
    const rev = Number(slider.value);
    const low = rev * 0.06;
    const high = rev * 0.12;
    const pct = ((rev - Number(slider.min)) / (Number(slider.max) - Number(slider.min))) * 100;
    estFill.style.width = `${Math.max(8, Math.min(100, pct)).toFixed(0)}%`;

    if (calcCurrency === "USD") {
      revOutput.textContent = `$${rev}M / year`;
      lowLeak.textContent = formatUsd(low);
      highLeak.textContent = formatUsd(high);
      monthlyNote.textContent = `Roughly ${formatUsd(low / 12)} to ${formatUsd(high / 12)} per month crossing between systems without a reconciliation witness. Actual recovery depends on your historical audit.`;
    } else {
      revOutput.textContent = `₹${rev}Cr / year`;
      lowLeak.textContent = formatInr(low);
      highLeak.textContent = formatInr(high);
      monthlyNote.textContent = `Roughly ${formatInr(low / 12)} to ${formatInr(high / 12)} per month crossing between systems without a reconciliation witness. Actual recovery depends on your historical audit.`;
    }
  }

  calcBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      calcCurrency = btn.dataset.calcCurrency;
      calcBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      if (calcCurrency === "USD") {
        slider.min = "3";
        slider.max = "40";
        slider.step = "1";
        slider.value = "10";
        rangeMin.textContent = "$3M";
        rangeMid.textContent = "$20M";
        rangeMax.textContent = "$40M";
      } else {
        slider.min = "20";
        slider.max = "300";
        slider.step = "5";
        slider.value = "100";
        rangeMin.textContent = "₹20Cr";
        rangeMid.textContent = "₹160Cr";
        rangeMax.textContent = "₹300Cr";
      }
      updateEstimator();
    });
  });

  slider.addEventListener("input", updateEstimator);
  updateEstimator();

  /* 8. BRIEF BUILDER & COPY BUTTONS */
  const brandInput = document.getElementById("brandInput");
  const bandSelect = document.getElementById("bandSelect");
  const mailtoBtn = document.getElementById("mailtoBtn");
  const copyBriefBtn = document.getElementById("copyBriefBtn");
  const briefStatus = document.getElementById("briefStatus");

  function buildBrief() {
    const brand = brandInput.value.trim() || "[Your Brand Name]";
    const band = bandSelect.value;
    const checks = Array.from(document.querySelectorAll('input[name="focus"]:checked')).map((el) => el.value);
    const scope = checks.length > 0 ? checks.join(", ") : "Full 4-area read-only check";
    const subject = `48-hour TS@1 diagnostic request - ${brand}`;
    const body = [
      "Hi Tailor Systems,",
      "",
      `We would like to request the free 48-hour read-only check on the last 90 days for ${brand}.`,
      `Revenue band: ${band}`,
      `Priority areas: ${scope}`,
      "",
      "Please share the cleanest export checklist to start.",
      "",
      "Best,"
    ].join("\n");
    return { subject, body };
  }

  function refreshMailto() {
    const { subject, body } = buildBrief();
    mailtoBtn.href = `mailto:audit@tailorsystems.run.place?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  [brandInput, bandSelect].forEach((el) => el.addEventListener("input", refreshMailto));
  document.querySelectorAll('input[name="focus"]').forEach((el) => el.addEventListener("change", refreshMailto));
  refreshMailto();

  copyBriefBtn.addEventListener("click", async () => {
    const { subject, body } = buildBrief();
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      briefStatus.textContent = "Brief copied. Paste into any email to audit@tailorsystems.run.place.";
      window.setTimeout(() => { briefStatus.textContent = ""; }, 2800);
    } catch {
      briefStatus.textContent = "Copy unavailable. Email audit@tailorsystems.run.place directly.";
    }
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = "Copied";
        window.setTimeout(() => { btn.textContent = orig; }, 1800);
      } catch {
        btn.textContent = "Select text";
      }
    });
  });
})();
