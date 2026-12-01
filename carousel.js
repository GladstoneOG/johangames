/**
 * ============================================================================
 * GLADSTONEOG // 3D COLLECTIBLE CARTRIDGE TURNTABLE ENGINE
 * ============================================================================
 * - Critically-damped spring physics for silky, non-jarring slide transitions
 * - Generously spaced curved 5-card arc with lightweight depth-of-field blur
 *   and fade on out-of-focus flanking cartridges
 * - Strict painter's-order z-index stacking (zero 3D polygon clipping)
 * - Spin Random roulette mode with velocity-scaled audio detents
 * ============================================================================
 */

(function () {
  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function shortestIndexDelta(fromIdx, toIdx, count) {
    if (count <= 0) return 0;
    let d = (toIdx - fromIdx) % count;
    if (d > count / 2) d -= count;
    if (d < -count / 2) d += count;
    return d;
  }

  let stageEl = null;
  let ringEl = null;
  let cardEls = [];
  let items = [];
  let callbacks = {};

  // Critically-damped spring state
  let pos = 0;
  let targetPos = 0;
  let springVel = 0;
  let lastSnappedIndex = -1;
  let lastTickIndex = 0;

  let isDragging = false;
  let dragStartX = 0;
  let dragStartPos = 0;
  let lastDragX = 0;
  let lastDragTime = 0;
  let dragMovedPx = 0;
  let activePointerId = null;
  let pointerCaptured = false;

  let isRoulette = false;
  let rouletteEndCallback = null;

  let rafId = null;
  let lastFrameTime = performance.now();
  let isReducedMotion = false;
  let wheelLockTimer = null;
  let activeCardEl = null;

  function getArcMetrics() {
    const w = window.innerWidth;
    if (w < 640) {
      return { spacing: 245, maxVisible: 1.75 };
    }
    if (w < 1024) {
      return { spacing: 295, maxVisible: 2.25 };
    }
    return { spacing: Math.min(355, w * 0.265), maxVisible: 2.45 };
  }

  function renderRing() {
    const count = cardEls.length;
    if (!count) return;

    const { spacing, maxVisible } = getArcMetrics();
    const activeWrapped = mod(Math.round(pos), count);

    for (let i = 0; i < count; i++) {
      const el = cardEls[i];
      let diff = (i - pos) % count;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;

      const absD = Math.abs(diff);
      if (absD > maxVisible) {
        if (el.style.visibility !== "hidden") {
          el.style.visibility = "hidden";
          el.style.pointerEvents = "none";
        }
        continue;
      }

      if (el.style.visibility !== "visible") {
        el.style.visibility = "visible";
      }

      // Smooth curved arc with generous breathing room between adjacent cartridges
      const x = diff * spacing * (1 - Math.min(0.18, absD * 0.065));
      const yLift = Math.pow(absD, 1.55) * 14;
      const rotY = -Math.max(-28, Math.min(28, diff * 14));
      const rotZ = Math.max(-4.5, Math.min(4.5, diff * 1.8));
      const scale = Math.max(0.68, 1 - absD * 0.145);

      // Lightweight depth-of-field fade & soft blur on non-focused cards
      const focusFade = Math.max(0, 1 - absD * 0.34);
      const edgeFade = absD > maxVisible - 0.45 ? Math.max(0, (maxVisible - absD) / 0.45) : 1;
      const opacity = focusFade * edgeFade;
      const blurPx = absD < 0.18 ? 0 : Math.min(3.2, (absD - 0.18) * 1.65);

      const zIndex = Math.round((maxVisible + 1 - absD) * 100);
      const isFront = i === activeWrapped && absD < 0.32;

      const frontFlag = isFront ? "1" : "0";
      if (el.dataset.frontState !== frontFlag) {
        el.dataset.frontState = frontFlag;
        el.classList.toggle("is-front", isFront);
        el.querySelectorAll(".cart-info-btn, .cart-play-btn").forEach((ctrl) => {
          if (isFront) {
            ctrl.removeAttribute("tabindex");
            ctrl.removeAttribute("aria-disabled");
          } else {
            ctrl.setAttribute("tabindex", "-1");
            ctrl.setAttribute("aria-disabled", "true");
          }
        });
      }
      el.style.zIndex = String(zIndex);
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : "none";
      el.style.pointerEvents = opacity > 0.28 ? "auto" : "none";
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${yLift.toFixed(1)}px, 0px) perspective(1200px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

      if (isFront) {
        activeCardEl = el;
      }
    }
  }

  function tick(now) {
    rafId = null;
    if (document.hidden) return;

    const dt = Math.min(0.035, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    const count = items.length;
    if (!count) return;

    let needsMore = false;

    if (isDragging) {
      needsMore = true;
    } else if (isRoulette) {
      const diff = targetPos - pos;
      pos += diff * Math.min(1, dt * 3.4);
      const curTick = Math.round(pos);
      if (curTick !== lastTickIndex) {
        lastTickIndex = curTick;
        if (typeof callbacks.onRouletteTick === "function") {
          callbacks.onRouletteTick(Math.min(1, Math.abs(diff) / 8));
        }
      }

      if (Math.abs(diff) < 0.015) {
        pos = targetPos;
        springVel = 0;
        isRoulette = false;
        const landedIdx = mod(Math.round(pos), count);
        lastSnappedIndex = landedIdx;
        if (typeof callbacks.onActiveChange === "function") {
          callbacks.onActiveChange(items[landedIdx], landedIdx, true);
        }
        if (typeof rouletteEndCallback === "function") {
          const cb = rouletteEndCallback;
          rouletteEndCallback = null;
          cb(items[landedIdx], landedIdx);
        }
      } else {
        needsMore = true;
      }
    } else if (isReducedMotion) {
      pos = targetPos;
      springVel = 0;
    } else {
      // Critically-damped spring integration (silky acceleration & gentle settle)
      const stiffness = 92;
      const damping = 18.8;
      const force = (targetPos - pos) * stiffness;
      springVel += (force - springVel * damping) * dt;
      pos += springVel * dt;

      if (Math.abs(targetPos - pos) > 0.0015 || Math.abs(springVel) > 0.004) {
        needsMore = true;
      } else {
        pos = targetPos;
        springVel = 0;
      }
    }

    renderRing();

    const nearestIdx = mod(Math.round(pos), count);
    if (!isRoulette && nearestIdx !== lastSnappedIndex) {
      lastSnappedIndex = nearestIdx;
      if (typeof callbacks.onActiveChange === "function") {
        callbacks.onActiveChange(items[nearestIdx], nearestIdx, false);
      }
    }

    if (needsMore) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function wake() {
    if (!rafId) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function onPointerDown(e) {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (e.target.closest("a, button")) return;
    isDragging = true;
    isRoulette = false;
    springVel = 0;
    dragStartX = e.clientX;
    lastDragX = e.clientX;
    dragStartPos = pos;
    lastDragTime = performance.now();
    dragMovedPx = 0;
    activePointerId = e.pointerId;
    pointerCaptured = false;
    stageEl.classList.add("is-dragging");
    wake();
  }

  function onPointerMove(e) {
    if (activeCardEl && !isDragging && !isReducedMotion) {
      const rect = activeCardEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const mx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const my = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        activeCardEl.style.setProperty("--mx", `${(mx * 100).toFixed(1)}%`);
        activeCardEl.style.setProperty("--my", `${(my * 100).toFixed(1)}%`);
      }
    }

    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    dragMovedPx = Math.max(dragMovedPx, Math.abs(dx));

    // Only capture pointer once a real drag begins so clicks on side cards fire cleanly
    if (!pointerCaptured && dragMovedPx > 4 && stageEl.setPointerCapture && activePointerId !== null) {
      try {
        stageEl.setPointerCapture(activePointerId);
        pointerCaptured = true;
      } catch (_) {}
    }

    const sensitivity = window.innerWidth < 640 ? 230 : 320;
    pos = dragStartPos - dx / sensitivity;
    targetPos = Math.round(pos);

    const now = performance.now();
    const dt = Math.max(8, now - lastDragTime);
    const stepDx = e.clientX - lastDragX;
    springVel = (-stepDx / sensitivity) / (dt / 1000);
    lastDragX = e.clientX;
    lastDragTime = now;
    wake();
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    stageEl.classList.remove("is-dragging");
    springVel = Math.max(-10, Math.min(10, springVel * 0.42));
    targetPos = Math.round(pos + springVel * 0.16);
    if (pointerCaptured && stageEl.releasePointerCapture) {
      try { stageEl.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    pointerCaptured = false;
    activePointerId = null;
    wake();
  }

  function onWheel(e) {
    if (!items.length) return;
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    const delta = absX > absY ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 5) return;
    e.preventDefault();

    if (wheelLockTimer) return;
    const dir = delta > 0 ? 1 : -1;
    ToyboxCarousel.step(dir);
    wheelLockTimer = setTimeout(() => {
      wheelLockTimer = null;
    }, 180);
  }

  const ToyboxCarousel = {
    init(opts) {
      stageEl = opts.stageEl;
      ringEl = opts.ringEl;
      callbacks = opts || {};
      isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (stageEl) {
        stageEl.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerup", onPointerUp, { passive: true });
        window.addEventListener("pointercancel", onPointerUp, { passive: true });
        stageEl.addEventListener("wheel", onWheel, { passive: false });
      }
      window.addEventListener("resize", () => renderRing(), { passive: true });
    },

    setItems(newItems, cardElements, startIndex = 0) {
      items = newItems || [];
      cardEls = cardElements || [];
      isRoulette = false;
      springVel = 0;
      pos = startIndex;
      targetPos = startIndex;
      lastSnappedIndex = startIndex;
      lastTickIndex = startIndex;

      cardEls.forEach((el, idx) => {
        el.addEventListener("click", (e) => {
          if (dragMovedPx > 8) return;
          if (e.target.closest("a, button")) return;
          const activeIdx = mod(Math.round(targetPos), items.length);
          if (idx === activeIdx) {
            if (typeof callbacks.onFrontClick === "function") {
              callbacks.onFrontClick(items[idx], idx);
            }
          } else {
            this.goTo(idx);
          }
        });
      });

      renderRing();
      if (items[startIndex] && typeof callbacks.onActiveChange === "function") {
        callbacks.onActiveChange(items[startIndex], startIndex, false);
      }
    },

    step(delta) {
      if (!items.length) return;
      isRoulette = false;
      targetPos = Math.round(targetPos) + delta;
      wake();
    },

    goTo(index) {
      const count = items.length;
      if (!count) return;
      isRoulette = false;
      const curWrapped = mod(Math.round(pos), count);
      const delta = shortestIndexDelta(curWrapped, index, count);
      targetPos = Math.round(pos) + delta;
      wake();
    },

    spinRandom(onLand) {
      const count = items.length;
      if (count <= 1) return;
      const curWrapped = mod(Math.round(pos), count);
      let pick = Math.floor(Math.random() * count);
      if (pick === curWrapped) pick = (pick + 1 + Math.floor(Math.random() * (count - 1))) % count;

      const forwardDelta = mod(pick - curWrapped, count);
      const extraSpins = count >= 6 ? 1 : 2;
      isRoulette = true;
      springVel = 0;
      rouletteEndCallback = onLand;
      targetPos = Math.round(pos) + extraSpins * count + forwardDelta;
      wake();
    },

    getActive() {
      if (!items.length) return null;
      const idx = mod(Math.round(targetPos), items.length);
      return { item: items[idx], index: idx };
    },
  };

  window.ToyboxCarousel = ToyboxCarousel;
})();
