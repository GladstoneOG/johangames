/**
 * ============================================================================
 * GLADSTONEOG // TOYBOX TURNTABLE PORTAL CONTROLLER
 * ============================================================================
 * - Choreographed 4-Agent From-Scratch Build Sequence (every element built
 *   individually with selection marquees, live pixel dimensions, per-word
 *   hero reveal, staggered cartridge orbit-in, musical scrubber wave & Skip)
 * - Real-time Gooey SVG Metaball Liquid Cursor Reveal directly ON the active
 *   cartridge artwork (melting the Toybox Cover to expose the Secret Core!)
 * ============================================================================
 */

(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const PLAY_ARROW_SVG = `<svg class="play-arrow-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5.5 17.8Q8.6 11.4 16.4 7.6" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" /><path d="M9.6 5.8L17.8 6.4L17.2 14.6" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" /></svg>`;
  const allGames = Array.isArray(window.GAMES) ? window.GAMES : [];
  const meta = window.PORTAL_META || {};
  const audio = window.ToyboxAudio;
  const liquid = window.ToyboxLiquid;
  const carousel = window.ToyboxCarousel;

  // DOM Elements
  const liquidCanvas = document.getElementById("liquidCanvas");
  const confettiCanvas = document.getElementById("confettiCanvas");
  const xrayOverlay = document.getElementById("xrayOverlay");
  const xrayBlobGroup = document.getElementById("xrayBlobGroup");

  const agentGrid = document.getElementById("agentGrid");
  const agentArt = document.getElementById("agentArt");
  const agentRing = document.getElementById("agentRing");
  const agentSfx = document.getElementById("agentSfx");
  const agentMarquee = document.getElementById("agentMarquee");
  const agentMarqueeDim = document.getElementById("agentMarqueeDim");
  const buildHud = document.getElementById("buildHud");
  const buildHudText = document.getElementById("buildHudText");
  const skipBuildBtn = document.getElementById("skipBuildBtn");

  const brandToggle = document.getElementById("brandToggle");
  const brandBadge = document.getElementById("brandBadge");
  const brandName = document.getElementById("brandName");
  const liveCountLabel = document.getElementById("liveCountLabel");

  const countAll = document.getElementById("countAll");
  const countVersus = document.getElementById("countVersus");
  const countCoop = document.getElementById("countCoop");

  const openCmdBtn = document.getElementById("openCmdBtn");
  const openGridBtn = document.getElementById("openGridBtn");
  const replayIntroBtn = document.getElementById("replayIntroBtn");
  const audioToggleBtn = document.getElementById("audioToggleBtn");
  const audioToggleLabel = document.getElementById("audioToggleLabel");

  const turntableStage = document.getElementById("turntableStage");
  const turntableRing = document.getElementById("turntableRing");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  const liveKeycaps = document.getElementById("liveKeycaps");
  const spinRandomBtn = document.getElementById("spinRandomBtn");
  const copyActiveBtn = document.getElementById("copyActiveBtn");
  const inspectActiveBtn = document.getElementById("inspectActiveBtn");
  const launchActiveBtn = document.getElementById("launchActiveBtn");
  const launchActiveLabel = document.getElementById("launchActiveLabel");
  const scrubberStrip = document.getElementById("scrubberStrip");

  const specModal = document.getElementById("specModal");
  const specModalHead = document.getElementById("specModalHead");
  const specModalKicker = document.getElementById("specModalKicker");
  const specModalTitle = document.getElementById("specModalTitle");
  const specModalBody = document.getElementById("specModalBody");
  const closeSpecBtn = document.getElementById("closeSpecBtn");

  const gridModal = document.getElementById("gridModal");
  const allGamesGrid = document.getElementById("allGamesGrid");
  const closeGridBtn = document.getElementById("closeGridBtn");

  const cmdModal = document.getElementById("cmdModal");
  const cmdInput = document.getElementById("cmdInput");
  const cmdList = document.getElementById("cmdList");
  const closeCmdBtn = document.getElementById("closeCmdBtn");

  const portalToast = document.getElementById("portalToast");

  let activeFilter = "all";
  let filteredGames = [...allGames];
  let activeGame = allGames[0] || null;
  let toastTimer = null;
  let showingAltBrand = false;
  let buildTimers = [];
  let isBuilding = false;
  let buildRects = new WeakMap();

  // Unified Screen-Space Cartridge Liquid Mask State (carries smoothly across cards!)
  // cartTrail[0] = persistent stationary cursor anchor, cartTrail[1..9] = motion wake
  const CART_BLOBS = 10;
  const cartTrail = Array.from({ length: CART_BLOBS }, () => ({ x: -9999, y: -9999, r: 0, targetR: 0 }));
  let cartTrailHead = 1;
  let cartPointerInside = false;
  let cartPointerX = -9999;
  let cartPointerY = -9999;
  let lastCartMoveX = -9999;
  let lastCartMoveY = -9999;
  let cartLiquidEntries = [];
  let xrayCircles = [];
  let cartLiquidRaf = null;
  let isReducedMotion = false;

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function matchesFilter(game, filter) {
    if (filter === "all") return true;
    if (Array.isArray(game.category)) return game.category.includes(filter);
    return game.category === filter;
  }

  function showToast(msg) {
    if (!portalToast) return;
    portalToast.textContent = msg;
    portalToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => portalToast.classList.remove("is-visible"), 2200);
  }

  function copyToClipboard(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => {
          if (audio) audio.copy();
          showToast(`COPIED ${label} LINK`);
        },
        () => fallbackCopy(text, label)
      );
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      if (audio) audio.copy();
      showToast(`COPIED ${label} LINK`);
    } catch (_) {
      showToast(text);
    }
  }

  /* --------------------------------------------------------------------------
     UNIFIED SCREEN-SPACE GOOEY LIQUID X-RAY ACROSS ALL ELEMENTS & CARTRIDGES
     (Inverts buttons, fonts, lines, boxes + reveals cartridge blueprints seamlessly)
     -------------------------------------------------------------------------- */
  function initXrayOverlay() {
    if (!xrayOverlay || !xrayBlobGroup) return;
    xrayBlobGroup.innerHTML = "";
    xrayCircles = [];
    for (let i = 0; i < CART_BLOBS; i++) {
      const c = document.createElementNS(SVG_NS, "circle");
      c.setAttribute("cx", "0");
      c.setAttribute("cy", "0");
      c.setAttribute("r", "0");
      c.setAttribute("fill", "#FFFFFF");
      c.style.display = "none";
      xrayBlobGroup.appendChild(c);
      xrayCircles.push(c);
    }
    syncXrayViewBox();
  }

  function syncXrayViewBox() {
    if (!xrayOverlay) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    xrayOverlay.setAttribute("viewBox", `0 0 ${w} ${h}`);
  }

  function clearCardLiquidEntry(entry) {
    if (!entry) return;
    for (let i = 0; i < entry.circles.length; i++) {
      entry.circles[i].setAttribute("r", "0");
      entry.circles[i].style.display = "none";
    }
    if (entry.rimCircle) entry.rimCircle.style.opacity = "0";
    if (entry.secretLayer) entry.secretLayer.classList.remove("is-liquid-active");
    entry.wasActive = false;
  }

  function clearAllCartLiquid() {
    cartTrail.forEach((b) => {
      b.r = 0;
      b.targetR = 0;
    });
    cartLiquidEntries.forEach(clearCardLiquidEntry);
  }

  function emitCartWakeBlob(x, y, targetR = 39) {
    const b = cartTrail[cartTrailHead];
    cartTrailHead = cartTrailHead >= CART_BLOBS - 1 ? 1 : cartTrailHead + 1;
    b.x = x;
    b.y = y;
    b.targetR = targetR;
    b.r = Math.max(b.r, 14);
  }

  function stepCartLiquid(now) {
    cartLiquidRaf = null;
    if (document.hidden || isReducedMotion) return;
    const t = now || performance.now();

    let wakeAlive = false;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let hasVisibleBlob = false;

    for (let i = 0; i < cartTrail.length; i++) {
      const b = cartTrail[i];
      if (i === 0) {
        if (cartPointerInside) {
          b.x += (cartPointerX - b.x) * 0.42;
          b.y += (cartPointerY - b.y) * 0.42;
          const breathR = 42 + Math.sin(t * 0.0038) * 2.2;
          b.targetR = breathR;
          b.r += (breathR - b.r) * 0.28;
        } else {
          b.targetR = 0;
          b.r *= 0.82;
        }
      } else {
        if (b.targetR > 0.5) {
          b.r += (b.targetR - b.r) * 0.34;
          b.targetR *= 0.925;
        } else {
          b.targetR = 0;
          b.r *= 0.84;
        }
        if (b.r > 0.8) wakeAlive = true;
      }

      if (xrayCircles[i]) {
        if (b.r > 0.8) {
          xrayCircles[i].style.display = "";
          xrayCircles[i].setAttribute("cx", b.x.toFixed(1));
          xrayCircles[i].setAttribute("cy", b.y.toFixed(1));
          xrayCircles[i].setAttribute("r", b.r.toFixed(1));
        } else {
          xrayCircles[i].setAttribute("r", "0");
          xrayCircles[i].style.display = "none";
        }
      }

      if (b.r > 0.8) {
        hasVisibleBlob = true;
        if (b.x - b.r < minX) minX = b.x - b.r;
        if (b.y - b.r < minY) minY = b.y - b.r;
        if (b.x + b.r > maxX) maxX = b.x + b.r;
        if (b.y + b.r > maxY) maxY = b.y + b.r;
      }
    }

    let anyCardActive = false;
    const pad = 16;

    for (let eIdx = 0; eIdx < cartLiquidEntries.length; eIdx++) {
      const entry = cartLiquidEntries[eIdx];
      if (!entry.artWrap || !entry.card.isConnected || entry.card.style.visibility === "hidden" || !hasVisibleBlob) {
        if (entry.wasActive) clearCardLiquidEntry(entry);
        continue;
      }

      const rect = entry.artWrap.getBoundingClientRect();
      if (
        rect.width <= 0 ||
        rect.height <= 0 ||
        maxX < rect.left - pad ||
        minX > rect.right + pad ||
        maxY < rect.top - pad ||
        minY > rect.bottom + pad
      ) {
        if (entry.wasActive) clearCardLiquidEntry(entry);
        continue;
      }

      const secretEl = entry.secretLayer || entry.artWrap;
      const secretRect = secretEl.getBoundingClientRect();
      const localW = secretEl.offsetWidth || secretRect.width;
      const localH = secretEl.offsetHeight || secretRect.height;
      const msx = localW / Math.max(1, secretRect.width);
      const msy = localH / Math.max(1, secretRect.height);
      const msAvg = (msx + msy) * 0.5;
      let cardHasOverlap = false;

      for (let i = 0; i < entry.circles.length && i < cartTrail.length; i++) {
        const b = cartTrail[i];
        const c = entry.circles[i];
        if (b.r <= 0.8) {
          c.setAttribute("r", "0");
          c.style.display = "none";
          continue;
        }
        const mx = (b.x - secretRect.left) * msx;
        const my = (b.y - secretRect.top) * msy;
        const mr = b.r * msAvg;

        if (mx + mr > -14 && mx - mr < localW + 14 && my + mr > -14 && my - mr < localH + 14) {
          c.style.display = "";
          c.setAttribute("cx", mx.toFixed(1));
          c.setAttribute("cy", my.toFixed(1));
          c.setAttribute("r", mr.toFixed(1));
          if (mr > 1.2) cardHasOverlap = true;
        } else {
          c.setAttribute("r", "0");
          c.style.display = "none";
        }
      }

      if (entry.rimCircle) {
        const sx = 360 / rect.width;
        const sy = 160 / rect.height;
        const sAvg = (sx + sy) * 0.5;
        const lead = cartTrail[0];
        const lvx = (lead.x - rect.left) * sx;
        const lvy = (lead.y - rect.top) * sy;
        const lvr = lead.r * sAvg;
        if (
          lead.r > 4 &&
          lvx + lvr > -4 &&
          lvx - lvr < 364 &&
          lvy + lvr > -4 &&
          lvy - lvr < 164
        ) {
          entry.rimCircle.setAttribute("cx", lvx.toFixed(1));
          entry.rimCircle.setAttribute("cy", lvy.toFixed(1));
          entry.rimCircle.setAttribute("r", (lvr * 0.92).toFixed(1));
          entry.rimCircle.style.opacity = Math.min(0.85, lead.r / 38).toFixed(2);
        } else {
          entry.rimCircle.style.opacity = "0";
        }
      }

      if (entry.secretLayer) {
        entry.secretLayer.classList.toggle("is-liquid-active", cardHasOverlap);
      }

      entry.wasActive = cardHasOverlap;
      if (cardHasOverlap) anyCardActive = true;
    }

    if (cartPointerInside || anyCardActive || wakeAlive || hasVisibleBlob) {
      cartLiquidRaf = requestAnimationFrame(stepCartLiquid);
    }
  }

  function handleCartPointerMove(e) {
    if (isReducedMotion) return;
    const x = e.clientX;
    const y = e.clientY;

    if (!cartPointerInside || cartTrail[0].r < 2) {
      cartTrail[0].x = x;
      cartTrail[0].y = y;
      cartTrail[0].r = Math.max(cartTrail[0].r, 18);
      lastCartMoveX = x;
      lastCartMoveY = y;
    }

    const dx = x - lastCartMoveX;
    const dy = y - lastCartMoveY;
    const dist = Math.hypot(dx, dy);

    // Bridge fast swipes with intermediate blobs so the liquid trail carries smoothly across cards
    if (dist > 26) {
      const steps = Math.min(3, Math.floor(dist / 24));
      for (let s = 1; s < steps; s++) {
        const ratio = s / steps;
        emitCartWakeBlob(lastCartMoveX + dx * ratio, lastCartMoveY + dy * ratio, 36);
      }
    }

    cartPointerInside = true;
    cartPointerX = x;
    cartPointerY = y;
    lastCartMoveX = x;
    lastCartMoveY = y;

    emitCartWakeBlob(x, y, 39);

    if (!cartLiquidRaf) {
      cartLiquidRaf = requestAnimationFrame(stepCartLiquid);
    }
  }

  /* --------------------------------------------------------------------------
     CHOREOGRAPHED 4-AGENT FROM-SCRATCH BUILD ENGINE
     -------------------------------------------------------------------------- */
  function clearBuildTimers() {
    buildTimers.forEach((t) => clearTimeout(t));
    buildTimers = [];
  }

  function schedule(ms, fn) {
    buildTimers.push(setTimeout(fn, ms));
  }

  function moveAgent(agentEl, x, y, show = true, tap = false) {
    if (!agentEl) return;
    agentEl.classList.toggle("is-live", show);
    // Offset by (-3, -2) so the SVG pointer tip aligns cleanly with (x, y)
    agentEl.style.transform = `translate3d(${Math.round(x - 3)}px, ${Math.round(y - 2)}px, 0)`;
    if (tap) {
      agentEl.classList.add("is-tapping");
      schedule(120, () => agentEl.classList.remove("is-tapping"));
    }
  }

  function getRestingRect(el) {
    if (!el) return null;
    const cached = buildRects.get(el);
    if (cached && cached.width > 0 && cached.height > 0) {
      return {
        left: cached.left - window.scrollX,
        top: cached.top - window.scrollY,
        width: cached.width,
        height: cached.height,
        radius: cached.radius,
      };
    }
    const r = el.getBoundingClientRect();
    return {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
      radius: 14,
    };
  }

  function snapshotBuildRects() {
    buildRects = new WeakMap();
    const targets = document.querySelectorAll(".b-item, .b-sub, .cartridge, .keycap-pill, .scrubber-dot");

    // Keep body.is-building active (opacity: 0) while disabling transitions and build transforms
    // so every element is measured at its exact resting geometry with zero visible flash!
    document.body.classList.add("is-building", "is-measuring");
    targets.forEach((el) => {
      el.classList.remove("is-built-el", "is-just-stamped");
      const shell = el.classList.contains("cartridge") ? el.querySelector(".cart-shell") : null;
      if (shell) shell.classList.remove("is-just-stamped");
    });

    // Force synchronous layout with transform: none so every rect is pixel-exact
    void document.body.offsetWidth;

    targets.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const styleTarget = el.classList.contains("cartridge") ? el.querySelector(".cart-shell") || el : el;
      const rawRadius = parseFloat(getComputedStyle(styleTarget).borderRadius) || 10;
      const clampedRadius = Math.min(rawRadius, Math.min(r.width, r.height) / 2);
      buildRects.set(el, {
        left: r.left + window.scrollX,
        top: r.top + window.scrollY,
        width: r.width,
        height: r.height,
        radius: Math.round(clampedRadius + 4),
      });
    });

    // Remove transform: none while keeping transition: none long enough to snap into hidden pre-build state
    document.body.classList.remove("is-measuring");
  }

  function flashMarquee(rect) {
    if (!rect || !agentMarquee || !agentMarqueeDim) return;
    if (rect.width <= 0 || rect.height <= 0) return;
    agentMarquee.style.transform = `translate3d(${Math.round(rect.left - 4)}px, ${Math.round(rect.top - 4)}px, 0)`;
    agentMarquee.style.width = `${Math.round(rect.width + 8)}px`;
    agentMarquee.style.height = `${Math.round(rect.height + 8)}px`;
    agentMarquee.style.borderRadius = `${rect.radius || 14}px`;
    agentMarqueeDim.textContent = `${Math.round(rect.width)}×${Math.round(rect.height)}px`;
    agentMarquee.classList.add("is-visible");
  }

  function stampElement(el, agentEl, soundType = "pop", showMarquee = true) {
    if (!el) return;
    const r = getRestingRect(el);
    if (agentEl && r && r.width > 0) {
      moveAgent(agentEl, r.left + r.width * 0.55, r.top + r.height * 0.5, true, true);
    }
    if (showMarquee && r) flashMarquee(r);
    el.classList.add("is-built-el");
    const animTarget = el.classList.contains("cartridge") ? el.querySelector(".cart-shell") : el;
    if (animTarget) {
      animTarget.classList.add("is-just-stamped");
      schedule(440, () => animTarget.classList.remove("is-just-stamped"));
    }
    if (audio && soundType === "pop") audio.pop();
    if (audio && soundType === "tick") audio.detent(Math.floor(Math.random() * 8));
  }

  function finishBuildImmediately() {
    clearBuildTimers();
    isBuilding = false;
    document.body.classList.remove("is-building", "is-measuring");
    document
      .querySelectorAll(".b-item, .b-sub, .cartridge, .keycap-pill, .scrubber-dot")
      .forEach((el) => el.classList.add("is-built-el"));

    if (agentMarquee) agentMarquee.classList.remove("is-visible");
    if (buildHud) buildHud.classList.remove("is-visible");
    [agentGrid, agentArt, agentRing, agentSfx].forEach((a) => a && a.classList.remove("is-live"));

    if (liquid && typeof liquid.startParticles === "function") {
      liquid.startParticles();
    }
  }

  function runAgenticBuild() {
    clearBuildTimers();
    if (liquid && typeof liquid.pauseParticles === "function") {
      liquid.pauseParticles();
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      finishBuildImmediately();
      return;
    }

    // Measure exact final resting rects while elements stay hidden (zero pre-build flash)
    isBuilding = true;
    snapshotBuildRects();

    if (buildHud) buildHud.classList.add("is-visible");
    if (buildHudText) buildHudText.textContent = "[1/6] GRID.BOT — MOUNTING HEADER & FILTERS";

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Position 4 agents at outer corners
    moveAgent(agentGrid, 24, -40, true);
    moveAgent(agentArt, w * 0.5, -40, true);
    moveAgent(agentRing, w - 60, h * 0.35, true);
    moveAgent(agentSfx, w * 0.2, h + 40, true);

    let t = 90;

    // STEP 1: Brand + Filter Container + each Filter Tab
    schedule(t, () => stampElement(brandToggle, agentGrid, "pop", true));
    t += 170;
    const filterGroup = document.getElementById("filterGroup");
    schedule(t, () => stampElement(filterGroup, agentGrid, "pop", true));
    t += 120;
    document.querySelectorAll(".filter-tab").forEach((tab) => {
      schedule(t, () => stampElement(tab, agentGrid, "tick", false));
      t += 90;
    });

    // STEP 2: Topbar Action Buttons (Search, All Games, Build, SFX)
    schedule(t, () => {
      if (buildHudText) buildHudText.textContent = "[2/6] SFX.BOT — WIRING TOOLS & AUDIO";
    });
    [openCmdBtn, openGridBtn, replayIntroBtn, audioToggleBtn].forEach((btn) => {
      schedule(t, () => stampElement(btn, agentSfx, "tick", true));
      t += 105;
    });

    // STEP 3: Hero Eyebrow + Word-by-Word Kinetic Title + Squiggle + Hint
    schedule(t, () => {
      if (buildHudText) buildHudText.textContent = "[3/6] ART.BOT — TYPESETTING HERO STAGE";
    });
    const heroEyebrow = document.getElementById("heroEyebrow");
    schedule(t, () => stampElement(heroEyebrow, agentArt, "tick", true));
    t += 140;

    document.querySelectorAll(".hero-word").forEach((word) => {
      schedule(t, () => stampElement(word, agentArt, "pop", true));
      t += 115;
    });


    // STEP 4: 3D Cartridge Turntable Orbit-In (Front card first, then fanning left/right!)
    schedule(t, () => {
      if (buildHudText) buildHudText.textContent = "[4/6] RING.BOT — LAUNCHING 3D CARTRIDGES";
    });

    const cards = Array.from(turntableRing ? turntableRing.querySelectorAll(".cartridge") : []);
    // Build the 5 visible arc cards left-to-right around the active card, then silently unlock off-arc cards
    const n = cards.length;
    const activeInfo = carousel && carousel.getActive ? carousel.getActive() : null;
    const curIdx = activeInfo ? activeInfo.index : 0;
    const wrapIdx = (i) => ((i % n) + n) % n;
    const arcIndices = [];
    if (n >= 5) arcIndices.push(wrapIdx(curIdx - 2), wrapIdx(curIdx - 1), curIdx, wrapIdx(curIdx + 1), wrapIdx(curIdx + 2));
    else if (n >= 3) arcIndices.push(wrapIdx(curIdx - 1), curIdx, wrapIdx(curIdx + 1));
    else for (let k = 0; k < n; k++) arcIndices.push(k);

    arcIndices.forEach((ci) => {
      const card = cards[ci];
      if (!card) return;
      const isCenter = ci === curIdx;
      schedule(t, () => {
        stampElement(card, agentRing, isCenter ? "pop" : "tick", true);
        if (isCenter && activeGame && liquid) {
          liquid.setTheme(activeGame.theme.primary, activeGame.theme.secondary, true);
        }
      });
      t += isCenter ? 190 : 135;
    });

    schedule(t, () => {
      cards.forEach((c) => c.classList.add("is-built-el"));
    });

    schedule(t, () => stampElement(prevBtn, agentGrid, "tick", true));
    t += 110;
    schedule(t, () => stampElement(nextBtn, agentRing, "tick", true));
    t += 140;

    // STEP 5: Spotlight Bar + Each Interactive Keycap + Spin Random Burst
    schedule(t, () => {
      if (buildHudText) buildHudText.textContent = "[5/6] SFX.BOT — SNAP-FITTING KEYCAPS & ROULETTE";
    });
    const spotlightBar = document.getElementById("spotlightBar");
    schedule(t, () => stampElement(spotlightBar, agentSfx, "pop", true));
    t += 130;

    const caps = Array.from(liveKeycaps ? liveKeycaps.querySelectorAll(".keycap-pill") : []);
    caps.forEach((cap) => {
      schedule(t, () => stampElement(cap, agentSfx, "tick", false));
      t += 85;
    });

    schedule(t, () => {
      stampElement(spinRandomBtn, agentArt, "pop", true);
      if (liquid) {
        const r = getRestingRect(spinRandomBtn);
        if (r) liquid.burstConfetti(r.left + r.width * 0.5, r.top, ["#FACC15", "#EC4899", "#38BDF8", "#10B981"]);
      }
    });
    t += 120;
    schedule(t, () => stampElement(launchActiveBtn, agentRing, "pop", true));
    t += 110;
    schedule(t, () => stampElement(inspectActiveBtn, agentGrid, "tick", false));
    t += 90;
    schedule(t, () => stampElement(copyActiveBtn, agentArt, "tick", false));
    t += 150;

    // STEP 6: Musical Scrubber Pill Wave
    const dots = Array.from(scrubberStrip ? scrubberStrip.querySelectorAll(".scrubber-dot") : []);
    schedule(t, () => {
      if (buildHudText) buildHudText.textContent = `[6/6] ALL BOTS — CALIBRATING ${dots.length} CARTRIDGE PILLS`;
    });
    const agents = [agentGrid, agentArt, agentRing, agentSfx];
    dots.forEach((dot, i) => {
      schedule(t, () => {
        stampElement(dot, agents[i % agents.length], i % 2 === 0 ? "tick" : null, false);
      });
      t += 48;
    });

    // Exit flourish
    schedule(t + 120, () => {
      if (agentMarquee) agentMarquee.classList.remove("is-visible");
      moveAgent(agentGrid, -140, 60, false);
      moveAgent(agentArt, w + 120, 120, false);
      moveAgent(agentRing, w + 120, h * 0.65, false);
      moveAgent(agentSfx, -140, h * 0.8, false);
    });

    schedule(t + 360, () => {
      finishBuildImmediately();
    });
  }

  /* --------------------------------------------------------------------------
     BRAND FLIP (GLADSTONEOG <-> JOHANSANS999)
     -------------------------------------------------------------------------- */
  function flipBrand() {
    if (!brandName || !brandBadge) return;
    brandBadge.classList.add("is-flipping");
    setTimeout(() => {
      showingAltBrand = !showingAltBrand;
      brandName.textContent = showingAltBrand ? meta.altBrand || "JOHANSANS999" : meta.brand || "GLADSTONEOG";
      brandBadge.textContent = showingAltBrand ? meta.altBrandIcon || "J9" : meta.brandIcon || "GO";
    }, 150);
    setTimeout(() => brandBadge.classList.remove("is-flipping"), 340);
  }

  /* --------------------------------------------------------------------------
     BUILD CARTRIDGES + SCRUBBER + GRID
     -------------------------------------------------------------------------- */
  function buildCartridges() {
    if (!turntableRing || !scrubberStrip) return;
    clearAllCartLiquid();
    cartLiquidEntries = [];
    filteredGames = allGames.filter((g) => matchesFilter(g, activeFilter));

    turntableRing.innerHTML = "";
    scrubberStrip.innerHTML = "";

    const shortMap = {
      slaythespire: "SPIRE",
      gta3: "GTA III",
      emerald: "EMERALD",
      metalslug: "M. SLUG",
      nfsu2: "NFS U2",
      marioparty3: "MP3",
      gtavc: "VICE CITY",
      snakes: "SNAKES",
      we2002: "WE 2002",
    };

    const cardEls = filteredGames.map((game, idx) => {
      const primary = (game.theme && game.theme.primary) || "#E11D48";
      const ink = (game.theme && game.theme.ink) || "#FFFFFF";
      const coverSvg = typeof window.getGameSchematic === "function" ? window.getGameSchematic(game, `cart-${idx}`) : "";
      const secretSvg = typeof window.getGameSecretArt === "function" ? window.getGameSecretArt(game, `cart-${idx}`) : "";
      const maskId = `cartMask-${game.id}-${idx}`;

      const maskCirclesMarkup = Array.from({ length: CART_BLOBS }, () => `<circle cx="180" cy="80" r="0" fill="white" />`).join("");

      const card = document.createElement("article");
      card.className = "cartridge" + (isBuilding ? "" : " is-built-el");
      card.style.setProperty("--cart-primary", primary);
      card.style.setProperty("--cart-ink", ink);
      card.innerHTML = `
        <div class="cart-shell">
        <div class="cart-top">
          <span>#${escapeHtml(game.serial)} · ${escapeHtml(game.code)}</span>
          <span class="cart-grooves" aria-hidden="true"><span></span><span></span><span></span></span>
          <span>${escapeHtml(game.modeLabel.split("//")[0].trim())}</span>
        </div>
        <div class="cart-art-wrap">
          <div class="cart-art-layer cart-art-base">${coverSvg}</div>
          <div class="cart-art-layer cart-art-secret" style="mask:url(#${maskId});-webkit-mask:url(#${maskId});">
            ${secretSvg}
          </div>
          <svg class="cart-liquid-overlay" viewBox="0 0 360 160" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <mask id="${maskId}">
                <rect width="100%" height="100%" fill="black" />
                <g class="cart-liquid-mask-group" filter="url(#liquidGoo)">
                  ${maskCirclesMarkup}
                </g>
              </mask>
            </defs>
            <circle class="cart-liquid-rim" cx="180" cy="80" r="0" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-opacity="0.7" style="opacity:0;" />
          </svg>
        </div>
        <div class="cart-body">
          <div class="cart-title-row">
            <h2 class="cart-title">${escapeHtml(game.title)}</h2>
            <span class="cart-year">${escapeHtml(game.year)}</span>
          </div>
          <p class="cart-sub">${escapeHtml(game.subtitle)}</p>
          <div class="cart-footer">
            <span class="cart-players">${escapeHtml(game.players)}</span>
            <div class="cart-actions">
              <button type="button" class="cart-info-btn" data-inspect-id="${escapeHtml(game.id)}">INFO</button>
              <a
                href="${escapeHtml(game.url)}"
                target="_blank"
                rel="noopener noreferrer"
                class="cart-play-btn"
                data-launch-id="${escapeHtml(game.id)}"
              >
                <span>PLAY</span>${PLAY_ARROW_SVG}
              </a>
            </div>
          </div>
        </div>
        </div>
      `;

      turntableRing.appendChild(card);

      // Mini-scrubber pill
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "scrubber-dot" + (isBuilding ? "" : " is-built-el");
      dot.dataset.idx = String(idx);
      dot.style.setProperty("--dot-color", primary);
      dot.style.setProperty("--dot-ink", ink);
      const shortLabel = shortMap[game.id] || game.title.split(" ")[0].replace(/:$/, "");
      dot.innerHTML = `<span class="scrubber-swatch"></span><span>${escapeHtml(game.serial)} ${escapeHtml(shortLabel)}</span>`;
      dot.addEventListener("click", () => {
        if (audio) audio.pop();
        if (carousel) carousel.goTo(idx);
      });
      scrubberStrip.appendChild(dot);

      return card;
    });

    cartLiquidEntries = cardEls.map((card) => {
      const artWrap = card.querySelector(".cart-art-wrap");
      const secretLayer = artWrap ? artWrap.querySelector(".cart-art-secret") : null;
      const maskGroup = artWrap ? artWrap.querySelector(".cart-liquid-mask-group") : null;
      const rimCircle = artWrap ? artWrap.querySelector(".cart-liquid-rim") : null;
      const circles = maskGroup ? Array.from(maskGroup.querySelectorAll("circle")) : [];
      return { card, artWrap, secretLayer, rimCircle, circles, wasActive: false };
    });

    if (carousel) {
      carousel.setItems(filteredGames, cardEls, 0);
    }
  }

  function renderActiveSpotlight(game, idx, isRouletteLand = false) {
    if (!game) return;
    activeGame = game;

    const primary = (game.theme && game.theme.primary) || "#E11D48";
    const secondary = (game.theme && game.theme.secondary) || "#10B981";
    document.documentElement.style.setProperty("--accent-primary", primary);
    document.documentElement.style.setProperty("--accent-secondary", secondary);

    if (liquid) {
      liquid.setTheme(primary, secondary, isRouletteLand);
    }

    // Update active scrubber pill
    if (scrubberStrip) {
      scrubberStrip.querySelectorAll(".scrubber-dot").forEach((dot, i) => {
        dot.classList.toggle("is-active", i === idx);
      });
    }

    // Render interactive keycaps
    if (liveKeycaps) {
      const builtCls = isBuilding ? "" : " is-built-el";
      const capsHtml = (game.controls || [])
        .map(
          (c, i) => `
          <button type="button" class="keycap-pill${builtCls}" data-key-match="${escapeHtml(c.keys.toUpperCase())}" data-cap-idx="${i}">
            <kbd>${escapeHtml(c.keys)}</kbd>
            <span>${escapeHtml(c.action)}</span>
          </button>`
        )
        .join("");
      liveKeycaps.innerHTML = `<span class="keycaps-label">CONTROLS:</span>${capsHtml}`;
    }

    if (launchActiveBtn && launchActiveLabel) {
      launchActiveBtn.href = game.url || "#";
      launchActiveBtn.style.background = primary;
      launchActiveBtn.style.color = (game.theme && game.theme.ink) || "#FFFFFF";
      launchActiveBtn.setAttribute("aria-label", `Play ${game.title}`);
    }
  }

  /* --------------------------------------------------------------------------
     MODALS (SPEC DRAWER, ALL GAMES GRID, ⌘K QUICK LAUNCH)
     -------------------------------------------------------------------------- */
  function openSpecModal(game) {
    if (!game || !specModal) return;
    const primary = (game.theme && game.theme.primary) || "#E11D48";
    const ink = (game.theme && game.theme.ink) || "#FFFFFF";
    const svg = typeof window.getGameSchematic === "function" ? window.getGameSchematic(game, "spec") : "";

    specModalHead.style.setProperty("--modal-accent", primary);
    specModalHead.style.setProperty("--modal-ink", ink);
    specModalKicker.textContent = `#${game.serial} · ${game.code} · ${game.modeLabel} · ${game.players}`;
    specModalTitle.textContent = game.title;

    const highlightsHtml = (game.highlights || []).map((h) => `<li>${escapeHtml(h)}</li>`).join("");
    const controlsHtml = (game.controls || [])
      .map(
        (c) => `
        <span class="keycap-pill is-built-el">
          <kbd>${escapeHtml(c.keys)}</kbd>
          <span>${escapeHtml(c.action)}</span>
        </span>`
      )
      .join("");

    specModalBody.innerHTML = `
      <div class="spec-top-grid">
        <div class="spec-art">${svg}</div>
        <div>
          <p class="spec-summary">${escapeHtml(game.summary)}</p>
          <ul class="spec-highlights">${highlightsHtml}</ul>
        </div>
      </div>
      <div class="spec-meta-row">
        <div class="spec-meta-box">
          <strong>Runtime Engine</strong>
          ${escapeHtml(game.engine)}
        </div>
        <div class="spec-meta-box">
          <strong>Multiplayer Network</strong>
          ${escapeHtml(game.network)}
        </div>
      </div>
      <div class="keycaps-wrap">
        <span class="keycaps-label">CONTROLS:</span>
        ${controlsHtml}
      </div>
      <div class="spec-footer">
        <button type="button" class="toy-btn" id="modalCopyBtn">COPY INVITE URL</button>
        <a
          href="${escapeHtml(game.url)}"
          target="_blank"
          rel="noopener noreferrer"
          class="toy-btn toy-btn--primary"
          style="background:${escapeHtml(primary)};color:${escapeHtml(ink)};"
          id="modalLaunchLink"
        >
          <span>LAUNCH ${escapeHtml(game.title)}</span>${PLAY_ARROW_SVG}
        </a>
      </div>
    `;

    const modalCopyBtn = document.getElementById("modalCopyBtn");
    if (modalCopyBtn) {
      modalCopyBtn.addEventListener("click", () => copyToClipboard(game.url, game.title));
    }
    const modalLaunchLink = document.getElementById("modalLaunchLink");
    if (modalLaunchLink) {
      modalLaunchLink.addEventListener("click", () => {
        if (audio) audio.launch();
      });
    }

    specModal.classList.add("is-open");
    if (audio) audio.pop();
  }

  function renderAllGamesGrid() {
    if (!allGamesGrid) return;
    allGamesGrid.innerHTML = allGames
      .map((game) => {
        const primary = (game.theme && game.theme.primary) || "#E11D48";
        const ink = (game.theme && game.theme.ink) || "#FFFFFF";
        const svg = typeof window.getGameSchematic === "function" ? window.getGameSchematic(game, `grid-${game.id}`) : "";
        return `
        <article class="grid-card" style="--g-color:${escapeHtml(primary)};">
          <div class="grid-card-band"></div>
          <div class="grid-card-art">${svg}</div>
          <div class="grid-card-body">
            <div class="grid-card-meta">#${escapeHtml(game.serial)} · ${escapeHtml(game.players)} · ${escapeHtml(game.year)}</div>
            <h3 class="grid-card-title">${escapeHtml(game.title)}</h3>
            <div class="grid-card-actions">
              <button type="button" class="cart-info-btn" data-grid-jump="${escapeHtml(game.id)}">SPIN TO</button>
              <a
                href="${escapeHtml(game.url)}"
                target="_blank"
                rel="noopener noreferrer"
                class="cart-play-btn"
                style="background:${escapeHtml(primary)};color:${escapeHtml(ink)};"
              >
                <span>PLAY</span>${PLAY_ARROW_SVG}
              </a>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  function renderCmdList(query = "") {
    if (!cmdList) return;
    const q = query.trim().toLowerCase();
    const matches = allGames.filter((g) => {
      if (!q) return true;
      return `${g.title} ${g.subtitle} ${g.modeLabel} ${g.engine} ${g.players} ${g.year}`.toLowerCase().includes(q);
    });

    if (!matches.length) {
      cmdList.innerHTML = `<div style="padding:14px;text-align:center;color:var(--ink-soft);font-size:13px;">No cartridges match "${escapeHtml(query)}"</div>`;
      return;
    }

    cmdList.innerHTML = matches
      .map((g) => {
        const primary = (g.theme && g.theme.primary) || "#E11D48";
        return `
        <button type="button" class="cmd-row" data-cmd-id="${escapeHtml(g.id)}">
          <div class="cmd-row-left">
            <span class="cmd-swatch" style="background:${escapeHtml(primary)};"></span>
            <div>
              <div class="cmd-title">${escapeHtml(g.title)}</div>
              <div class="cmd-sub">${escapeHtml(g.modeLabel)} · ${escapeHtml(g.players)}</div>
            </div>
          </div>
          <span class="kbd-pill">JUMP ↵</span>
        </button>`;
      })
      .join("");
  }

  function closeAllModals() {
    [specModal, gridModal, cmdModal].forEach((m) => m && m.classList.remove("is-open"));
  }

  function jumpToGameById(id) {
    closeAllModals();
    let idx = filteredGames.findIndex((g) => g.id === id);
    if (idx === -1) {
      setFilter("all");
      idx = filteredGames.findIndex((g) => g.id === id);
    }
    if (idx >= 0 && carousel) {
      carousel.goTo(idx);
    }
  }

  function setFilter(nextFilter) {
    activeFilter = nextFilter;
    document.querySelectorAll(".filter-tab").forEach((btn) => {
      const isAct = btn.dataset.filter === nextFilter;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-selected", isAct ? "true" : "false");
    });
    buildCartridges();
    if (audio) audio.pop();
  }

  function syncAudioUI() {
    if (!audio || !audioToggleBtn || !audioToggleLabel) return;
    const on = audio.isEnabled();
    audioToggleBtn.setAttribute("aria-pressed", on ? "true" : "false");
    audioToggleLabel.textContent = on ? "SFX ON" : "SFX OFF";
  }

  function matchKeyToCap(key, capSpec) {
    const k = key.toUpperCase();
    if (k === " " && capSpec.includes("SPACE")) return true;
    if (k === "SHIFT" && capSpec.includes("SHIFT")) return true;
    if (k === "ENTER" && capSpec.includes("ENTER")) return true;
    if (k === "ESCAPE" && capSpec.includes("ESC")) return true;
    if (k === "TAB" && capSpec.includes("TAB")) return true;
    if (["W", "A", "S", "D"].includes(k) && capSpec.includes("WASD")) return true;
    if (k.startsWith("ARROW") && (capSpec.includes("ARROW") || capSpec.includes("←") || capSpec.includes("↑"))) return true;
    if (/^[1-9]$/.test(k) && capSpec.includes("1–9")) return true;
    const tokens = capSpec.split(/[\s/,]+/);
    return tokens.includes(k);
  }

  /* --------------------------------------------------------------------------
     EVENT BINDINGS
     -------------------------------------------------------------------------- */
  function bindEvents() {
    window.addEventListener("pointermove", handleCartPointerMove, { passive: true });
    window.addEventListener("resize", syncXrayViewBox, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && cartPointerInside && !cartLiquidRaf) {
        cartLiquidRaf = requestAnimationFrame(stepCartLiquid);
      }
    });
    document.addEventListener("pointerleave", () => {
      cartPointerInside = false;
      if (!cartLiquidRaf) cartLiquidRaf = requestAnimationFrame(stepCartLiquid);
    }, { passive: true });
    window.addEventListener("blur", () => {
      cartPointerInside = false;
      if (!cartLiquidRaf) cartLiquidRaf = requestAnimationFrame(stepCartLiquid);
    }, { passive: true });

    if (skipBuildBtn) {
      skipBuildBtn.addEventListener("click", () => {
        if (audio) audio.pop();
        finishBuildImmediately();
      });
    }

    document.querySelectorAll(".filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => setFilter(btn.dataset.filter || "all"));
    });

    if (brandToggle) {
      brandToggle.addEventListener("click", () => {
        flipBrand();
        if (audio) audio.pop();
      });
    }

    setInterval(() => {
      if (!document.hidden && !isBuilding) flipBrand();
    }, 7000);

    if (prevBtn) prevBtn.addEventListener("click", () => carousel && carousel.step(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => carousel && carousel.step(1));

    if (turntableRing) {
      turntableRing.addEventListener("click", (e) => {
        const card = e.target.closest(".cartridge");
        const isFrontCard = !!(card && card.classList.contains("is-front"));
        const infoBtn = e.target.closest("[data-inspect-id]");
        if (infoBtn) {
          if (!isFrontCard) {
            e.preventDefault();
            return;
          }
          const g = allGames.find((x) => x.id === infoBtn.dataset.inspectId);
          if (g) openSpecModal(g);
          return;
        }
        const playLink = e.target.closest("[data-launch-id]");
        if (playLink) {
          if (!isFrontCard) {
            e.preventDefault();
            return;
          }
          if (audio) audio.launch();
          if (liquid) {
            const rect = playLink.getBoundingClientRect();
            liquid.burstConfetti(rect.left + rect.width * 0.5, rect.top);
          }
        }
      });
    }

    if (liveKeycaps) {
      liveKeycaps.addEventListener("click", (e) => {
        const cap = e.target.closest(".keycap-pill");
        if (!cap) return;
        const idx = Number(cap.dataset.capIdx) || 0;
        if (audio) audio.keycap(idx);
        cap.classList.add("is-pressed");
        setTimeout(() => cap.classList.remove("is-pressed"), 150);
      });
    }

    if (spinRandomBtn) {
      spinRandomBtn.addEventListener("click", () => {
        if (!carousel) return;
        if (audio) audio.pop();
        carousel.spinRandom((landed) => {
          if (audio) audio.fanfare();
          if (liquid && landed) {
            liquid.burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.44, [
              landed.theme.primary,
              landed.theme.secondary,
              "#FACC15",
              "#FFFFFF",
            ]);
            showToast(`🎲 LANDED ON ${landed.title}!`);
          }
        });
      });
    }

    if (launchActiveBtn) {
      launchActiveBtn.addEventListener("click", () => {
        if (audio) audio.launch();
        if (liquid && activeGame) {
          const r = launchActiveBtn.getBoundingClientRect();
          liquid.burstConfetti(r.left + r.width * 0.5, r.top, [activeGame.theme.primary, activeGame.theme.secondary, "#FACC15"]);
        }
      });
    }

    if (copyActiveBtn) {
      copyActiveBtn.addEventListener("click", () => {
        if (activeGame) copyToClipboard(activeGame.url, activeGame.title);
      });
    }
    if (inspectActiveBtn) {
      inspectActiveBtn.addEventListener("click", () => {
        if (activeGame) openSpecModal(activeGame);
      });
    }

    if (audioToggleBtn && audio) {
      audioToggleBtn.addEventListener("click", () => {
        audio.toggle();
        syncAudioUI();
      });
    }

    if (replayIntroBtn) {
      replayIntroBtn.addEventListener("click", () => {
        if (audio) audio.pop();
        runAgenticBuild();
      });
    }

    if (openGridBtn && gridModal) {
      openGridBtn.addEventListener("click", () => {
        renderAllGamesGrid();
        gridModal.classList.add("is-open");
        if (audio) audio.pop();
      });
    }
    if (allGamesGrid) {
      allGamesGrid.addEventListener("click", (e) => {
        const jumpBtn = e.target.closest("[data-grid-jump]");
        if (jumpBtn) {
          if (audio) audio.pop();
          jumpToGameById(jumpBtn.dataset.gridJump);
        }
      });
    }

    if (openCmdBtn && cmdModal) {
      openCmdBtn.addEventListener("click", () => {
        if (cmdInput) cmdInput.value = "";
        renderCmdList("");
        cmdModal.classList.add("is-open");
        if (audio) audio.pop();
        setTimeout(() => cmdInput && cmdInput.focus(), 60);
      });
    }
    if (cmdInput) {
      cmdInput.addEventListener("input", () => renderCmdList(cmdInput.value));
      cmdInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && cmdList) {
          const firstRow = cmdList.querySelector("[data-cmd-id]");
          if (firstRow) {
            e.preventDefault();
            if (audio) audio.pop();
            jumpToGameById(firstRow.dataset.cmdId);
          }
        }
      });
    }
    if (cmdList) {
      cmdList.addEventListener("click", (e) => {
        const row = e.target.closest("[data-cmd-id]");
        if (row) {
          if (audio) audio.pop();
          jumpToGameById(row.dataset.cmdId);
        }
      });
    }

    [closeSpecBtn, closeGridBtn, closeCmdBtn].forEach((btn) => {
      if (btn) btn.addEventListener("click", closeAllModals);
    });
    [specModal, gridModal, cmdModal].forEach((backdrop) => {
      if (backdrop) {
        backdrop.addEventListener("click", (e) => {
          if (e.target === backdrop) closeAllModals();
        });
      }
    });

    window.addEventListener("keydown", (e) => {
      const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
      if (isCmdK) {
        e.preventDefault();
        if (cmdModal && cmdModal.classList.contains("is-open")) {
          closeAllModals();
        } else if (openCmdBtn) {
          openCmdBtn.click();
        }
        return;
      }

      if (e.key === "Escape") {
        if (isBuilding) {
          finishBuildImmediately();
        } else {
          closeAllModals();
        }
        return;
      }

      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      const anyModalOpen = [specModal, gridModal, cmdModal].some((m) => m && m.classList.contains("is-open"));
      if (anyModalOpen) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (carousel) carousel.step(1);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (carousel) carousel.step(-1);
        return;
      }
      if (e.key.toLowerCase() === "g" && !e.metaKey && !e.ctrlKey) {
        if (openGridBtn) openGridBtn.click();
        return;
      }

      if (liveKeycaps) {
        liveKeycaps.querySelectorAll(".keycap-pill").forEach((cap, idx) => {
          if (matchKeyToCap(e.key, cap.dataset.keyMatch || "")) {
            cap.classList.add("is-pressed");
            if (audio) audio.keycap(idx);
            setTimeout(() => cap.classList.remove("is-pressed"), 160);
          }
        });
      }
    });
  }

  /* --------------------------------------------------------------------------
     BOOTSTRAP
     -------------------------------------------------------------------------- */
  function init() {
    const liveCount = allGames.filter((g) => g.status === "live").length;
    const versusCount = allGames.filter((g) => matchesFilter(g, "versus")).length;
    const coopCount = allGames.filter((g) => matchesFilter(g, "coop")).length;

    if (liveCountLabel) liveCountLabel.textContent = `${liveCount} LIVE`;
    if (countAll) countAll.textContent = pad2(allGames.length);
    if (countVersus) countVersus.textContent = pad2(versusCount);
    if (countCoop) countCoop.textContent = pad2(coopCount);

    syncAudioUI();

    if (liquid) {
      liquid.init(liquidCanvas, confettiCanvas);
    }

    if (carousel) {
      carousel.init({
        stageEl: turntableStage,
        ringEl: turntableRing,
        onActiveChange(game, idx, isRouletteLand) {
          renderActiveSpotlight(game, idx, isRouletteLand);
          if (!isRouletteLand && !isBuilding && audio) {
            audio.detent(idx);
          }
        },
        onRouletteTick(speedNorm) {
          if (audio) audio.rouletteTick(speedNorm);
        },
        onFrontClick(game) {
          openSpecModal(game);
        },
      });
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    isReducedMotion = reduced;
    initXrayOverlay();
    isBuilding = !reduced;
    if (reduced) {
      document.body.classList.remove("is-building");
    } else {
      document.body.classList.add("is-building");
    }

    buildCartridges();
    bindEvents();

    if (reduced) {
      finishBuildImmediately();
    } else if (document.fonts && document.fonts.ready) {
      // Wait briefly for webfonts while elements remain hidden (body.is-building set from initial HTML)
      Promise.race([document.fonts.ready, new Promise((res) => setTimeout(res, 220))]).then(() => {
        runAgenticBuild();
      });
    } else {
      runAgenticBuild();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
