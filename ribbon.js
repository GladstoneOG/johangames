/**
 * ============================================================================
 * GLADSTONEOG // 3D RIBBON SCROLL & DOM LEADER-LINE ENGINE
 * ============================================================================
 * - 1.25x closer zoom on desktop, smooth idle forward tilt (34° -> 8°)
 * - Real DOM-rect SVG leader lines (1 main thick + up to 5 staggered thin)
 * - Section visibility culling, zero layout reads after writes, hidden-tab pause
 * ============================================================================
 */

(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const BASE_Y_OFFSET = 96;
  const SCROLL_TILT_DESKTOP = 34;
  const IDLE_TILT_DESKTOP = 8;
  const SCROLL_TILT_MOBILE = 20;
  const IDLE_TILT_MOBILE = 6;
  const IDLE_DELAY_MS = 90;
  const STAGE_SCALE_DESKTOP = 1.25;
  const MAX_THIN_LINES = 5;

  let trackEl = null;
  let tiltEl = null;
  let spacerEl = null;
  let leaderPathsEl = null;
  let endcapEl = null;

  let sectionEls = [];
  let sectionMetrics = [];
  let indexPoints = [];
  let endcapTop = 0;
  let endcapHeight = 320;
  let lastEndcapVis = null;

  let targetY = 0;
  let smoothY = 0;
  let maxScrollY = 1;
  let currentActiveId = null;
  let activeMetricRef = null;
  let activatedAt = 0;
  let lastScrollTime = 0;

  let currentTilt = SCROLL_TILT_DESKTOP;
  let lastLiveTilt = -999;

  let targetMouseX = 0;
  let targetMouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let isReducedMotion = false;
  let isMobile = false;
  let rafId = null;
  let callbacks = {};

  // Persistent SVG leader line nodes
  let leaderBuilt = false;
  let glowPathEl = null;
  let mainPathEl = null;
  let mainDotEl = null;
  let thinNodes = []; // [{ path, dot }]
  let mainEndX = null;
  let mainEndY = null;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    const u = 1 - t;
    return 1 - u * u * u;
  }

  function createSvgEl(tag, cls) {
    const el = document.createElementNS(SVG_NS, tag);
    if (cls) el.setAttribute("class", cls);
    return el;
  }

  function ensureLeaderNodes() {
    if (leaderBuilt || !leaderPathsEl) return;
    leaderPathsEl.innerHTML = "";

    glowPathEl = createSvgEl("path", "leader-path-glow");
    mainPathEl = createSvgEl("path", "leader-path--main");
    mainDotEl = createSvgEl("circle", "leader-anchor-dot");
    mainDotEl.setAttribute("r", "3.4");

    leaderPathsEl.appendChild(glowPathEl);
    leaderPathsEl.appendChild(mainPathEl);
    leaderPathsEl.appendChild(mainDotEl);

    thinNodes = [];
    for (let i = 0; i < MAX_THIN_LINES; i++) {
      const path = createSvgEl("path", "leader-path--thin");
      const dot = createSvgEl("circle", "leader-anchor-dot--thin");
      dot.setAttribute("r", "2.2");
      leaderPathsEl.appendChild(path);
      leaderPathsEl.appendChild(dot);
      thinNodes.push({ path, dot });
    }

    leaderBuilt = true;
  }

  function hideAllLeaderNodes() {
    if (!leaderBuilt) return;
    glowPathEl.style.display = "none";
    mainPathEl.style.display = "none";
    mainDotEl.style.display = "none";
    for (let i = 0; i < thinNodes.length; i++) {
      thinNodes[i].path.style.display = "none";
      thinNodes[i].dot.style.display = "none";
    }
  }

  function measureLayout() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    isMobile = vw < 768;
    isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!trackEl) return;

    sectionMetrics = [];
    let runningTop = 0;

    for (let i = 0; i < sectionEls.length; i++) {
      const el = sectionEls[i];
      if (el.classList.contains("is-hidden")) continue;

      const h = el.offsetHeight || 820;
      const isHero = el.classList.contains("ribbon-hero");
      const titleEl = el.querySelector(isHero ? ".extruded-title" : ".section-title-3d");

      const targetSelectors = isHero
        ? [".hero-tagline", ".hero-metrics-plate"]
        : [
            ".section-subtitle",
            ".panel-schematic-box",
            ".constellation-cluster",
            ".panel-highlights",
            ".panel-controls",
          ];

      const targetEls = [];
      for (let s = 0; s < targetSelectors.length; s++) {
        const node = el.querySelector(targetSelectors[s]);
        if (node) targetEls.push(node);
      }

      sectionMetrics.push({
        id: el.dataset.sectionId,
        code: el.dataset.sectionCode || "SYS",
        title: el.dataset.sectionTitle || "",
        el,
        titleEl,
        targetEls,
        top: runningTop,
        height: h,
        lastReveal: -1,
        lastVis: null,
      });

      runningTop += h;
    }

    endcapEl = trackEl.querySelector(".ribbon-endcap");
    endcapTop = runningTop;
    endcapHeight = endcapEl ? endcapEl.offsetHeight || 320 : 320;
    lastEndcapVis = null;

    const totalTrackHeight = trackEl.offsetHeight || runningTop + endcapHeight;
    maxScrollY = Math.max(1, totalTrackHeight - vh * 0.78);

    if (spacerEl && !isReducedMotion) {
      spacerEl.style.height = `${Math.round(maxScrollY + vh)}px`;
    } else if (spacerEl) {
      spacerEl.style.height = "0px";
    }

    // Cache fixed left index dot coordinates
    const indexEls = document.querySelectorAll(".index-item:not(.is-hidden)");
    indexPoints = [];
    indexEls.forEach((btn) => {
      const rect = btn.getBoundingClientRect();
      indexPoints.push({
        id: btn.dataset.sectionId,
        x: rect.right + 6,
        y: rect.top + rect.height * 0.5,
      });
    });

    targetY = Math.min(window.scrollY || 0, maxScrollY);
    if (isReducedMotion) {
      smoothY = targetY;
    }

    activeMetricRef = sectionMetrics.find((m) => m.id === currentActiveId) || sectionMetrics[0] || null;
  }

  function readActiveRects(metric) {
    if (!metric || !metric.titleEl || isMobile || isReducedMotion) return null;

    const titleRect = metric.titleEl.getBoundingClientRect();
    if (titleRect.bottom < 0 || titleRect.top > vh || titleRect.width <= 0) {
      return null;
    }

    const titleAnchor = {
      x: clamp(titleRect.left - 4, 40, vw - 24),
      y: clamp(titleRect.top + titleRect.height * 0.5, 58, vh - 24),
    };

    const targetAnchors = [];
    for (let i = 0; i < metric.targetEls.length && i < MAX_THIN_LINES; i++) {
      const r = metric.targetEls[i].getBoundingClientRect();
      if (r.width <= 0 || r.bottom < -40 || r.top > vh + 40) {
        targetAnchors.push(null);
      } else {
        targetAnchors.push({
          x: clamp(r.left - 2, 40, vw - 24),
          y: clamp(r.top + r.height * 0.5, 58, vh - 24),
        });
      }
    }

    return { titleAnchor, targetAnchors };
  }

  function updateLeaderLines(now, metric, rects) {
    ensureLeaderNodes();
    if (!leaderBuilt || isMobile || isReducedMotion || !metric || !rects) {
      hideAllLeaderNodes();
      return;
    }

    const src = indexPoints.find((p) => p.id === metric.id);
    if (!src) {
      hideAllLeaderNodes();
      return;
    }

    const { titleAnchor, targetAnchors } = rects;

    // Snap main line smoothly toward titleAnchor (0.25 lerp per frame)
    if (mainEndX === null || mainEndY === null) {
      mainEndX = titleAnchor.x;
      mainEndY = titleAnchor.y;
    } else {
      mainEndX = lerp(mainEndX, titleAnchor.x, 0.25);
      mainEndY = lerp(mainEndY, titleAnchor.y, 0.25);
    }

    const dx = Math.max(src.x + 24, mainEndX);
    const dy = mainEndY;
    const ctrl1X = src.x + (dx - src.x) * 0.45;
    const ctrl2X = src.x + (dx - src.x) * 0.65;
    const mainD = `M ${src.x.toFixed(1)} ${src.y.toFixed(1)} C ${ctrl1X.toFixed(1)} ${src.y.toFixed(1)}, ${ctrl2X.toFixed(1)} ${dy.toFixed(1)}, ${dx.toFixed(1)} ${dy.toFixed(1)}`;

    glowPathEl.style.display = "";
    mainPathEl.style.display = "";
    mainDotEl.style.display = "";
    glowPathEl.setAttribute("d", mainD);
    mainPathEl.setAttribute("d", mainD);
    mainDotEl.setAttribute("cx", dx.toFixed(1));
    mainDotEl.setAttribute("cy", dy.toFixed(1));

    // Staggered thin lines to subtitle, schematic, constellation, highlights, controls
    for (let i = 0; i < MAX_THIN_LINES; i++) {
      const node = thinNodes[i];
      const tgt = targetAnchors[i];

      if (!tgt) {
        node.path.style.display = "none";
        node.dot.style.display = "none";
        continue;
      }

      const rawP = clamp((now - activatedAt - 120 - i * 110) / 380, 0, 1);
      if (rawP <= 0.005) {
        node.path.style.display = "none";
        node.dot.style.display = "none";
        continue;
      }

      const p = easeOutCubic(rawP);
      const fanSy = src.y + (i - 2) * 3;
      const tx = lerp(dx, Math.max(src.x + 24, tgt.x), p);
      const ty = lerp(dy, tgt.y, p);
      const tc1 = src.x + (tx - src.x) * 0.42;
      const tc2 = src.x + (tx - src.x) * 0.68;

      const thinD = `M ${src.x.toFixed(1)} ${fanSy.toFixed(1)} C ${tc1.toFixed(1)} ${fanSy.toFixed(1)}, ${tc2.toFixed(1)} ${ty.toFixed(1)}, ${tx.toFixed(1)} ${ty.toFixed(1)}`;

      node.path.style.display = "";
      node.dot.style.display = "";
      node.path.setAttribute("d", thinD);
      node.path.style.opacity = (p * 0.4).toFixed(3);
      node.dot.setAttribute("cx", tx.toFixed(1));
      node.dot.setAttribute("cy", ty.toFixed(1));
      node.dot.style.opacity = (p * 0.65).toFixed(3);
    }
  }

  function tick(now) {
    rafId = requestAnimationFrame(tick);

    if (document.hidden || isReducedMotion) return;

    // 1. ALL DOM READS FIRST (before any transform/style writes)
    const measuredRects = readActiveRects(activeMetricRef);

    // 2. Smooth scroll lerp & idle tilt state
    const dy = targetY - smoothY;
    if (Math.abs(dy) > 0.5) {
      lastScrollTime = now;
    }
    smoothY += dy * 0.11;
    if (Math.abs(dy) < 0.08) smoothY = targetY;

    const isScrolling = now - lastScrollTime <= IDLE_DELAY_MS;
    const scrollTilt = isMobile ? SCROLL_TILT_MOBILE : SCROLL_TILT_DESKTOP;
    const idleTilt = isMobile ? IDLE_TILT_MOBILE : IDLE_TILT_DESKTOP;
    const desiredTilt = isScrolling ? scrollTilt : idleTilt;
    const tiltFactor = desiredTilt > currentTilt ? 0.14 : 0.09;
    currentTilt += (desiredTilt - currentTilt) * tiltFactor;

    // Smooth mouse parallax lerp (±3 deg)
    smoothMouseX += (targetMouseX - smoothMouseX) * 0.08;
    smoothMouseY += (targetMouseY - smoothMouseY) * 0.08;

    // 3. DOM WRITES
    if (trackEl) {
      const yPos = BASE_Y_OFFSET - smoothY;
      trackEl.style.transform = `translate3d(0, ${yPos.toFixed(2)}px, 0)`;

      if (Math.abs(currentTilt - lastLiveTilt) > 0.05) {
        lastLiveTilt = currentTilt;
        trackEl.style.setProperty("--live-tilt", `${currentTilt.toFixed(2)}deg`);
      }
    }

    if (tiltEl) {
      const scale = isMobile ? 1 : STAGE_SCALE_DESKTOP;
      const rotX = isMobile ? currentTilt : currentTilt + smoothMouseY * 2.2;
      const rotY = isMobile ? 0 : smoothMouseX * 2.8;
      const rotZ = isMobile ? 0 : smoothMouseX * -0.6;
      tiltEl.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale})`;
    }

    // Determine active section, reveal progress, and cull off-screen sections
    const focusLine = smoothY + vh * 0.24;
    let activeMetric = sectionMetrics[0] || null;

    for (let i = 0; i < sectionMetrics.length; i++) {
      const m = sectionMetrics[i];
      const relTop = m.top - smoothY;
      const isVis = relTop + m.height >= -1.6 * vh && relTop <= 2.4 * vh;
      if (m.lastVis !== isVis) {
        m.lastVis = isVis;
        m.el.style.visibility = isVis ? "visible" : "hidden";
      }

      if (isVis) {
        const mid = m.top + m.height * 0.45;
        const dist = Math.abs(focusLine - mid);
        const rawReveal = 1 - clamp((dist - m.height * 0.16) / (m.height * 0.72), 0, 1);
        const reveal = clamp(rawReveal, 0.2, 1);

        if (Math.abs(reveal - m.lastReveal) > 0.01) {
          m.lastReveal = reveal;
          m.el.style.setProperty("--reveal", reveal.toFixed(3));
        }
      }

      if (focusLine >= m.top && focusLine < m.top + m.height) {
        activeMetric = m;
      }
    }

    if (endcapEl) {
      const relEnd = endcapTop - smoothY;
      const endVis = relEnd + endcapHeight >= -1.6 * vh && relEnd <= 2.4 * vh;
      if (lastEndcapVis !== endVis) {
        lastEndcapVis = endVis;
        endcapEl.style.visibility = endVis ? "visible" : "hidden";
      }
    }

    if (activeMetric && activeMetric.id !== currentActiveId) {
      currentActiveId = activeMetric.id;
      activeMetricRef = activeMetric;
      activatedAt = now;
      if (typeof callbacks.onActiveChange === "function") {
        callbacks.onActiveChange(activeMetric);
      }
    } else if (!activeMetricRef && activeMetric) {
      activeMetricRef = activeMetric;
    }

    updateLeaderLines(now, activeMetricRef, measuredRects);

    if (window.Scene && typeof window.Scene.update === "function") {
      const progress = maxScrollY > 0 ? smoothY / maxScrollY : 0;
      window.Scene.update(progress, smoothY, activeMetricRef ? activeMetricRef.title : "");
    }
  }

  function handleScroll() {
    targetY = Math.min(window.scrollY || 0, maxScrollY);
    lastScrollTime = performance.now();
  }

  function handleMouseMove(e) {
    if (isMobile || isReducedMotion) return;
    targetMouseX = (e.clientX / Math.max(1, vw) - 0.5) * 2;
    targetMouseY = (e.clientY / Math.max(1, vh) - 0.5) * -2;
  }

  const RibbonEngine = {
    init(opts) {
      trackEl = opts.trackEl;
      tiltEl = opts.tiltEl;
      spacerEl = opts.spacerEl;
      leaderPathsEl = opts.leaderPathsEl;
      callbacks = opts || {};

      lastScrollTime = performance.now();
      activatedAt = lastScrollTime;

      this.refreshSections();

      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", () => measureLayout(), { passive: true });
      window.addEventListener("mousemove", handleMouseMove, { passive: true });

      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    },

    refreshSections(opts = {}) {
      if (!trackEl) return;
      sectionEls = Array.from(trackEl.querySelectorAll(".ribbon-section"));
      if (opts.resetToTop) {
        targetY = 0;
        smoothY = 0;
        currentActiveId = null;
        activeMetricRef = null;
        mainEndX = null;
        mainEndY = null;
      }
      requestAnimationFrame(() => {
        measureLayout();
        if (sectionMetrics.length > 0) {
          const active = sectionMetrics.find((m) => m.id === currentActiveId) || sectionMetrics[0];
          currentActiveId = active.id;
          activeMetricRef = active;
          activatedAt = performance.now();
          if (typeof callbacks.onActiveChange === "function") {
            callbacks.onActiveChange(active);
          }
        }
      });
    },

    scrollToSection(sectionId) {
      const m = sectionMetrics.find((item) => item.id === sectionId);
      if (!m) return;

      if (isReducedMotion) {
        m.el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      const dest = Math.max(0, Math.min(maxScrollY, m.top - 18));
      window.scrollTo({ top: dest, behavior: "smooth" });
    },

    scrollToTop() {
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    getVisibleIds() {
      return sectionMetrics.map((m) => m.id);
    },

    getCurrentId() {
      return currentActiveId;
    },
  };

  window.RibbonEngine = RibbonEngine;
})();
