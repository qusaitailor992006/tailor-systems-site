(() => {
  /* Scroll progress rail */
  const rail = document.getElementById("scrollRail");
  window.addEventListener("scroll", () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    rail.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
  }, { passive: true });

  /* Front / Back office layer tabs */
  const layerBtns = document.querySelectorAll("[data-layer]");
  const layerFront = document.getElementById("layerFront");
  const layerBack = document.getElementById("layerBack");

  layerBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const showFront = btn.dataset.layer === "front";
      layerBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      layerFront.hidden = !showFront;
      layerBack.hidden = showFront;
    });
  });

  /* Activity Ribbon (Day 0 -> Day 60) */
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

  function sample(series, day) {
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
  function mapY(val) { return 162 - ((val - 86) / 16) * 134; }

  function renderRibbon() {
    const s = ribbonWatched ? watchedSeries : lossSeries;
    const pts = s.map((p) => `${mapX(p.day).toFixed(1)},${mapY(p.val).toFixed(1)}`);
    const lineD = `M ${pts.join(" L ")}`;
    ribbonBasePath.setAttribute("d", lineD);
    ribbonActivePath.setAttribute("d", lineD);
    ribbonAreaPath.setAttribute("d", `${lineD} L 600,180 L 0,180 Z`);
    ribbonAreaPath.setAttribute("fill", ribbonWatched ? "url(#gradOk)" : "url(#gradLoss)");
    ribbonCard.classList.toggle("is-watched", ribbonWatched);

    const cur = sample(s, ribbonDay);
    const cx = mapX(ribbonDay);
    const cy = mapY(cur.val);
    ribbonClipRect.setAttribute("width", String(cx));
    ribbonCursorLine.setAttribute("x1", String(cx));
    ribbonCursorLine.setAttribute("x2", String(cx));
    ribbonHalo.setAttribute("cx", String(cx));
    ribbonHalo.setAttribute("cy", String(cy));
    ribbonDot.setAttribute("cx", String(cx));
    ribbonDot.setAttribute("cy", String(cy));
    ribbonPill.style.left = `${Math.max(8, Math.min(92, (ribbonDay / 60) * 100))}%`;
    ribbonPill.textContent = `Day ${Math.round(ribbonDay)}`;
    ribbonVal.textContent = `$${cur.val.toFixed(2)}`;
    const diff = cur.val - 100;
    if (Math.abs(diff) < 0.05) {
      ribbonDelta.textContent = "0% drag";
      ribbonDelta.className = "delta-pill is-ok";
    } else {
      ribbonDelta.textContent = `-$${Math.abs(diff).toFixed(2)} drag`;
      ribbonDelta.className = "delta-pill is-loss";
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
  renderRibbon();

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

  /* Rewrite Diff */
  const diffRange = document.getElementById("diffRange");
  const diffStage = document.getElementById("diffStage");
  if (diffRange && diffStage) {
    const sync = () => diffStage.style.setProperty("--split", `${diffRange.value}%`);
    diffRange.addEventListener("input", sync);
    sync();
  }

  /* Exposure Calculator (USD / GBP / EUR only) */
  const symbols = { USD: "$", GBP: "£", EUR: "€" };
  let currency = "USD";
  const slider = document.getElementById("revSlider");
  const revOutput = document.getElementById("revOutput");
  const lowLeak = document.getElementById("lowLeak");
  const highLeak = document.getElementById("highLeak");
  const monthlyNote = document.getElementById("monthlyNote");
  const rangeMin = document.getElementById("rangeMin");
  const rangeMid = document.getElementById("rangeMid");
  const rangeMax = document.getElementById("rangeMax");

  function fmt(m) {
    const sym = symbols[currency];
    if (m < 1) return `${sym}${Math.round(m * 1000)}K`;
    return `${sym}${(m % 1 === 0 ? m.toFixed(0) : m.toFixed(2).replace(/0$/, ""))}M`;
  }

  function updateCalc() {
    const rev = Number(slider.value);
    const sym = symbols[currency];
    const low = rev * 0.06;
    const high = rev * 0.12;
    revOutput.textContent = `${sym}${rev}M / year`;
    rangeMin.textContent = `${sym}5M`;
    rangeMid.textContent = `${sym}20M`;
    rangeMax.textContent = `${sym}40M`;
    lowLeak.textContent = fmt(low);
    highLeak.textContent = fmt(high);
    monthlyNote.textContent = `Roughly ${fmt(low / 12)} to ${fmt(high / 12)} per month crossing between systems without an automated check. Actual impact varies by brand history.`;
  }

  document.querySelectorAll("[data-currency]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currency = btn.dataset.currency;
      document.querySelectorAll("[data-currency]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      updateCalc();
    });
  });
  slider.addEventListener("input", updateCalc);
  updateCalc();

  /* Private Request Email Draft */
  const brandInput = document.getElementById("brandInput");
  const regionSelect = document.getElementById("regionSelect");
  const bandSelect = document.getElementById("bandSelect");
  const mailtoBtn = document.getElementById("mailtoBtn");
  const copyBriefBtn = document.getElementById("copyBriefBtn");
  const briefStatus = document.getElementById("briefStatus");

  function buildNote() {
    const brand = brandInput.value.trim() || "[Brand Name]";
    const subject = `Private TS@1 look - ${brand}`;
    const body = [
      "Hi Tailor Systems,",
      "",
      `We would like a private walkthrough of TS@1 for ${brand}.`,
      `Primary market: ${regionSelect.value}`,
      `Revenue band: ${bandSelect.value}`,
      "",
      "Let us know a good time for a brief call.",
      "",
      "Best,"
    ].join("\n");
    return { subject, body };
  }

  function refreshMailto() {
    const { subject, body } = buildNote();
    mailtoBtn.href = `mailto:audit@tailorsystems.run.place?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  [brandInput, regionSelect, bandSelect].forEach((el) => el.addEventListener("input", refreshMailto));
  refreshMailto();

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
