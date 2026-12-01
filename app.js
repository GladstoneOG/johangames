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
  const allGames = Array.isArray(window.GAMES) ? window.GAMES : [];
  const meta = window.PORTAL_META || {};
  const audio = window.ToyboxAudio;
  const liquid = window.ToyboxLiquid;
  const carousel = window.ToyboxCarousel;

  // DOM Elements
  const liquidCanvas = document.getElementById("liquidCanvas");
  const confettiCanvas = document.getElementById("confettiCanvas");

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

  // Cartridge Liquid Mask State (cartTrail[0] = persistent cursor anchor, cartTrail[1..7] = motion wake)
  const CART_BLOBS = 8;
  const cartTrail = Array.from({ length: CART_BLOBS }, () => ({ x: 180, y: 80, r: 0, targetR: 0 }));
  let cartTrailHead = 1;
  let cartHoverX = 180;
  let cartHoverY = 80;
  let activeArtWrap = null;
  let activeMaskCircles = [];
  let activeRimCircle = null;
  let activeSecretLayer = null;
  let cartLiquidRaf = null;
  let cartLiquidHovering = false;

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
     REAL-TIME GOOEY LIQUID CURSOR REVEAL DIRECTLY ON CARTRIDGE ARTWORK
     -------------------------------------------------------------------------- */
  function attachCartridgeLiquid(cardEl) {
    if (!cardEl) return;
    const artWrap = cardEl.querySelector(".cart-art-wrap");
    if (!artWrap) return;

    activeArtWrap = artWrap;
    activeSecretLayer = artWrap.querySelector(".cart-art-secret");
    const maskGroup = artWrap.querySelector(".cart-liquid-mask-group");
    activeRimCircle = artWrap.querySelector(".cart-liquid-rim");
    activeMaskCircles = maskGroup ? Array.from(maskGroup.querySelectorAll("circle")) : [];

    // Reset trail when switching active card
    cartTrail.forEach((b) => {
      b.r = 0;
      b.targetR = 0;
    });
    cartLiquidHovering = false;
    updateCartLiquidSvg();
  }

  function updateCartLiquidSvg() {
    let maxR = 0;
    for (let i = 0; i < activeMaskCircles.length && i < cartTrail.length; i++) {
      const b = cartTrail[i];
      const c = activeMaskCircles[i];
      c.setAttribute("cx", b.x.toFixed(1));
      c.setAttribute("cy", b.y.toFixed(1));
      c.setAttribute("r", b.r.toFixed(1));
      if (b.r > maxR) maxR = b.r;
    }

    if (activeRimCircle) {
      const lead = cartTrail[0];
      if (lead && lead.r > 4) {
        activeRimCircle.setAttribute("cx", lead.x.toFixed(1));
        activeRimCircle.setAttribute("cy", lead.y.toFixed(1));
        activeRimCircle.setAttribute("r", (lead.r * 0.92).toFixed(1));
        activeRimCircle.style.opacity = Math.min(0.85, lead.r / 42).toFixed(2);
      } else {
        activeRimCircle.style.opacity = "0";
      }
    }

    if (activeSecretLayer) {
      activeSecretLayer.classList.toggle("is-liquid-active", maxR > 1.2);
    }
  }

  function stepCartLiquid(now) {
    cartLiquidRaf = null;
    let alive = false;
    const t = now || performance.now();

    for (let i = 0; i < cartTrail.length; i++) {
      const b = cartTrail[i];
      if (i === 0) {
        if (cartLiquidHovering) {
          b.x += (cartHoverX - b.x) * 0.38;
          b.y += (cartHoverY - b.y) * 0.38;
          const breathR = 46 + Math.sin(t * 0.0038) * 2.4;
          b.targetR = breathR;
          b.r += (breathR - b.r) * 0.28;
        } else {
          b.targetR = 0;
          b.r *= 0.82;
        }
      } else {
        const decay = cartLiquidHovering ? 0.9 : 0.84;
        if (b.targetR > 0.4) {
          b.r += (b.targetR - b.r) * 0.32;
          b.targetR *= decay;
        } else {
          b.targetR = 0;
          b.r *= 0.82;
        }
      }
      if (b.r > 0.6) alive = true;
    }

    updateCartLiquidSvg();

    if (alive || cartLiquidHovering) {
      cartLiquidRaf = requestAnimationFrame(stepCartLiquid);
    }
  }

  function handleCartPointerMove(e) {
    if (!activeArtWrap) return;
    const rect = activeArtWrap.getBoundingClientRect();
    const inside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;

    if (!inside) {
      cartLiquidHovering = false;
      return;
    }

    const vx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 360;
    const vy = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 160;

    if (!cartLiquidHovering || cartTrail[0].r < 2) {
      cartTrail[0].x = vx;
      cartTrail[0].y = vy;
      cartTrail[0].r = Math.max(cartTrail[0].r, 18);
    }

    cartLiquidHovering = true;
    cartHoverX = vx;
    cartHoverY = vy;

    const b = cartTrail[cartTrailHead];
    cartTrailHead = cartTrailHead >= CART_BLOBS - 1 ? 1 : cartTrailHead + 1;
    b.x = vx;
    b.y = vy;
    b.targetR = 44;
    b.r = Math.max(b.r, 16);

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
    agentEl.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    if (tap) {
      agentEl.classList.add("is-tapping");
      schedule(120, () => agentEl.classList.remove("is-tapping"));
    }
  }

  function flashMarquee(el) {
    if (!el || !agentMarquee || !agentMarqueeDim) return;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    agentMarquee.style.transform = `translate3d(${Math.round(r.left - 4)}px, ${Math.round(r.top - 4)}px, 0)`;
    agentMarquee.style.width = `${Math.round(r.width + 8)}px`;
    agentMarquee.style.height = `${Math.round(r.height + 8)}px`;
    agentMarqueeDim.textContent = `${Math.round(r.width)}×${Math.round(r.height)}px`;
    agentMarquee.classList.add("is-visible");
  }

  function stampElement(el, agentEl, soundType = "pop", showMarquee = true) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (agentEl && r.width > 0) {
      moveAgent(agentEl, r.left + r.width * 0.55, r.top + r.height * 0.5, true, true);
    }
    if (showMarquee) flashMarquee(el);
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
    document.body.classList.remove("is-building");
    document
      .querySelectorAll(".b-item, .b-sub, .cartridge, .keycap-pill, .scrubber-dot")
      .forEach((el) => el.classList.add("is-built-el"));

    if (agentMarquee) agentMarquee.classList.remove("is-visible");
    if (buildHud) buildHud.classList.remove("is-visible");
    [agentGrid, agentArt, agentRing, agentSfx].forEach((a) => a && a.classList.remove("is-live"));
  }

  function runAgenticBuild() {
    clearBuildTimers();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      finishBuildImmediately();
      return;
    }

    isBuilding = true;
    document.body.classList.add("is-building");
    document
      .querySelectorAll(".b-item, .b-sub, .cartridge, .keycap-pill, .scrubber-dot")
      .forEach((el) => el.classList.remove("is-built-el", "is-just-stamped"));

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
        const r = spinRandomBtn.getBoundingClientRect();
        liquid.burstConfetti(r.left + r.width * 0.5, r.top, ["#FACC15", "#EC4899", "#38BDF8", "#10B981"]);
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
                <rect width="360" height="160" fill="black" />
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
                PLAY ↗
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

    // Bind real-time liquid mask to the newly focused cartridge
    if (turntableRing) {
      const cards = turntableRing.querySelectorAll(".cartridge");
      if (cards[idx]) attachCartridgeLiquid(cards[idx]);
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
          LAUNCH ${escapeHtml(game.title)} ↗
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
                PLAY ↗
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
    document.addEventListener("pointerleave", () => {
      cartLiquidHovering = false;
    }, { passive: true });
    window.addEventListener("blur", () => {
      cartLiquidHovering = false;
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
        const infoBtn = e.target.closest("[data-inspect-id]");
        if (infoBtn) {
          const g = allGames.find((x) => x.id === infoBtn.dataset.inspectId);
          if (g) openSpecModal(g);
          return;
        }
        const playLink = e.target.closest("[data-launch-id]");
        if (playLink) {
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

    buildCartridges();
    bindEvents();
    runAgenticBuild();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
