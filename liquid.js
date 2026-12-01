/**
 * ============================================================================
 * GLADSTONEOG // WEBGL2 LIQUID CURSOR REVEAL & CONFETTI ENGINE
 * ============================================================================
 * - Full-viewport raw WebGL2 fragment shader (zero external libraries)
 * - Smooth metaball liquid cursor trail that melts away the sunlit cream
 *   paper layer to reveal the active game's vibrant color-field & halftone
 *   pattern with glossy specular liquid rims
 * - Automatic Canvas 2D fallback if WebGL is unavailable
 * - Auto-sleeps when pointer & color transitions settle (near-0% idle GPU)
 * ============================================================================
 */

(function () {
  const MAX_BLOBS = 12;

  function hexToRgb01(hex) {
    const clean = String(hex || "#FF5A00").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [1.0, 0.35, 0.0];
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision mediump float;
    varying vec2 vUv;

    uniform vec2 uRes;
    uniform float uTime;
    uniform vec3 uPrimary;
    uniform vec3 uSecondary;
    uniform vec4 uBlobs[${MAX_BLOBS}]; // xy in normalized [0..1] (y bottom-up), z=radius, w=energy
    uniform vec4 uRipple;              // xy center, z radius, w strength

    // Smooth polynomial minimum for organic metaball blending
    float metaballField(vec2 p, float aspect) {
      float field = 0.0;
      for (int i = 0; i < ${MAX_BLOBS}; i++) {
        vec4 b = uBlobs[i];
        if (b.w > 0.002) {
          vec2 d = p - b.xy;
          d.x *= aspect;
          float r = max(0.001, b.z);
          float dist2 = dot(d, d) + 0.00045;
          field += (r * r * b.w) / dist2;
        }
      }
      return field;
    }

    void main() {
      vec2 uv = vUv;
      float aspect = uRes.x / max(1.0, uRes.y);
      vec2 p = uv;

      // Base warm sunlit cream paper canvas (#FAF6EE)
      vec3 cream = vec3(0.980, 0.965, 0.933);
      vec3 warmTint = mix(uPrimary, uSecondary, uv.x * 0.65 + 0.2);

      // Soft ambient corner aura (gentle, whimsical toybox glow)
      vec2 c1 = vec2(0.16 + sin(uTime * 0.35) * 0.04, 0.78 + cos(uTime * 0.28) * 0.04);
      vec2 c2 = vec2(0.84 + cos(uTime * 0.31) * 0.04, 0.24 + sin(uTime * 0.37) * 0.04);
      vec2 dc1 = (p - c1) * vec2(aspect, 1.0);
      vec2 dc2 = (p - c2) * vec2(aspect, 1.0);
      float aura1 = exp(-dot(dc1, dc1) * 3.2);
      float aura2 = exp(-dot(dc2, dc2) * 3.0);

      vec3 paper = cream;
      paper = mix(paper, mix(cream, uPrimary, 0.16), aura1);
      paper = mix(paper, mix(cream, uSecondary, 0.15), aura2);

      // Delicate warm dot-grid on the paper layer
      vec2 gridCoord = fract(gl_FragCoord.xy / 28.0) - 0.5;
      float dotMask = 1.0 - smoothstep(0.055, 0.09, length(gridCoord));
      paper = mix(paper, vec3(0.78, 0.74, 0.67), dotMask * 0.32);

      // Liquid reveal world underneath (vibrant swirl + pop halftone dots)
      float wave = sin(uv.x * 9.0 + uTime * 1.4) * cos(uv.y * 8.0 - uTime * 1.1);
      vec3 revealCol = mix(uPrimary, uSecondary, clamp(uv.x * 0.7 + uv.y * 0.4 + wave * 0.22, 0.0, 1.0));
      revealCol = mix(revealCol, vec3(1.0, 0.96, 0.85), 0.14 + 0.08 * sin(uTime * 2.0 + uv.y * 10.0));

      vec2 popCell = fract(gl_FragCoord.xy / 14.0) - 0.5;
      float popDot = 1.0 - smoothstep(0.16, 0.24, length(popCell));
      revealCol = mix(revealCol, vec3(1.0), popDot * 0.22);

      // Cursor metaball field + outward theme-change liquid ripple
      float field = metaballField(p, aspect);

      if (uRipple.w > 0.005) {
        vec2 dr = (p - uRipple.xy) * vec2(aspect, 1.0);
        float dist = length(dr);
        float ring = exp(-pow((dist - uRipple.z) * 14.0, 2.0)) * uRipple.w;
        field += ring * 1.35;
      }

      // Crisp organic liquid threshold + glossy rim specular
      float mask = smoothstep(0.88, 1.08, field);
      float rim = smoothstep(0.72, 0.96, field) - smoothstep(0.96, 1.24, field);

      vec3 col = mix(paper, revealCol, mask * 0.88);
      // Glossy toy-like specular highlight on the liquid meniscus
      col = mix(col, vec3(1.0, 1.0, 1.0), clamp(rim * 0.55, 0.0, 0.55));
      col = mix(col, warmTint, clamp(rim * 0.22, 0.0, 0.22));

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  let canvas = null;
  let gl = null;
  let ctx2d = null;
  let program = null;
  let uniforms = {};
  let isWebGL = false;
  let isReducedMotion = false;

  let curPrimary = hexToRgb01("#E11D48");
  let curSecondary = hexToRgb01("#10B981");
  let tgtPrimary = [...curPrimary];
  let tgtSecondary = [...curSecondary];

  // 12 cursor metaballs (blobs[0] = persistent stationary cursor anchor, blobs[1..11] = motion wake)
  const blobs = Array.from({ length: MAX_BLOBS }, () => ({
    x: 0.5,
    y: 0.5,
    r: 0.04,
    energy: 0,
  }));
  let blobHead = 1;
  let lastPointerX = -1;
  let lastPointerY = -1;
  let lastMoveAt = 0;
  let pointerInside = false;

  // Outward liquid pulse ripple
  const ripple = { x: 0.5, y: 0.5, r: 0, strength: 0 };

  let rafId = null;
  let startTime = performance.now();
  let lastTime = startTime;

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function initWebGL() {
    gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" }) ||
         canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return false;

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return false;

    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.useProgram(program);
    uniforms = {
      uRes: gl.getUniformLocation(program, "uRes"),
      uTime: gl.getUniformLocation(program, "uTime"),
      uPrimary: gl.getUniformLocation(program, "uPrimary"),
      uSecondary: gl.getUniformLocation(program, "uSecondary"),
      uBlobs: gl.getUniformLocation(program, "uBlobs"),
      uRipple: gl.getUniformLocation(program, "uRipple"),
    };
    return true;
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      if (isWebGL && gl) {
        gl.viewport(0, 0, w, h);
      }
    }
    wake();
  }

  function render2DFallback(nowSec) {
    if (!ctx2d || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx2d.fillStyle = "#FAF6EE";
    ctx2d.fillRect(0, 0, w, h);

    const pCss = `rgb(${Math.round(curPrimary[0] * 255)}, ${Math.round(curPrimary[1] * 255)}, ${Math.round(curPrimary[2] * 255)})`;
    const sCss = `rgb(${Math.round(curSecondary[0] * 255)}, ${Math.round(curSecondary[1] * 255)}, ${Math.round(curSecondary[2] * 255)})`;

    ctx2d.save();
    ctx2d.globalAlpha = 0.16;
    const g1 = ctx2d.createRadialGradient(w * 0.18, h * 0.22, 10, w * 0.18, h * 0.22, w * 0.45);
    g1.addColorStop(0, pCss);
    g1.addColorStop(1, "transparent");
    ctx2d.fillStyle = g1;
    ctx2d.fillRect(0, 0, w, h);

    const g2 = ctx2d.createRadialGradient(w * 0.82, h * 0.78, 10, w * 0.82, h * 0.78, w * 0.45);
    g2.addColorStop(0, sCss);
    g2.addColorStop(1, "transparent");
    ctx2d.fillStyle = g2;
    ctx2d.fillRect(0, 0, w, h);

    // Cursor liquid blobs in 2D fallback
    blobs.forEach((b) => {
      if (b.energy < 0.02) return;
      const bx = b.x * w;
      const by = (1 - b.y) * h;
      const br = b.r * Math.min(w, h) * 1.15;
      ctx2d.globalAlpha = b.energy * 0.45;
      ctx2d.fillStyle = pCss;
      ctx2d.beginPath();
      ctx2d.arc(bx, by, br, 0, Math.PI * 2);
      ctx2d.fill();
    });
    ctx2d.restore();
  }

  const blobFlat = new Float32Array(MAX_BLOBS * 4);

  function frame(now) {
    rafId = null;
    if (document.hidden) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Smooth color-field morph toward active game
    const lerpRate = Math.min(1, dt * 6.0);
    let colorDelta = 0;
    for (let i = 0; i < 3; i++) {
      curPrimary[i] += (tgtPrimary[i] - curPrimary[i]) * lerpRate;
      curSecondary[i] += (tgtSecondary[i] - curSecondary[i]) * lerpRate;
      colorDelta += Math.abs(tgtPrimary[i] - curPrimary[i]) + Math.abs(tgtSecondary[i] - curSecondary[i]);
    }

    const tSec = (now - startTime) * 0.001;

    // Persistent cursor anchor (blobs[0]) + decaying motion wake (blobs[1..MAX_BLOBS-1])
    let activeEnergy = 0;
    for (let i = 0; i < MAX_BLOBS; i++) {
      const b = blobs[i];
      if (i === 0) {
        if (pointerInside && lastPointerX >= 0) {
          const follow = Math.min(1, dt * 22);
          b.x += (lastPointerX - b.x) * follow;
          b.y += (lastPointerY - b.y) * follow;
          const targetR = 0.056 + Math.sin(tSec * 2.4) * 0.0045;
          b.r += (targetR - b.r) * Math.min(1, dt * 10);
          b.energy += (1.15 - b.energy) * Math.min(1, dt * 10);
        } else {
          b.energy = Math.max(0, b.energy - dt * 1.8);
          b.r = Math.max(0.02, b.r * (1 - dt * 0.45));
        }
      } else {
        b.energy = Math.max(0, b.energy - dt * 1.35);
        b.r = Math.max(0.02, b.r * (1 - dt * 0.35));
      }
      activeEnergy += b.energy;

      blobFlat[i * 4 + 0] = b.x;
      blobFlat[i * 4 + 1] = b.y;
      blobFlat[i * 4 + 2] = b.r;
      blobFlat[i * 4 + 3] = b.energy;
    }

    // Advance liquid pulse ripple
    if (ripple.strength > 0.004) {
      ripple.r += dt * 1.25;
      ripple.strength = Math.max(0, ripple.strength - dt * 1.55);
    }

    if (isWebGL && gl) {
      gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
      gl.uniform1f(uniforms.uTime, tSec);
      gl.uniform3fv(uniforms.uPrimary, curPrimary);
      gl.uniform3fv(uniforms.uSecondary, curSecondary);
      gl.uniform4fv(uniforms.uBlobs, blobFlat);
      gl.uniform4f(uniforms.uRipple, ripple.x, ripple.y, ripple.r, ripple.strength);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else {
      render2DFallback(tSec);
    }

    // Auto-sleep if idle to save battery/GPU
    const recentlyMoved = now - lastMoveAt < 1800;
    if (!isReducedMotion && (pointerInside || recentlyMoved || activeEnergy > 0.01 || colorDelta > 0.004 || ripple.strength > 0.005)) {
      rafId = requestAnimationFrame(frame);
    }
  }

  function wake() {
    if (!canvas) return;
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  function handlePointerMove(e) {
    if (isReducedMotion) return;
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    const nx = e.clientX / w;
    const ny = 1.0 - e.clientY / h;

    const dx = lastPointerX < 0 ? 0 : nx - lastPointerX;
    const dy = lastPointerY < 0 ? 0 : ny - lastPointerY;
    const speed = Math.min(1, Math.hypot(dx, dy) * 26);

    if (!pointerInside || blobs[0].energy < 0.05) {
      blobs[0].x = nx;
      blobs[0].y = ny;
      blobs[0].r = 0.048;
      blobs[0].energy = Math.max(blobs[0].energy, 0.75);
    }

    pointerInside = true;
    lastPointerX = nx;
    lastPointerY = ny;
    lastMoveAt = performance.now();

    const b = blobs[blobHead];
    blobHead = blobHead >= MAX_BLOBS - 1 ? 1 : blobHead + 1;
    b.x = nx;
    b.y = ny;
    b.r = 0.042 + speed * 0.048;
    b.energy = 0.85 + speed * 0.35;

    wake();
  }

  function handlePointerLeave() {
    pointerInside = false;
    wake();
  }

  // Lightweight 2D Confetti Overlay for Spin Random & Launches
  let confettiCanvas = null;
  let confettiCtx = null;
  let particles = [];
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

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 0.32;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.life -= 0.016;

      if (p.life <= 0 || p.y > confettiCanvas.height + 24) {
        particles.splice(i, 1);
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

    if (particles.length > 0) {
      confettiRaf = requestAnimationFrame(stepConfetti);
    }
  }

  window.ToyboxLiquid = {
    init(bgCanvas, fxCanvas) {
      canvas = bgCanvas;
      confettiCanvas = fxCanvas;
      isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (canvas) {
        isWebGL = initWebGL();
        if (!isWebGL) {
          ctx2d = canvas.getContext("2d");
        }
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

    setTheme(primaryHex, secondaryHex, triggerPulse = false) {
      tgtPrimary = hexToRgb01(primaryHex);
      tgtSecondary = hexToRgb01(secondaryHex);
      if (triggerPulse && !isReducedMotion) {
        ripple.x = 0.5;
        ripple.y = 0.52;
        ripple.r = 0.04;
        ripple.strength = 0.85;
      }
      wake();
    },

    burstConfetti(originX, originY, colors = ["#FF5A00", "#10B981", "#FACC15", "#EC4899", "#0EA5E9"]) {
      if (isReducedMotion || !confettiCanvas) return;
      const x = originX ?? window.innerWidth * 0.5;
      const y = originY ?? window.innerHeight * 0.45;
      for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.35;
        const speed = 5 + Math.random() * 9;
        particles.push({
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
