(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Animated Living Black Background (Topography + Flowing Emerald/White Threads) */
  const canvas = document.getElementById("bgCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1;
    let mx = 0.5, my = 0.35;
    let scrollNorm = 0;
    const isMobile = () => window.innerWidth < 720;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.8);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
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
    window.addEventListener("scroll", () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollNorm = Math.min(1, window.scrollY / max);
    }, { passive: true });

    let t = 0;
    function draw() {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, w, h);

      /* Subtle architectural emerald grid */
      const gridStep = isMobile() ? 64 : 88;
      ctx.strokeStyle = "rgba(16, 185, 129, 0.055)";
      ctx.lineWidth = 1;
      const offsetY = (scrollNorm * gridStep * 2) % gridStep;
      for (let x = 0; x < w; x += gridStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = -offsetY; y < h; y += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      /* Flowing white + emerald topographic threads */
      const lines = isMobile() ? 9 : 15;
      const stepX = isMobile() ? 24 : 20;
      for (let i = 0; i < lines; i++) {
        const isEmerald = i % 3 !== 0;
        const baseY = (i / (lines - 1)) * (h * 1.08) - h * 0.04;
        const phase = t * 0.55 + i * 0.42 + scrollNorm * 3.8;
        ctx.beginPath();
        for (let x = 0; x <= w + stepX; x += stepX) {
          const xn = x / Math.max(1, w);
          const pull = Math.exp(-Math.pow((xn - mx) * 3.2, 2)) * ((my - 0.5) * 44);
          const y =
            baseY +
            Math.sin(xn * 4.4 + phase) * 28 +
            Math.cos(xn * 2.1 - phase * 0.65) * 18 +
            pull;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isEmerald
          ? `rgba(16, 185, 129, ${(0.1 + (i % 4) * 0.035).toFixed(3)})`
          : `rgba(255, 255, 255, 0.065)`;
        ctx.lineWidth = isEmerald && i % 4 === 1 ? 1.5 : 1;
        ctx.stroke();
      }

      /* Soft floating 7-accent signal particles */
      const dots = isMobile() ? 7 : 18;
      for (let j = 0; j < dots; j++) {
        const px = ((j * 173.3 + t * (9 + (j % 4) * 3)) % (w + 80)) - 40;
        const py = ((j * 97.1 + Math.sin(t * 0.5 + j) * 40 + scrollNorm * 220) % (h + 80)) - 40;
        ctx.beginPath();
        ctx.arc(px, py, j % 3 === 0 ? 2.4 : 1.7, 0, Math.PI * 2);
        ctx.fillStyle = j % 3 === 0 ? "rgba(255, 255, 255, 0.34)" : "rgba(16, 185, 129, 0.42)";
        ctx.fill();
      }

      if (!reducedMotion) {
        t += 0.012;
        window.requestAnimationFrame(draw);
      }
    }
    draw();
  }

  /* 2. Top Scroll Progress Rail */
  const rail = document.getElementById("scrollRail");
  if (rail) {
    const syncRail = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      rail.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
    };
    window.addEventListener("scroll", syncRail, { passive: true });
    syncRail();
  }

  /* 3. Mobile Drawer Menu */
  const menuBtn = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileDrawer");
  const drawerClose = document.getElementById("drawerClose");
  function setDrawer(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => setDrawer(!drawer.classList.contains("is-open")));
    if (drawerClose) drawerClose.addEventListener("click", () => setDrawer(false));
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });
  }

  /* 4. IntersectionObserver Scroll Reveals */
  const reveals = document.querySelectorAll("[data-reveal]");
  if (reveals.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -12px 0px" });
    reveals.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96) el.classList.add("is-in");
      else io.observe(el);
    });
  }

  /* 5. Cursor Spotlight Sheen */
  document.querySelectorAll("[data-spotlight]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  });

  /* 6. Animated Stat Counters */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const prefix = el.dataset.prefix || "";
        const suffix = el.dataset.suffix || "";
        const dur = reducedMotion ? 0 : 900;
        const start = performance.now();
        function tick(now) {
          const p = dur === 0 ? 1 : Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach((el) => cio.observe(el));
  }

  /* 7. Scrollytelling PPT Deck inside Website (index.html) */
  const pptTrack = document.getElementById("pptTrack");
  const pptShell = document.getElementById("pptShell");
  if (pptTrack && pptShell) {
    const slides = Array.from(pptShell.querySelectorAll(".ppt-slide"));
    const stepBtns = Array.from(pptShell.querySelectorAll(".ppt-step-btn"));
    const slideLabel = document.getElementById("pptSlideLabel");
    const progressLine = document.getElementById("pptProgressLine");
    const prevBtn = document.getElementById("pptPrev");
    const nextBtn = document.getElementById("pptNext");
    const fsBtn = document.getElementById("pptFullscreen");
    const total = slides.length;
    let activeIdx = 0;

    function applySlide(idx) {
      const clamped = Math.max(0, Math.min(total - 1, idx));
      activeIdx = clamped;
      slides.forEach((s, i) => {
        s.classList.toggle("is-active", i === clamped);
        s.classList.toggle("is-past", i < clamped);
        s.setAttribute("aria-hidden", String(i !== clamped));
      });
      stepBtns.forEach((b, i) => {
        b.classList.toggle("is-active", i === clamped);
        b.setAttribute("aria-current", i === clamped ? "step" : "false");
      });
      if (slideLabel) slideLabel.textContent = slides[clamped].dataset.title || `Slide ${clamped + 1} / ${total}`;
      if (progressLine) progressLine.style.width = `${((clamped + 1) / total) * 100}%`;
    }

    function syncFromScroll() {
      if (pptShell.classList.contains("is-fullscreen")) return;
      const r = pptTrack.getBoundingClientRect();
      const scrollable = Math.max(1, pptTrack.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -r.top / scrollable));
      const idx = Math.min(total - 1, Math.floor(progress * total));
      if (idx !== activeIdx) applySlide(idx);
    }

    function scrollToSlide(idx) {
      const targetIdx = Math.max(0, Math.min(total - 1, idx));
      if (pptShell.classList.contains("is-fullscreen")) {
        applySlide(targetIdx);
        return;
      }
      const trackTop = pptTrack.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, pptTrack.offsetHeight - window.innerHeight);
      const targetY = trackTop + ((targetIdx + 0.15) / total) * scrollable;
      window.scrollTo({ top: targetY, behavior: reducedMotion ? "auto" : "smooth" });
      applySlide(targetIdx);
    }

    window.addEventListener("scroll", syncFromScroll, { passive: true });
    stepBtns.forEach((b, i) => b.addEventListener("click", () => scrollToSlide(i)));
    if (prevBtn) prevBtn.addEventListener("click", () => scrollToSlide(activeIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => scrollToSlide(activeIdx + 1));
    if (fsBtn) {
      fsBtn.addEventListener("click", () => {
        const fs = pptShell.classList.toggle("is-fullscreen");
        document.body.classList.toggle("is-presenting", fs);
        fsBtn.textContent = fs ? "Exit PPT" : "Present";
        document.body.style.overflow = fs ? "hidden" : "";
      });
    }
    window.addEventListener("keydown", (e) => {
      if (!pptShell.classList.contains("is-fullscreen")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") applySlide(activeIdx + 1);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") applySlide(activeIdx - 1);
      if (e.key === "Escape") {
        pptShell.classList.remove("is-fullscreen");
        document.body.classList.remove("is-presenting");
        if (fsBtn) fsBtn.textContent = "Present";
        document.body.style.overflow = "";
      }
    });
    applySlide(0);
    syncFromScroll();
  }

  /* 8. System Stack Node Map (system.html) */
  const stackNodes = document.querySelectorAll("[data-stack-detail]");
  const stackDetailTitle = document.getElementById("stackDetailTitle");
  const stackDetailText = document.getElementById("stackDetailText");
  if (stackNodes.length && stackDetailTitle && stackDetailText) {
    stackNodes.forEach((node) => {
      node.addEventListener("click", () => {
        stackNodes.forEach((n) => n.classList.remove("is-selected"));
        node.classList.add("is-selected");
        stackDetailTitle.textContent = node.dataset.stackTitle || node.textContent.trim();
        stackDetailText.textContent = node.dataset.stackDetail;
      });
    });
  }

  /* 9. Activity Ribbon (lab.html) */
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

    let ribbonWatched = false;
    let ribbonDay = 60;
    const mapX = (d) => (d / 60) * 600;
    const mapY = (v) => 162 - ((v - 86) / 16) * 134;

    function sample(series, day) {
      if (day <= series[0].day) return series[0];
      for (let i = 0; i < series.length - 1; i++) {
        const a = series[i], b = series[i + 1];
        if (day >= a.day && day <= b.day) {
          const t = (day - a.day) / Math.max(1, b.day - a.day);
          return { day, val: a.val + (b.val - a.val) * t, label: t < 0.5 ? a.label : b.label };
        }
      }
      return series[series.length - 1];
    }

    function renderRibbon() {
      const s = ribbonWatched ? watchedSeries : lossSeries;
      const pts = s.map((p) => `${mapX(p.day).toFixed(1)},${mapY(p.val).toFixed(1)}`);
      const lineD = `M ${pts.join(" L ")}`;
      ribbonBasePath.setAttribute("d", lineD);
      ribbonActivePath.setAttribute("d", lineD);
      ribbonAreaPath.setAttribute("d", `${lineD} L 600,180 L 0,180 Z`);
      ribbonAreaPath.setAttribute("fill", ribbonWatched ? "url(#gradOk)" : "url(#gradDrag)");
      ribbonCard.classList.toggle("is-watched", ribbonWatched);

      const cur = sample(s, ribbonDay);
      const cx = mapX(ribbonDay), cy = mapY(cur.val);
      ribbonClipRect.setAttribute("width", String(cx));
      ribbonCursorLine.setAttribute("x1", String(cx));
      ribbonCursorLine.setAttribute("x2", String(cx));
      ribbonHalo.setAttribute("cx", String(cx));
      ribbonHalo.setAttribute("cy", String(cy));
      ribbonDot.setAttribute("cx", String(cx));
      ribbonDot.setAttribute("cy", String(cy));
      ribbonPill.style.left = `${Math.max(9, Math.min(91, (ribbonDay / 60) * 100))}%`;
      ribbonPill.textContent = `Day ${Math.round(ribbonDay)}`;
      ribbonVal.textContent = `$${cur.val.toFixed(2)}`;
      const diff = cur.val - 100;
      if (Math.abs(diff) < 0.05) {
        ribbonDelta.textContent = "0% drag";
        ribbonDelta.className = "delta-pill is-ok";
      } else {
        ribbonDelta.textContent = `-$${Math.abs(diff).toFixed(2)} drag`;
        ribbonDelta.className = "delta-pill is-drag";
      }
      ribbonNote.textContent = cur.label;
      ribbonChart.setAttribute("aria-valuenow", String(Math.round(ribbonDay)));
    }

    function scrub(x) {
      const r = ribbonChart.getBoundingClientRect();
      ribbonDay = Math.max(0, Math.min(1, (x - r.left) / Math.max(1, r.width))) * 60;
      renderRibbon();
    }
    let dragging = false;
    ribbonChart.addEventListener("pointerdown", (e) => { dragging = true; scrub(e.clientX); });
    window.addEventListener("pointermove", (e) => { if (dragging) scrub(e.clientX); }, { passive: true });
    window.addEventListener("pointerup", () => { dragging = false; });
    ribbonChart.addEventListener("pointermove", (e) => { if (!dragging) scrub(e.clientX); }, { passive: true });
    ribbonChart.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { ribbonDay = Math.max(0, ribbonDay - 3); renderRibbon(); }
      if (e.key === "ArrowRight") { ribbonDay = Math.min(60, ribbonDay + 3); renderRibbon(); }
    });
    traceBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        ribbonWatched = btn.dataset.traceMode === "watched";
        traceBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderRibbon();
      });
    });
    renderRibbon();
  }

  /* 10. Invoice Rewrite Diff (lab.html) */
  const diffRange = document.getElementById("diffRange");
  const diffStage = document.getElementById("diffStage");
  if (diffRange && diffStage) {
    const sync = () => diffStage.style.setProperty("--split", `${diffRange.value}%`);
    diffRange.addEventListener("input", sync);
    sync();
  }

  /* 11. Cart Recovery Mode Toggle (lab.html) */
  const recoveryBtns = document.querySelectorAll("[data-recovery]");
  const recoveryMsg = document.getElementById("recoveryMsg");
  const recoveryMeta = document.getElementById("recoveryMeta");
  if (recoveryBtns.length && recoveryMsg && recoveryMeta) {
    recoveryBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const isSmart = btn.dataset.recovery === "smart";
        recoveryBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        if (isSmart) {
          recoveryMsg.className = "chat-bubble is-agent";
          recoveryMsg.textContent = "Still eyeing the Slate Low in UK 9? Pairs cleanly with relaxed charcoal denim — only 3 pairs left before restock. Want me to hold one for 20 min?";
          recoveryMeta.textContent = "Intent score: 9.1 / 10 · Zero discount burned · Benchmark WhatsApp recovery band: 5–15% (top tier 15–22%)";
        } else {
          recoveryMsg.className = "chat-bubble is-user";
          recoveryMsg.textContent = "COME BACK! Use code SAVE15 for 15% off your cart before midnight. Don't miss out!!";
          recoveryMeta.textContent = "Generic blast · Erodes gross margin · Typical email recovery band: 1–3%";
        }
      });
    });
  }

  /* 12. Exposure Calculator (exposure.html) */
  const slider = document.getElementById("revSlider");
  if (slider) {
    const symbols = { USD: "$", GBP: "£", EUR: "€" };
    let currency = "USD";
    const revOutput = document.getElementById("revOutput");
    const lowLeak = document.getElementById("lowLeak");
    const highLeak = document.getElementById("highLeak");
    const monthlyNote = document.getElementById("monthlyNote");
    const rangeMin = document.getElementById("rangeMin");
    const rangeMid = document.getElementById("rangeMid");
    const rangeMax = document.getElementById("rangeMax");

    const fmt = (m) => {
      const sym = symbols[currency];
      if (m < 1) return `${sym}${Math.round(m * 1000)}K`;
      return `${sym}${(m % 1 === 0 ? m.toFixed(0) : m.toFixed(2).replace(/0$/, ""))}M`;
    };
    const update = () => {
      const rev = Number(slider.value);
      const sym = symbols[currency];
      const low = rev * 0.06, high = rev * 0.12;
      revOutput.textContent = `${sym}${rev}M / year`;
      rangeMin.textContent = `${sym}5M`;
      rangeMid.textContent = `${sym}20M`;
      rangeMax.textContent = `${sym}40M`;
      lowLeak.textContent = fmt(low);
      highLeak.textContent = fmt(high);
      monthlyNote.textContent = `Roughly ${fmt(low / 12)} to ${fmt(high / 12)} per month crossing between systems without an automated check.`;
    };
    document.querySelectorAll("[data-currency]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currency = btn.dataset.currency;
        document.querySelectorAll("[data-currency]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        update();
      });
    });
    slider.addEventListener("input", update);
    update();
  }

  /* 13. Private Request Brief Builder (contact.html) */
  const brandInput = document.getElementById("brandInput");
  if (brandInput) {
    const regionSelect = document.getElementById("regionSelect");
    const bandSelect = document.getElementById("bandSelect");
    const mailtoBtn = document.getElementById("mailtoBtn");
    const copyBriefBtn = document.getElementById("copyBriefBtn");
    const briefStatus = document.getElementById("briefStatus");

    const buildNote = () => {
      const brand = brandInput.value.trim() || "[Brand Name]";
      return {
        subject: `Private TS@1 look - ${brand}`,
        body: [
          "Hi Tailor Systems,",
          "",
          `We would like a private walkthrough of TS@1 for ${brand}.`,
          `Primary market: ${regionSelect.value}`,
          `Revenue band: ${bandSelect.value}`,
          "",
          "Let us know a good time for a brief call.",
          "",
          "Best,"
        ].join("\n")
      };
    };
    const refresh = () => {
      const { subject, body } = buildNote();
      mailtoBtn.href = `mailto:audit@tailorsystems.run.place?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };
    [brandInput, regionSelect, bandSelect].forEach((el) => el.addEventListener("input", refresh));
    refresh();
    if (copyBriefBtn) {
      copyBriefBtn.addEventListener("click", async () => {
        const { subject, body } = buildNote();
        try {
          await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
          briefStatus.textContent = "Note copied. Send to audit@tailorsystems.run.place.";
          window.setTimeout(() => { briefStatus.textContent = ""; }, 2800);
        } catch {
          briefStatus.textContent = "Copy unavailable. Email audit@tailorsystems.run.place directly.";
        }
      });
    }
  }

  /* Global Copy Buttons */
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
