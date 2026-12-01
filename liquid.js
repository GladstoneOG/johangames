/**
 * ============================================================================
 * GLADSTONEOG // TOYBOX BACKDROP, GAMING SYMBOL PHYSICS POOL & CONFETTI ENGINE
 * ============================================================================
 * - Clean sunlit cream paper backdrop with active-game ambient corner auras
 *   and warm dot-grid (no competing background liquid cursor blob!)
 * - Classic gaming symbols (PlayStation △ ○ ✕ □, Die, Star, Wheel, Basketball,
 *   Soccer Ball, Retro D-Pad) gradually rain from off-screen above after the
 *   agentic build finishes
 * - Pools at the bottom with 30%-height side walls, slow bottom-corner side
 *   draining, and side overflow when piled high
 * - Cursor acts as a solid circular bumper that pushes, parts, and flicks toys
 * - Particles ALWAYS spawn and despawn 100% off-screen
 * ============================================================================
 */

(function () {
  function hexToRgb(hex) {
    const clean = String(hex || "#E11D48").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [225, 29, 72];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* --------------------------------------------------------------------------
     CRISP VECTOR GAMING SYMBOL SPRITE GENERATOR (Pre-rendered at HiDPI)
     -------------------------------------------------------------------------- */
  const INK = "#1B1917";
  const SPRITE_SIZE = 96; // 96x96 offscreen canvas for crisp ~20-26px radius rendering

  function createSprite(drawFn) {
    const c = document.createElement("canvas");
    c.width = SPRITE_SIZE;
    c.height = SPRITE_SIZE;
    const g = c.getContext("2d");
    g.save();
    g.translate(SPRITE_SIZE * 0.5, SPRITE_SIZE * 0.5);
    g.lineJoin = "round";
    g.lineCap = "round";
    drawFn(g, SPRITE_SIZE * 0.42);
    g.restore();
    return c;
  }

  function buildGamingSprites() {
    return [
      // 0: PlayStation Triangle (△)
      createSprite((g, R) => {
        const drawTri = (rad) => {
          g.beginPath();
          for (let i = 0; i < 3; i++) {
            const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
            const px = Math.cos(a) * rad;
            const py = Math.sin(a) * rad + rad * 0.12;
            if (i === 0) g.moveTo(px, py);
            else g.lineTo(px, py);
          }
          g.closePath();
        };
        g.fillStyle = "#A7F3D0";
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(0, 0, R, 0, Math.PI * 2);
        g.fill();
        g.stroke();

        drawTri(R * 0.62);
        g.strokeStyle = "#059669";
        g.lineWidth = 9;
        g.stroke();
        g.strokeStyle = INK;
        g.lineWidth = 2.6;
        g.stroke();
      }),

      // 1: PlayStation Circle (○)
      createSprite((g, R) => {
        g.fillStyle = "#FFE4E6";
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(0, 0, R, 0, Math.PI * 2);
        g.fill();
        g.stroke();

        g.beginPath();
        g.arc(0, 0, R * 0.52, 0, Math.PI * 2);
        g.strokeStyle = "#E11D48";
        g.lineWidth = 9.5;
        g.stroke();
        g.strokeStyle = INK;
        g.lineWidth = 2.6;
        g.stroke();
      }),

      // 2: PlayStation Cross (✕)
      createSprite((g, R) => {
        g.fillStyle = "#E0F2FE";
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(0, 0, R, 0, Math.PI * 2);
        g.fill();
        g.stroke();

        const d = R * 0.46;
        g.beginPath();
        g.moveTo(-d, -d);
        g.lineTo(d, d);
        g.moveTo(d, -d);
        g.lineTo(-d, d);
        g.strokeStyle = "#0284C7";
        g.lineWidth = 10;
        g.stroke();
        g.strokeStyle = INK;
        g.lineWidth = 2.6;
        g.stroke();
      }),

      // 3: PlayStation Square (□)
      createSprite((g, R) => {
        g.fillStyle = "#FCE7F3";
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(0, 0, R, 0, Math.PI * 2);
        g.fill();
        g.stroke();

        const s = R * 0.48;
        g.beginPath();
        g.rect(-s, -s, s * 2, s * 2);
        g.strokeStyle = "#EC4899";
        g.lineWidth = 9;
        g.stroke();
        g.strokeStyle = INK;
        g.lineWidth = 2.6;
        g.stroke();
      }),

      // 4: 6-Sided Die
      createSprite((g, R) => {
        const s = R * 0.84;
        const rad = 11;
        g.beginPath();
        g.moveTo(-s + rad, -s);
        g.lineTo(s - rad, -s);
        g.quadraticCurveTo(s, -s, s, -s + rad);
        g.lineTo(s, s - rad);
        g.quadraticCurveTo(s, s, s - rad, s);
        g.lineTo(-s + rad, s);
        g.quadraticCurveTo(-s, s, -s, s - rad);
        g.lineTo(-s, -s + rad);
        g.quadraticCurveTo(-s, -s, -s + rad, -s);
        g.closePath();
        g.fillStyle = "#FFFDF9";
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.stroke();

        const p = s * 0.46;
        const pips = [
          [-p, -p, INK],
          [p, -p, INK],
          [0, 0, "#E11D48"],
          [-p, p, INK],
          [p, p, INK],
        ];
        pips.forEach(([px, py, col]) => {
          g.beginPath();
          g.arc(px, py, 5.2, 0, Math.PI * 2);
          g.fillStyle = col;
          g.fill();
        });
      }),

      // 5: Arcade Star (★)
      createSprite((g, R) => {
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? R * 1.02 : R * 0.48;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.fillStyle = "#FACC15";
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.stroke();

        // Cute eyes
        g.fillStyle = INK;
        g.beginPath();
        g.arc(-6, -2, 3, 0, Math.PI * 2);
        g.arc(6, -2, 3, 0, Math.PI * 2);
        g.fill();
      }),

      // 6: Kart / Racing Wheel
      createSprite((g, R) => {
        g.beginPath();
        g.arc(0, 0, R, 0, Math.PI * 2);
        g.fillStyle = "#334155";
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.stroke();

        g.beginPath();
        g.arc(0, 0, R * 0.62, 0, Math.PI * 2);
        g.fillStyle = "#FDBA74";
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 3.5;
        g.stroke();

        // 5 spokes
        g.strokeStyle = INK;
        g.lineWidth = 4;
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5;
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(Math.cos(a) * R * 0.58, Math.sin(a) * R * 0.58);
          g.stroke();
        }

        g.beginPath();
        g.arc(0, 0, R * 0.22, 0, Math.PI * 2);
        g.fillStyle = "#FACC15";
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 3;
        g.stroke();
      }),

      // 7: Basketball
      createSprite((g, R) => {
        g.beginPath();
        g.arc(0, 0, R, 0, Math.PI * 2);
        g.fillStyle = "#FB923C";
        g.fill();
        g.save();
        g.clip();
        g.strokeStyle = INK;
        g.lineWidth = 3.8;
        g.beginPath();
        g.moveTo(-R, 0);
        g.lineTo(R, 0);
        g.moveTo(0, -R);
        g.lineTo(0, R);
        g.stroke();
        g.beginPath();
        g.arc(-R * 0.88, 0, R * 0.78, -Math.PI / 2, Math.PI / 2);
        g.stroke();
        g.beginPath();
        g.arc(R * 0.88, 0, R * 0.78, Math.PI / 2, (Math.PI * 3) / 2);
        g.stroke();
        g.restore();

        g.beginPath();
        g.arc(0, 0, R, 0, Math.PI * 2);
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.stroke();
      }),

      // 8: Soccer Ball
      createSprite((g, R) => {
        g.beginPath();
        g.arc(0, 0, R, 0, Math.PI * 2);
        g.fillStyle = "#FFFDF9";
        g.fill();

        g.save();
        g.clip();
        // Center pentagon
        g.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          const px = Math.cos(a) * R * 0.4;
          const py = Math.sin(a) * R * 0.4;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.fillStyle = "#1E293B";
        g.fill();

        // Spoke lines + outer patches
        g.strokeStyle = INK;
        g.lineWidth = 3.2;
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          g.beginPath();
          g.moveTo(Math.cos(a) * R * 0.38, Math.sin(a) * R * 0.38);
          g.lineTo(Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88);
          g.stroke();

          g.beginPath();
          g.arc(Math.cos(a) * R * 1.06, Math.sin(a) * R * 1.06, R * 0.3, 0, Math.PI * 2);
          g.fillStyle = "#1E293B";
          g.fill();
        }
        g.restore();

        g.beginPath();
        g.arc(0, 0, R, 0, Math.PI * 2);
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.stroke();
      }),

      // 9: Retro D-Pad (+)
      createSprite((g, R) => {
        const w = R * 0.36;
        const l = R * 0.92;
        g.beginPath();
        g.moveTo(-w, -l);
        g.lineTo(w, -l);
        g.lineTo(w, -w);
        g.lineTo(l, -w);
        g.lineTo(l, w);
        g.lineTo(w, w);
        g.lineTo(w, l);
        g.lineTo(-w, l);
        g.lineTo(-w, w);
        g.lineTo(-l, w);
        g.lineTo(-l, -w);
        g.lineTo(-w, -w);
        g.closePath();
        g.fillStyle = "#A78BFA";
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 5;
        g.stroke();

        g.beginPath();
        g.arc(0, 0, w * 0.56, 0, Math.PI * 2);
        g.fillStyle = "#EDE9FE";
        g.fill();
        g.strokeStyle = INK;
        g.lineWidth = 2.8;
        g.stroke();
      }),
    ];
  }

  /* --------------------------------------------------------------------------
     BACKDROP + PHYSICS STATE
     -------------------------------------------------------------------------- */
  let canvas = null;
  let ctx = null;
  let dotPattern = null;
  let sprites = [];
  let isReducedMotion = false;

  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = 1;

  let curPrimary = hexToRgb("#E11D48");
  let curSecondary = hexToRgb("#10B981");
  let tgtPrimary = [...curPrimary];
  let tgtSecondary = [...curSecondary];

  // Physics toys pool
  const particles = [];
  let spawningEnabled = false;
  let spawnTimer = 0;

  // Solid cursor collider (matches the 42px negative X-ray lens!)
  const CURSOR_RADIUS = 44;
  let pointerInside = false;
  let cursorX = -9999;
  let cursorY = -9999;
  let prevCursorX = -9999;
  let prevCursorY = -9999;
  let cursorVx = 0;
  let cursorVy = 0;
  let lastPointerEventAt = 0;

  let rafId = null;
  let lastFrameAt = performance.now();

  function buildDotPattern() {
    const tile = document.createElement("canvas");
    tile.width = 28;
    tile.height = 28;
    const tctx = tile.getContext("2d");
    tctx.fillStyle = "rgba(180, 170, 152, 0.36)";
    tctx.beginPath();
    tctx.arc(14, 14, 1.85, 0, Math.PI * 2);
    tctx.fill();
    return ctx ? ctx.createPattern(tile, "repeat") : null;
  }

  function getMaxParticles() {
    if (viewW < 640) return 38;
    if (viewW < 1024) return 56;
    return Math.min(82, Math.max(58, Math.round(viewW / 17)));
  }

  function spawnParticle() {
    if (!sprites.length) return;
    const isMobile = viewW < 640;
    const r = isMobile ? 15 + Math.random() * 6 : 19 + Math.random() * 7;
    const sidePad = Math.min(110, viewW * 0.1);
    const span = Math.max(40, viewW - sidePad * 2);
    const x = sidePad + Math.random() * span;
    // Always spawn 100% off-screen above the top edge
    const y = -r - 24 - Math.random() * 52;

    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 34,
      vy: 20 + Math.random() * 35,
      r,
      mass: r * r,
      invMass: 1 / (r * r),
      angle: Math.random() * Math.PI * 2,
      omega: (Math.random() - 0.5) * 2.2,
      spriteIdx: Math.floor(Math.random() * sprites.length),
      escaped: false,
    });
  }

  function stepPhysics(dt) {
    const W = viewW;
    const H = viewH;
    const gravity = 560;
    const wallHeight = H * 0.3;
    const wallTopY = H - wallHeight; // Top lip of the 30%-height basin walls
    const drainHeight = W < 640 ? 34 : 44; // Narrow bottom-corner drain opening for slow side draining
    const drainTopY = H - drainHeight;

    // Gradual rain spawning once cursor agents have finished building
    if (spawningEnabled && !isReducedMotion) {
      const interval = W < 640 ? 0.45 : 0.28;
      spawnTimer += dt;
      if (spawnTimer >= interval) {
        spawnTimer = 0;
        if (particles.length < getMaxParticles()) {
          spawnParticle();
        }
      }
    }

    // Decay cursor velocity smoothly if stationary
    if (performance.now() - lastPointerEventAt > 45) {
      cursorVx *= Math.pow(0.001, dt);
      cursorVy *= Math.pow(0.001, dt);
    }

    const subSteps = 2;
    const subDt = dt / subSteps;
    const maxSpeed = 1150;

    for (let step = 0; step < subSteps; step++) {
      // 1. Integrate forces & velocity
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vy += gravity * subDt;

        // Gentle outward slope / side-drain drift inside the bottom pool
        if (!p.escaped && p.y + p.r > wallTopY) {
          const distFromCenter = (p.x - W * 0.5) / Math.max(1, W * 0.5);
          const dir = distFromCenter >= 0 ? 1 : -1;
          const depthFactor = Math.min(1, (p.y + p.r - wallTopY) / Math.max(1, wallHeight));
          // Slight gentle outward push toward the left/right sides
          p.vx += dir * (16 + 18 * depthFactor) * subDt;
        }

        // Subtle air drag
        p.vx *= 0.997;
        p.vy *= 0.998;

        // Speed clamp for stability
        const sp2 = p.vx * p.vx + p.vy * p.vy;
        if (sp2 > maxSpeed * maxSpeed) {
          const inv = maxSpeed / Math.sqrt(sp2);
          p.vx *= inv;
          p.vy *= inv;
        }

        p.x += p.vx * subDt;
        p.y += p.vy * subDt;
        p.angle += p.omega * subDt;
        p.omega *= 0.992;
      }

      // 2. Circle-circle collisions (3 relaxation passes for solid stacking)
      const count = particles.length;
      for (let iter = 0; iter < 3; iter++) {
        for (let i = 0; i < count; i++) {
          const a = particles[i];
          for (let j = i + 1; j < count; j++) {
            const b = particles[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = a.r + b.r;
            const d2 = dx * dx + dy * dy;
            if (d2 >= minDist * minDist) continue;

            let dist = Math.sqrt(d2);
            let nx, ny;
            if (dist < 0.0001) {
              nx = 1;
              ny = 0;
              dist = 0.0001;
            } else {
              nx = dx / dist;
              ny = dy / dist;
            }

            const overlap = minDist - dist;
            const totalInvMass = a.invMass + b.invMass;
            const corr = (overlap / totalInvMass) * 0.82;
            a.x -= nx * corr * a.invMass;
            a.y -= ny * corr * a.invMass;
            b.x += nx * corr * b.invMass;
            b.y += ny * corr * b.invMass;

            // Impulse exchange only on first solver pass
            if (iter === 0) {
              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;
              if (velAlongNormal < 0) {
                const restitution = 0.24;
                const jImp = (-(1 + restitution) * velAlongNormal) / totalInvMass;
                const ix = jImp * nx;
                const iy = jImp * ny;
                a.vx -= ix * a.invMass;
                a.vy -= iy * a.invMass;
                b.vx += ix * b.invMass;
                b.vy += iy * b.invMass;

                // Tangential friction & spin transfer
                const tx = -ny;
                const ty = nx;
                const vt = rvx * tx + rvy * ty;
                const jt = (-vt * 0.14) / totalInvMass;
                a.vx -= jt * tx * a.invMass;
                a.vy -= jt * ty * a.invMass;
                b.vx += jt * tx * b.invMass;
                b.vy += jt * ty * b.invMass;

                a.omega += (vt / a.r) * 0.04;
                b.omega -= (vt / b.r) * 0.04;
              }
            }
          }
        }

        // 3. Solid cursor collider (pushes, parts & splashes toys cleanly!)
        if (pointerInside) {
          for (let i = 0; i < count; i++) {
            const p = particles[i];
            const dx = p.x - cursorX;
            const dy = p.y - cursorY;
            const minDist = CURSOR_RADIUS + p.r;
            const d2 = dx * dx + dy * dy;
            if (d2 >= minDist * minDist) continue;

            const dist = Math.max(0.001, Math.sqrt(d2));
            const nx = dx / dist;
            const ny = dy / dist;

            // Hard positional push outside the solid cursor circle
            p.x = cursorX + nx * minDist;
            p.y = cursorY + ny * minDist;

            if (iter === 0) {
              const rvx = p.vx - cursorVx;
              const rvy = p.vy - cursorVy;
              const relVn = rvx * nx + rvy * ny;
              if (relVn < 0) {
                const impulse = -1.55 * relVn;
                p.vx += impulse * nx + cursorVx * 0.24;
                p.vy += impulse * ny + cursorVy * 0.24;
              } else {
                p.vx += cursorVx * 0.15;
                p.vy += cursorVy * 0.15;
              }
              const tangVel = -ny * cursorVx + nx * cursorVy;
              p.omega += (tangVel / p.r) * 0.12;
            }
          }
        }

        // 4. Pool boundaries: floor + 30%-height side walls + bottom slow drain + top overflow
        for (let i = 0; i < count; i++) {
          const p = particles[i];

          // Mark as escaped once center crosses past the left/right viewport edges so it falls cleanly off-screen
          if (!p.escaped && (p.x < 0 || p.x > W)) {
            p.escaped = true;
          }

          if (p.escaped) {
            // Once outside the screen edges, let it gently drift outward & downward to despawn off-screen
            if (p.x < W * 0.5 && p.vx > -48) p.vx -= 140 * subDt;
            if (p.x >= W * 0.5 && p.vx < 48) p.vx += 140 * subDt;
            continue;
          }

          // Bottom floor (y = H)
          if (p.y + p.r > H) {
            p.y = H - p.r;
            if (p.vy > 0) {
              p.vy = p.vy > 55 ? -p.vy * 0.24 : 0;
            }
            // Rolling friction + natural spin on floor
            p.vx *= 0.985;
            p.omega = p.vx / p.r;
          }

          // Side walls ONLY between wallTopY (30% up from bottom) and drainTopY (leaving narrow slow bottom drain)
          const inWallBand = p.y >= wallTopY && p.y <= drainTopY;
          if (inWallBand) {
            if (p.x - p.r < 0) {
              p.x = p.r;
              if (p.vx < 0) p.vx = -p.vx * 0.28;
            } else if (p.x + p.r > W) {
              p.x = W - p.r;
              if (p.vx > 0) p.vx = -p.vx * 0.28;
            }
          } else if (p.y > drainTopY) {
            // Bottom-corner slow drain sluice: throttle exit velocity so the pool drains gradually to the sides
            if (p.x < p.r * 1.45 && p.vx < 0) {
              p.vx = Math.max(p.vx * 0.88, -20);
            } else if (p.x > W - p.r * 1.45 && p.vx > 0) {
              p.vx = Math.min(p.vx * 0.88, 20);
            }
          }
          // Above wallTopY (y < wallTopY): completely open to the left & right so high piles or cursor splashes overflow!
        }
      }
    }

    // 5. Despawn ONLY particles that are 100% completely off-screen
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.x + p.r < -48 || p.x - p.r > W + 48 || p.y - p.r > H + 68) {
        particles.splice(i, 1);
      }
    }
  }

  function renderBackdropAndParticles() {
    if (!ctx || !canvas) return;
    const W = viewW;
    const H = viewH;

    // 1. Warm sunlit cream paper base (#FAF6EE)
    ctx.fillStyle = "#FAF6EE";
    ctx.fillRect(0, 0, W, H);

    // 2. Soft ambient active-game corner glows (no cursor blob!)
    const pCss = `rgba(${Math.round(curPrimary[0])}, ${Math.round(curPrimary[1])}, ${Math.round(curPrimary[2])}, 0.16)`;
    const sCss = `rgba(${Math.round(curSecondary[0])}, ${Math.round(curSecondary[1])}, ${Math.round(curSecondary[2])}, 0.15)`;

    const g1 = ctx.createRadialGradient(W * 0.16, H * 0.22, 8, W * 0.16, H * 0.22, Math.max(W, H) * 0.48);
    g1.addColorStop(0, pCss);
    g1.addColorStop(1, "rgba(250, 246, 238, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(W * 0.84, H * 0.78, 8, W * 0.84, H * 0.78, Math.max(W, H) * 0.48);
    g2.addColorStop(0, sCss);
    g2.addColorStop(1, "rgba(250, 246, 238, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    // 3. Delicate warm dot-grid
    if (dotPattern) {
      ctx.fillStyle = dotPattern;
      ctx.fillRect(0, 0, W, H);
    }

    // 4. Classic gaming physics toy particles
    if (particles.length > 0) {
      ctx.save();
      ctx.globalAlpha = 0.68;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const spr = sprites[p.spriteIdx];
        if (!spr) continue;
        const drawSize = p.r * 2.32;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.drawImage(spr, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  function frame(now) {
    rafId = null;
    if (document.hidden) return;

    const dt = Math.min(0.032, Math.max(0.001, (now - lastFrameAt) / 1000));
    lastFrameAt = now;

    // Smooth ambient theme morph
    const lerpRate = Math.min(1, dt * 6.0);
    let colorDelta = 0;
    for (let i = 0; i < 3; i++) {
      curPrimary[i] += (tgtPrimary[i] - curPrimary[i]) * lerpRate;
      curSecondary[i] += (tgtSecondary[i] - curSecondary[i]) * lerpRate;
      colorDelta += Math.abs(tgtPrimary[i] - curPrimary[i]) + Math.abs(tgtSecondary[i] - curSecondary[i]);
    }

    if (!isReducedMotion && (spawningEnabled || particles.length > 0)) {
      stepPhysics(dt);
    }

    renderBackdropAndParticles();

    if (!isReducedMotion && (spawningEnabled || particles.length > 0 || colorDelta > 0.5)) {
      rafId = requestAnimationFrame(frame);
    }
  }

  function wake() {
    if (!canvas) return;
    if (!rafId) {
      lastFrameAt = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  function resize() {
    if (!canvas || !ctx) return;
    viewW = Math.max(1, window.innerWidth);
    viewH = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderBackdropAndParticles();
    wake();
  }

  function handlePointerMove(e) {
    if (isReducedMotion) return;
    const now = performance.now();
    const x = e.clientX;
    const y = e.clientY;

    if (!pointerInside) {
      prevCursorX = x;
      prevCursorY = y;
      cursorVx = 0;
      cursorVy = 0;
    } else {
      const dt = Math.max(0.008, (now - lastPointerEventAt) / 1000);
      const rawVx = (x - prevCursorX) / dt;
      const rawVy = (y - prevCursorY) / dt;
      cursorVx = Math.max(-1400, Math.min(1400, cursorVx * 0.4 + rawVx * 0.6));
      cursorVy = Math.max(-1400, Math.min(1400, cursorVy * 0.4 + rawVy * 0.6));
    }

    pointerInside = true;
    cursorX = x;
    cursorY = y;
    prevCursorX = x;
    prevCursorY = y;
    lastPointerEventAt = now;

    if (particles.length > 0) wake();
  }

  function handlePointerLeave() {
    pointerInside = false;
    cursorVx = 0;
    cursorVy = 0;
  }

  /* --------------------------------------------------------------------------
     LIGHTWEIGHT 2D CONFETTI OVERLAY (Spin Random & Launches)
     -------------------------------------------------------------------------- */
  let confettiCanvas = null;
  let confettiCtx = null;
  let confettiParticles = [];
  let confettiRaf = null;

  function resizeConfetti() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }

  function stepConfetti() {
    confettiRaf = null;
    if (!confettiCtx || !confettiCanvas) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    for (let i = confettiParticles.length - 1; i >= 0; i--) {
      const p = confettiParticles[i];
      p.vy += 0.32;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.life -= 0.016;

      if (p.life <= 0 || p.y > confettiCanvas.height + 24) {
        confettiParticles.splice(i, 1);
        continue;
      }

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.min(1, p.life * 1.4);
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.fillStyle = p.color;
      if (p.shape === "circle") {
        confettiCtx.beginPath();
        confettiCtx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        confettiCtx.fill();
      } else {
        confettiCtx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
      }
      confettiCtx.restore();
    }

    if (confettiParticles.length > 0) {
      confettiRaf = requestAnimationFrame(stepConfetti);
    }
  }

  window.ToyboxLiquid = {
    init(bgCanvas, fxCanvas) {
      canvas = bgCanvas;
      confettiCanvas = fxCanvas;
      isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (canvas) {
        ctx = canvas.getContext("2d", { alpha: false });
        dotPattern = buildDotPattern();
        sprites = buildGamingSprites();
        resize();
        window.addEventListener("resize", resize, { passive: true });
        window.addEventListener("pointermove", handlePointerMove, { passive: true });
        document.addEventListener("pointerleave", handlePointerLeave, { passive: true });
        window.addEventListener("blur", handlePointerLeave, { passive: true });
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden) wake();
        });
      }

      if (confettiCanvas) {
        confettiCtx = confettiCanvas.getContext("2d");
        resizeConfetti();
        window.addEventListener("resize", resizeConfetti, { passive: true });
      }
    },

    setTheme(primaryHex, secondaryHex) {
      tgtPrimary = hexToRgb(primaryHex);
      tgtSecondary = hexToRgb(secondaryHex);
      wake();
    },

    startParticles() {
      if (isReducedMotion) return;
      spawningEnabled = true;
      wake();
    },

    pauseParticles() {
      spawningEnabled = false;
    },

    getParticleCount() {
      return particles.length;
    },

    burstConfetti(originX, originY, colors = ["#FF5A00", "#10B981", "#FACC15", "#EC4899", "#0EA5E9"]) {
      if (isReducedMotion || !confettiCanvas) return;
      const x = originX ?? window.innerWidth * 0.5;
      const y = originY ?? window.innerHeight * 0.45;
      for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.35;
        const speed = 5 + Math.random() * 9;
        confettiParticles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 4.5,
          size: 6 + Math.random() * 6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          color: colors[i % colors.length],
          shape: i % 3 === 0 ? "circle" : "rect",
          life: 1.0 + Math.random() * 0.4,
        });
      }
      if (!confettiRaf) {
        confettiRaf = requestAnimationFrame(stepConfetti);
      }
    },
  };
})();
