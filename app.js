(() => {
  const heroTotal = document.getElementById("heroTotalFigure");
  const heroBtns = document.querySelectorAll("[data-hero-currency]");

  heroBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const currency = btn.dataset.heroCurrency;
      heroBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      heroTotal.textContent = currency === "INR" ? "₹6Cr – ₹12Cr" : "$600K – $1.2M";
    });
  });

  const timeline = document.getElementById("orderTimeline");
  const traceBtns = document.querySelectorAll("[data-trace-mode]");

  traceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const watched = btn.dataset.traceMode === "watched";
      traceBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      timeline.classList.toggle("is-watched", watched);
      timeline.querySelectorAll(".state-unwatched").forEach((el) => {
        el.hidden = watched;
      });
      timeline.querySelectorAll(".state-watched").forEach((el) => {
        el.hidden = !watched;
      });
    });
  });

  const slider = document.getElementById("revSlider");
  const revOutput = document.getElementById("revOutput");
  const lowLeak = document.getElementById("lowLeak");
  const highLeak = document.getElementById("highLeak");
  const monthlyNote = document.getElementById("monthlyNote");
  const rangeMin = document.getElementById("rangeMin");
  const rangeMid = document.getElementById("rangeMid");
  const rangeMax = document.getElementById("rangeMax");
  const calcBtns = document.querySelectorAll("[data-calc-currency]");

  let calcCurrency = "USD";

  function formatUsd(millions) {
    if (millions < 1) {
      return `$${Math.round(millions * 1000)}K`;
    }
    const rounded = millions % 1 === 0 ? millions.toFixed(0) : millions.toFixed(2).replace(/0$/, "");
    return `$${rounded}M`;
  }

  function formatInr(crores) {
    if (crores < 1) {
      return `₹${Math.round(crores * 100)}L`;
    }
    const rounded = crores % 1 === 0 ? crores.toFixed(0) : crores.toFixed(1).replace(/\.0$/, "");
    return `₹${rounded}Cr`;
  }

  function updateEstimator() {
    const rev = Number(slider.value);
    const low = rev * 0.06;
    const high = rev * 0.12;
    const lowMo = low / 12;
    const highMo = high / 12;

    if (calcCurrency === "USD") {
      revOutput.textContent = `$${rev}M / year`;
      lowLeak.textContent = formatUsd(low);
      highLeak.textContent = formatUsd(high);
      monthlyNote.textContent = `That is roughly ${formatUsd(lowMo)} to ${formatUsd(highMo)} per month crossing between systems without a reconciliation witness. Actual recovery depends on your brand's historical audit.`;
    } else {
      revOutput.textContent = `₹${rev}Cr / year`;
      lowLeak.textContent = formatInr(low);
      highLeak.textContent = formatInr(high);
      monthlyNote.textContent = `That is roughly ${formatInr(lowMo)} to ${formatInr(highMo)} per month crossing between systems without a reconciliation witness. Actual recovery depends on your brand's historical audit.`;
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
    const subject = `48-hour TS@1 diagnostic request — ${brand}`;
    const body = [
      "Hi Tailor Systems,",
      "",
      `We would like to request the free 48-hour read-only check on the last 90 days for ${brand}.`,
      `Revenue band: ${band}`,
      `Priority areas: ${scope}`,
      "",
      "Let us know the cleanest export checklist to start.",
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

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      briefStatus.textContent = okMsg;
      window.setTimeout(() => {
        if (briefStatus.textContent === okMsg) briefStatus.textContent = "";
      }, 2800);
    } catch {
      briefStatus.textContent = "Copy unavailable in this browser. Email audit@tailorsystems.run.place directly.";
    }
  }

  copyBriefBtn.addEventListener("click", () => {
    const { subject, body } = buildBrief();
    copyText(`Subject: ${subject}\n\n${body}`, "Brief copied. Paste into any email to audit@tailorsystems.run.place.");
  });

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(val);
        btn.textContent = "Copied";
        window.setTimeout(() => { btn.textContent = orig; }, 1800);
      } catch {
        btn.textContent = "Select text";
      }
    });
  });
})();
