/**
 * ============================================================================
 * GLADSTONEOG // 3D RIBBON ARCHIVE CONTROLLER
 * ============================================================================
 * Renders the Intro Hero + 13 Game Sections onto the 3D tilted ribbon,
 * binds HUD controls (filter dropdown, left index, SFX toggle, UTC clock,
 * keyboard ↑↓/Enter navigation, copy-link, preloader, and custom cursor).
 * ============================================================================
 */

(function () {
  const games = Array.isArray(window.GAMES) ? window.GAMES : [];
  const meta = window.PORTAL_META || {};
  const audio = window.EndportAudio;

  // DOM References
  const preloader = document.getElementById("preloader");
  const preloaderCount = document.getElementById("preloaderCount");
  const preloaderBarFill = document.getElementById("preloaderBarFill");

  const cursorDot = document.getElementById("cursorDot");
  const railBrand = document.getElementById("railBrand");
  const brandMark = document.getElementById("brandMark");

  const sceneBackdrop = document.getElementById("sceneBackdrop");
  const ribbonTrack = document.getElementById("ribbonTrack");
  const stageTilt = document.getElementById("stageTilt");
  const scrollSpacer = document.getElementById("scrollSpacer");
  const leaderPaths = document.getElementById("leaderPaths");

  const hudIndex = document.getElementById("hudIndex");
  const hudIndexList = document.getElementById("hudIndexList");
  const hudIndexCounter = document.getElementById("hudIndexCounter");
  const mobileIndexToggle = document.getElementById("mobileIndexToggle");

  const filterDropdownWrap = document.getElementById("filterDropdownWrap");
  const filterDropdownBtn = document.getElementById("filterDropdownBtn");
  const filterDropdownMenu = document.getElementById("filterDropdownMenu");
  const filterCurrentLabel = document.getElementById("filterCurrentLabel");

  const audioToggle = document.getElementById("audioToggle");
  const audioToggleLabel = document.getElementById("audioToggleLabel");
  const backToTopBtn = document.getElementById("backToTopBtn");
  const hudBrandLink = document.getElementById("hudBrandLink");
  const railClock = document.getElementById("railClock");
  const railStatusCount = document.getElementById("railStatusCount");

  const hudActiveCode = document.getElementById("hudActiveCode");
  const hudActiveTitle = document.getElementById("hudActiveTitle");
  const portalToast = document.getElementById("portalToast");
  const ctxMenu = document.getElementById("ctxMenu");
  const ctxMenuHead = document.getElementById("ctxMenuHead");

  let activeFilter = "all";
  let hasMounted = false;
  let toastTimer = null;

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
    toastTimer = setTimeout(() => {
      portalToast.classList.remove("is-visible");
    }, 2200);
  }

  /* --------------------------------------------------------------------------
     PRELOADER (0 -> 100%)
     -------------------------------------------------------------------------- */
  function runPreloader() {
    if (!preloader) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      preloader.classList.add("is-done");
      return;
    }

    let pct = 0;
    const start = performance.now();
    const duration = 520;

    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      pct = Math.round(t * 100);
      if (preloaderCount) preloaderCount.textContent = `${String(pct).padStart(3, "0")}%`;
      if (preloaderBarFill) preloaderBarFill.style.width = `${pct}%`;

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        setTimeout(() => preloader.classList.add("is-done"), 100);
      }
    }
    requestAnimationFrame(step);
  }

  /* --------------------------------------------------------------------------
     CUSTOM CURSOR DOT (Single lightweight dot)
     -------------------------------------------------------------------------- */
  function initCursor() {
    if (!cursorDot) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    document.body.classList.add("has-custom-cursor");

    window.addEventListener(
      "mousemove",
      (e) => {
        cursorDot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        const hit = e.target && e.target.closest("a, button, .glass-panel");
        document.body.classList.toggle("cursor-hover", Boolean(hit));
      },
      { passive: true }
    );
  }

  /* --------------------------------------------------------------------------
     GLITCH BRAND SWAP (GLADSTONEOG <-> JOHANSANS999 / GO <-> J9)
     -------------------------------------------------------------------------- */
  function initBrandGlitch() {
    if (!railBrand || !brandMark) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const primaryBrand = meta.brand || "GLADSTONEOG";
    const altBrand = meta.altBrand || "JOHANSANS999";
    const primaryIcon = meta.brandIcon || "GO";
    const altIcon = meta.altBrandIcon || "J9";
    let showingAlt = false;

    setInterval(() => {
      if (document.hidden) return;
      railBrand.classList.add("is-glitching");
      brandMark.classList.add("is-glitching");

      setTimeout(() => {
        showingAlt = !showingAlt;
        const nextBrand = showingAlt ? altBrand : primaryBrand;
        const nextIcon = showingAlt ? altIcon : primaryIcon;
        railBrand.textContent = nextBrand;
        railBrand.setAttribute("data-text", nextBrand);
        brandMark.textContent = nextIcon;
        brandMark.setAttribute("data-text", nextIcon);
      }, 180);

      setTimeout(() => {
        railBrand.classList.remove("is-glitching");
        brandMark.classList.remove("is-glitching");
      }, 420);
    }, 5500);
  }

  /* --------------------------------------------------------------------------
     BUILD RIBBON SECTIONS + LEFT INDEX
     -------------------------------------------------------------------------- */
  function buildPortal() {
    if (!ribbonTrack || !hudIndexList) return;

    const liveCount = games.filter((g) => g.status === "live").length;
    const stagedCount = games.length - liveCount;
    const versusCount = games.filter((g) => matchesFilter(g, "versus")).length;
    const coopCount = games.filter((g) => matchesFilter(g, "coop")).length;

    const countAllEl = document.getElementById("countAll");
    const countVersusEl = document.getElementById("countVersus");
    const countCoopEl = document.getElementById("countCoop");
    if (countAllEl) countAllEl.textContent = pad2(games.length);
    if (countVersusEl) countVersusEl.textContent = pad2(versusCount);
    if (countCoopEl) countCoopEl.textContent = pad2(coopCount);
    if (railStatusCount) railStatusCount.textContent = `${liveCount} ONLINE`;

    const firstColor = (games[0] && games[0].theme && games[0].theme.primary) || "#D92626";
    const lastColor = (games[games.length - 1] && games[games.length - 1].theme && games[games.length - 1].theme.primary) || "#D97706";

    // Intro Hero Section
    let sectionsHtml = `
      <section
        class="ribbon-section ribbon-hero"
        data-section-id="intro"
        data-section-code="SYS-00"
        data-section-title="WEB GAMES ARCHIVE"
        style="--sec-color:#0F26D4;--sec-next-color:${escapeHtml(firstColor)};--reveal:1;"
      >
        <div class="hero-kicker">
          <span>GLADSTONEOG // ${escapeHtml(meta.version || "SYS.2.8")}</span>
          <span>·</span>
          <span>INDEX 01–${pad2(games.length)}</span>
        </div>

        <div class="hero-extruded-wrap">
          <h1 class="extruded-title">WEB GAMES<br />ARCHIVE</h1>
        </div>

        <p class="hero-tagline">
          ${escapeHtml(meta.tagline || "Original browser multiplayer games and classic WebAssembly ports — zero-install online play over WebRTC P2P & Cloudflare Durable Objects.")}
        </p>

        <div class="hero-metrics-plate">
          <div class="hero-metric-cell">
            <span class="hero-metric-val">${pad2(liveCount)}</span>
            <span class="hero-metric-lbl">Deployed</span>
          </div>
          <div class="hero-metric-cell">
            <span class="hero-metric-val">${pad2(stagedCount)}</span>
            <span class="hero-metric-lbl">Staged</span>
          </div>
          <div class="hero-metric-cell">
            <span class="hero-metric-val">P2P</span>
            <span class="hero-metric-lbl">WebRTC + DO</span>
          </div>
        </div>
      </section>
    `;

    // Left Index starts with Intro
    let indexHtml = `
      <button type="button" class="index-item is-active" data-section-id="intro">
        <span class="index-item-label">00 · Archive Intro</span>
        <span class="index-item-dot"></span>
      </button>
    `;

    // Render all 13 Game Sections
    games.forEach((game, idx) => {
      const nextGame = games[idx + 1];
      const secColor = (game.theme && game.theme.primary) || "#1D4ED8";
      const nextColor = (nextGame && nextGame.theme && nextGame.theme.primary) || "#07080A";
      const isLive = game.status === "live";
      const statusLabel = isLive ? "ONLINE" : "STAGED";
      const statusClass = isLive ? "section-status-pill--live" : "section-status-pill--staged";
      const schematicSvg =
        typeof window.getGameSchematic === "function" ? window.getGameSchematic(game, "panel") : "";

      const highlightsHtml = (game.highlights || [])
        .map((h) => `<li>${escapeHtml(h)}</li>`)
        .join("");

      const controlsHtml = (game.controls || [])
        .map(
          (c) => `
          <div class="control-keycap">
            <kbd>${escapeHtml(c.keys)}</kbd>
            <span>${escapeHtml(c.action)}</span>
          </div>`
        )
        .join("");

      sectionsHtml += `
        <section
          class="ribbon-section ${isLive ? "" : "is-staged"}"
          data-section-id="${escapeHtml(game.id)}"
          data-section-code="${escapeHtml(game.code)}"
          data-section-title="${escapeHtml(game.title)}"
          data-category="${escapeHtml(Array.isArray(game.category) ? game.category.join(",") : game.category)}"
          style="--sec-color:${escapeHtml(secColor)};--sec-next-color:${escapeHtml(nextColor)};--reveal:0.5;"
        >
          <div class="section-inner">
            <!-- Extruded 3D Title Standing Off Plane -->
            <div class="section-title-stage">
              <div class="section-meta-kicker">
                <span>${escapeHtml(game.serial)} // ${escapeHtml(game.modeLabel)}</span>
                <span class="section-status-pill ${statusClass}">${statusLabel}</span>
              </div>
              <h2 class="section-title-3d">${escapeHtml(game.title)}</h2>
              <p class="section-subtitle">${escapeHtml(game.subtitle)}</p>
            </div>

            <!-- Raised 2.5D Glass Panel with CAD Dimensions -->
            <div class="cad-frame-wrap">
              <span class="cad-dim-top" aria-hidden="true">x(t) // Δz = 42mm</span>
              <span class="cad-dim-left" aria-hidden="true">0.6 m · ELEV</span>
              <span class="cad-dim-bottom" aria-hidden="true">SPAN 0.9 m // WASM-NET</span>

              <article class="glass-panel">
                <div class="panel-header">
                  <div class="panel-badges">
                    <span class="panel-chip">${escapeHtml(game.serial)} · ${escapeHtml(game.code)}</span>
                    <span class="panel-chip">${escapeHtml(game.players)}</span>
                    <span class="panel-chip">${escapeHtml(game.year)}</span>
                  </div>
                  <div class="panel-actions">
                    <button
                      type="button"
                      class="btn-copy-link"
                      data-copy-url="${escapeHtml(game.url)}"
                      data-game-title="${escapeHtml(game.title)}"
                    >
                      COPY URL
                    </button>
                    <a
                      href="${isLive ? escapeHtml(game.url) : "#"}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn-launch ${isLive ? "" : "is-disabled"}"
                      data-launch-id="${escapeHtml(game.id)}"
                      ${isLive ? "" : 'aria-disabled="true" tabindex="-1"'}
                    >
                      <span>${isLive ? "LAUNCH GAME" : "STAGED"}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>

                <div class="panel-body">
                  <div class="panel-visual-col">
                    <div class="panel-schematic-box">
                      ${schematicSvg}
                    </div>
                    <!-- 2.5D Constellation Node Graph -->
                    <div class="constellation-cluster" aria-hidden="true">
                      <svg class="constellation-lines" viewBox="0 0 300 112" preserveAspectRatio="none">
                        <line x1="150" y1="56" x2="48" y2="18" />
                        <line x1="150" y1="56" x2="252" y2="20" />
                        <line x1="150" y1="56" x2="54" y2="94" />
                        <line x1="150" y1="56" x2="250" y2="94" />
                        <circle cx="48" cy="18" r="2.5" />
                        <circle cx="252" cy="20" r="2.5" />
                        <circle cx="54" cy="94" r="2.5" />
                        <circle cx="250" cy="94" r="2.5" />
                      </svg>
                      <div class="constellation-hub">${escapeHtml(game.code)}</div>
                      <div class="constellation-node constellation-node--tl">${escapeHtml(game.players)}</div>
                      <div class="constellation-node constellation-node--tr">${escapeHtml(game.year)}</div>
                      <div class="constellation-node constellation-node--bl">${escapeHtml(statusLabel)}</div>
                      <div class="constellation-node constellation-node--br">${escapeHtml(game.serial)} / ${pad2(games.length)}</div>
                    </div>
                  </div>
                  <div class="panel-details">
                    <p class="panel-summary">${escapeHtml(game.summary)}</p>
                    <ul class="panel-highlights">${highlightsHtml}</ul>
                    <div class="panel-controls">${controlsHtml}</div>
                  </div>
                </div>
              </article>
            </div>

            <!-- 4-Column Fine-Print Spec Row -->
            <div class="fineprint-grid">
              <div class="fineprint-col">
                <strong>01 // Runtime Engine</strong>
                ${escapeHtml(game.engine)}
              </div>
              <div class="fineprint-col">
                <strong>02 // Network Layer</strong>
                ${escapeHtml(game.network)}
              </div>
              <div class="fineprint-col">
                <strong>03 // Mode &amp; Scale</strong>
                ${escapeHtml(game.modeLabel)} · ${escapeHtml(game.players)}
              </div>
              <div class="fineprint-col">
                <strong>04 // Endpoint Node</strong>
                ${escapeHtml(String(game.url || "").replace(/^https?:\/\//i, "").replace(/\/$/, ""))}
              </div>
            </div>
          </div>
        </section>
      `;

      indexHtml += `
        <button type="button" class="index-item" data-section-id="${escapeHtml(game.id)}">
          <span class="index-item-label">${escapeHtml(game.serial)} · ${escapeHtml(game.title)}</span>
          <span class="index-item-dot"></span>
        </button>
      `;
    });

    sectionsHtml += `
      <footer class="ribbon-endcap" style="--end-color:${escapeHtml(lastColor)};">
        <div>GLADSTONEOG // JOHANSANS999 — END OF ARCHIVE (${pad2(games.length)} TITLES)</div>
        <div>ZERO-INSTALL BROWSER MULTIPLAYER · WEBRTC P2P &amp; CLOUDFLARE DURABLE OBJECTS</div>
      </footer>
    `;

    ribbonTrack.innerHTML = sectionsHtml;
    hudIndexList.innerHTML = indexHtml;
  }

  /* --------------------------------------------------------------------------
     FILTERING
     -------------------------------------------------------------------------- */
  function applyFilter(filter) {
    activeFilter = filter;
    const labelMap = {
      all: `ALL (${games.length})`,
      versus: `VERSUS (${games.filter((g) => matchesFilter(g, "versus")).length})`,
      coop: `CO-OP (${games.filter((g) => matchesFilter(g, "coop")).length})`,
    };
    if (filterCurrentLabel) {
      filterCurrentLabel.textContent = labelMap[filter] || labelMap.all;
    }

    if (filterDropdownMenu) {
      filterDropdownMenu.querySelectorAll(".filter-option").forEach((btn) => {
        const active = btn.dataset.filter === filter;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    const visibleGameIds = new Set(["intro"]);
    games.forEach((g) => {
      if (matchesFilter(g, filter)) visibleGameIds.add(g.id);
    });

    ribbonTrack.querySelectorAll(".ribbon-section[data-section-id]").forEach((sec) => {
      sec.classList.toggle("is-hidden", !visibleGameIds.has(sec.dataset.sectionId));
    });

    hudIndexList.querySelectorAll(".index-item[data-section-id]").forEach((item) => {
      item.classList.toggle("is-hidden", !visibleGameIds.has(item.dataset.sectionId));
    });

    window.scrollTo({ top: 0, behavior: "auto" });
    if (window.RibbonEngine) {
      window.RibbonEngine.refreshSections({ resetToTop: true });
    }
    if (audio) audio.click();
  }

  /* --------------------------------------------------------------------------
     HUD & INTERACTION BINDINGS
     -------------------------------------------------------------------------- */
  function syncAudioUI() {
    if (!audio || !audioToggle) return;
    const on = audio.isEnabled();
    audioToggle.setAttribute("aria-pressed", on ? "true" : "false");
    if (audioToggleLabel) audioToggleLabel.textContent = on ? "SFX ON" : "SFX";
  }

  function updateUtcClock() {
    if (!railClock) return;
    const now = new Date();
    const hh = pad2(now.getUTCHours());
    const mm = pad2(now.getUTCMinutes());
    const ss = pad2(now.getUTCSeconds());
    railClock.textContent = `UTC ${hh}:${mm}:${ss}`;
  }

  function bindEvents() {
    // Filter dropdown open/close
    if (filterDropdownBtn && filterDropdownWrap) {
      filterDropdownBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = filterDropdownWrap.classList.toggle("is-open");
        filterDropdownBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });

      document.addEventListener("click", (e) => {
        if (!filterDropdownWrap.contains(e.target)) {
          filterDropdownWrap.classList.remove("is-open");
          filterDropdownBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    if (filterDropdownMenu) {
      filterDropdownMenu.addEventListener("click", (e) => {
        const opt = e.target.closest(".filter-option");
        if (!opt) return;
        applyFilter(opt.dataset.filter || "all");
        filterDropdownWrap.classList.remove("is-open");
        filterDropdownBtn.setAttribute("aria-expanded", "false");
      });
    }

    // Left index click -> smooth scroll to section
    if (hudIndexList) {
      hudIndexList.addEventListener("click", (e) => {
        const btn = e.target.closest(".index-item");
        if (!btn) return;
        if (audio) audio.click();
        if (window.RibbonEngine) {
          window.RibbonEngine.scrollToSection(btn.dataset.sectionId);
        }
        if (hudIndex && hudIndex.classList.contains("is-mobile-open")) {
          hudIndex.classList.remove("is-mobile-open");
          if (mobileIndexToggle) mobileIndexToggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    if (mobileIndexToggle && hudIndex) {
      mobileIndexToggle.addEventListener("click", () => {
        const open = hudIndex.classList.toggle("is-mobile-open");
        mobileIndexToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    // Copy URL & Launch buttons
    if (ribbonTrack) {
      ribbonTrack.addEventListener("click", async (e) => {
        const copyBtn = e.target.closest(".btn-copy-link");
        if (copyBtn) {
          const url = copyBtn.dataset.copyUrl;
          const title = copyBtn.dataset.gameTitle || "Game";
          try {
            await navigator.clipboard.writeText(url);
            if (audio) audio.copy();
            showToast(`COPIED ${title} URL`);
          } catch (_) {
            showToast(url);
          }
          return;
        }

        const launchLink = e.target.closest(".btn-launch");
        if (launchLink) {
          if (launchLink.classList.contains("is-disabled")) {
            e.preventDefault();
            if (audio) audio.locked();
            showToast("UNIT STAGED // COMING SOON");
          } else if (audio) {
            audio.launch();
          }
        }
      });
    }

    // Audio Toggle
    if (audioToggle && audio) {
      audioToggle.addEventListener("click", () => {
        audio.toggle();
        syncAudioUI();
      });
    }

    // Back to top
    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        if (audio) audio.click();
        if (window.RibbonEngine) window.RibbonEngine.scrollToTop();
      });
    }

    if (hudBrandLink) {
      hudBrandLink.addEventListener("click", (e) => {
        e.preventDefault();
        if (audio) audio.click();
        if (window.RibbonEngine) window.RibbonEngine.scrollToTop();
      });
    }

    // Keyboard navigation: ArrowUp / ArrowDown jumps sections, Enter launches active game
    window.addEventListener("keydown", (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (!window.RibbonEngine) return;

      const ids = window.RibbonEngine.getVisibleIds();
      if (!ids.length) return;
      const curId = window.RibbonEngine.getCurrentId();
      const curIdx = Math.max(0, ids.indexOf(curId));

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        const nextIdx = Math.min(ids.length - 1, curIdx + 1);
        window.RibbonEngine.scrollToSection(ids[nextIdx]);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        const prevIdx = Math.max(0, curIdx - 1);
        window.RibbonEngine.scrollToSection(ids[prevIdx]);
      } else if (e.key === "Enter" && curId && curId !== "intro") {
        const activeBtn = document.activeElement;
        if (activeBtn && (activeBtn.tagName === "A" || activeBtn.tagName === "BUTTON")) return;
        const game = games.find((g) => g.id === curId);
        if (game && game.status === "live" && game.url) {
          if (audio) audio.launch();
          window.open(game.url, "_blank", "noopener,noreferrer");
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
     CUSTOM CONTEXT MENU (Launch Game / Copy URL)
     -------------------------------------------------------------------------- */
  function initContextMenu() {
    if (!ctxMenu || !ctxMenuHead) return;
    const launchBtn = ctxMenu.querySelector('.ctx-item[data-action="launch"]');
    let activeCtxGame = null;

    function resolveContextGame(target) {
      let id = null;
      const indexBtn = target && target.closest ? target.closest(".index-item[data-section-id]") : null;
      if (indexBtn && indexBtn.dataset.sectionId !== "intro") {
        id = indexBtn.dataset.sectionId;
      }
      if (!id) {
        const sec = target && target.closest ? target.closest(".ribbon-section[data-section-id]") : null;
        if (sec && sec.dataset.sectionId !== "intro") {
          id = sec.dataset.sectionId;
        }
      }
      if (!id && window.RibbonEngine) {
        const cur = window.RibbonEngine.getCurrentId();
        if (cur && cur !== "intro") id = cur;
      }

      let game = id ? games.find((g) => g.id === id) : null;
      if (!game && window.RibbonEngine) {
        const firstGameId = window.RibbonEngine.getVisibleIds().find((vid) => vid !== "intro");
        if (firstGameId) game = games.find((g) => g.id === firstGameId) || null;
      }
      return game || games[0] || null;
    }

    function closeMenu() {
      if (ctxMenu.hidden) return;
      ctxMenu.classList.remove("is-open");
      ctxMenu.hidden = true;
      activeCtxGame = null;
    }

    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      const game = resolveContextGame(e.target);
      if (!game) return;

      activeCtxGame = game;
      ctxMenuHead.textContent = `${game.serial} · ${game.title}`;
      if (launchBtn) {
        launchBtn.disabled = game.status !== "live";
      }

      ctxMenu.hidden = false;
      ctxMenu.classList.remove("is-open");

      const w = ctxMenu.offsetWidth || 200;
      const h = ctxMenu.offsetHeight || 110;
      const x = Math.max(8, Math.min(window.innerWidth - w - 8, e.clientX));
      const y = Math.max(8, Math.min(window.innerHeight - h - 8, e.clientY));
      ctxMenu.style.left = `${x}px`;
      ctxMenu.style.top = `${y}px`;

      requestAnimationFrame(() => ctxMenu.classList.add("is-open"));
      if (audio) audio.tick();
    });

    ctxMenu.addEventListener("click", async (e) => {
      const btn = e.target.closest(".ctx-item");
      if (!btn || btn.disabled || !activeCtxGame) return;

      const game = activeCtxGame;
      const action = btn.dataset.action;
      closeMenu();

      if (action === "launch" && game.status === "live" && game.url) {
        if (audio) audio.launch();
        window.open(game.url, "_blank", "noopener,noreferrer");
      } else if (action === "copy" && game.url) {
        try {
          await navigator.clipboard.writeText(game.url);
          if (audio) audio.copy();
          showToast(`COPIED ${game.title} URL`);
        } catch (_) {
          showToast(game.url);
        }
      }
    });

    document.addEventListener("click", (e) => {
      if (!ctxMenu.hidden && !ctxMenu.contains(e.target)) closeMenu();
    });
    window.addEventListener("scroll", closeMenu, { passive: true });
    window.addEventListener("blur", closeMenu);
    window.addEventListener("resize", closeMenu, { passive: true });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* --------------------------------------------------------------------------
     BOOTSTRAP
     -------------------------------------------------------------------------- */
  function init() {
    runPreloader();
    initCursor();
    initBrandGlitch();
    initContextMenu();
    syncAudioUI();
    updateUtcClock();
    setInterval(updateUtcClock, 1000);

    if (window.Scene && sceneBackdrop) {
      window.Scene.init(sceneBackdrop);
    }

    buildPortal();
    bindEvents();

    if (window.RibbonEngine) {
      window.RibbonEngine.init({
        trackEl: ribbonTrack,
        tiltEl: stageTilt,
        spacerEl: scrollSpacer,
        leaderPathsEl: leaderPaths,
        onActiveChange(metric) {
          if (!metric) return;

          if (hudIndexList) {
            hudIndexList.querySelectorAll(".index-item").forEach((item) => {
              item.classList.toggle("is-active", item.dataset.sectionId === metric.id);
            });
          }

          if (hudActiveCode) hudActiveCode.textContent = metric.code || "SYS";
          if (hudActiveTitle) hudActiveTitle.textContent = metric.title || "ARCHIVE";

          const ids = window.RibbonEngine.getVisibleIds();
          const idx = Math.max(0, ids.indexOf(metric.id));
          if (hudIndexCounter) {
            hudIndexCounter.textContent = `${pad2(idx)} / ${pad2(Math.max(0, ids.length - 1))}`;
          }

          if (hasMounted && audio) {
            audio.tick();
          }
          hasMounted = true;
        },
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
