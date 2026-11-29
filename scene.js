/**
 * ============================================================================
 * GLADSTONEOG // 3D CAD SCENE BACKDROP ENGINE (Zero External Dependencies)
 * ============================================================================
 * Renders the dark CAD architectural backdrop behind the 3D perspective ribbon:
 *   a) SVG concentric guide arcs, CAD crosshairs, and mathematical annotations
 *   b) HiDPI 2D canvas projecting true 3D wireframe props on left/right flanks
 *      (Rotating Torus, Icosahedron, Isometric Arcade & Terminal Towers)
 *   c) Flanking scroll-linked altitude ruler rails with active section echo
 *
 * Public API:
 *   window.Scene = {
 *     init(container),
 *     update(scrollProgress, scrollY, activeTitle)
 *   }
 * ============================================================================
 */

(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const MOBILE_BREAKPOINT = 768;
  const FRAME_INTERVAL_MS = 33; // ~30fps cap for low-end PCs
  const ALTITUDE_STEP_PX = 160;
  const ALTITUDE_LABELS = ["0500", "1000", "1500", "2000", "2500", "3000", "3500", "4000"];
  const ALTITUDE_CYCLE_PX = ALTITUDE_LABELS.length * ALTITUDE_STEP_PX;

  const COLOR_EDGE_FRONT = "rgba(255, 255, 255, 0.26)";
  const COLOR_EDGE_BACK = "rgba(255, 255, 255, 0.10)";
  const COLOR_NODE_FRONT = "rgba(255, 255, 255, 0.34)";
  const COLOR_NODE_BACK = "rgba(255, 255, 255, 0.14)";
  const COLOR_DIM_TEXT = "rgba(255, 255, 255, 0.26)";
  const FONT_MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

  // Cached state (updated only in init / resize / media-query change)
  let containerEl = null;
  let svgEl = null;
  let canvasEl = null;
  let ctx = null;
  let railsEl = null;
  let leftTrackEl = null;
  let rightTrackEl = null;
  let leftEchoEl = null;
  let rightEchoEl = null;
  let styleEl = null;

  let initialized = false;
  let vw = 1440;
  let vh = 900;
  let dpr = 1;
  let isMobile = false;
  let reducedMotion = false;
  let motionQuery = null;

  let lastFrameTime = 0;
  let lastDrawnProgress = -1;
  let lastOffsetPx = null;
  let lastTitle = null;
  let icosaAngle = 0;
  let isoPhase = 0;

  // Precomputed 3D wireframe meshes (created once)
  const MESH_ICOSAHEDRON = buildIcosahedronMesh(44);
  const MESH_ARCADE_CLUSTER = buildArcadeClusterMesh();
  const MESH_TOWER_CLUSTER = buildTowerClusterMesh();

  // ==========================================================================
  // 3D MESH BUILDERS
  // ==========================================================================

  function buildIcosahedronMesh(radius) {
    const phi = (1 + Math.sqrt(5)) / 2;
    const raw = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ];

    const norm = Math.hypot(1, phi);
    const scale = radius / norm;
    const vertices = raw.map((v) => [v[0] * scale, v[1] * scale, v[2] * scale]);

    // 30 outer icosahedron edges (edge length = 2 * scale)
    const targetSq = (2 * scale) * (2 * scale);
    const eps = targetSq * 0.05;
    const edges = [];

    for (let i = 0; i < vertices.length; i++) {
      for (let j = i + 1; j < vertices.length; j++) {
        const dx = vertices[i][0] - vertices[j][0];
        const dy = vertices[i][1] - vertices[j][1];
        const dz = vertices[i][2] - vertices[j][2];
        const dSq = dx * dx + dy * dy + dz * dz;
        if (Math.abs(dSq - targetSq) < eps) {
          edges.push([i, j, false]);
        }
      }
    }

    // Subtle internal diametric CAD axes (secondary edges)
    const centerIdx = vertices.length;
    vertices.push([0, 0, 0]);
    edges.push([0, 3, true], [1, 2, true], [4, 7, true], [5, 6, true], [centerIdx, 0, true]);

    return { vertices, edges };
  }

  function addBoxPrimitive(vertices, edges, cx, cy, cz, w, h, d, secondary) {
    const hw = w * 0.5;
    const hh = h * 0.5;
    const hd = d * 0.5;
    const base = vertices.length;

    vertices.push(
      [cx - hw, cy - hh, cz - hd], // 0: back-top-left
      [cx + hw, cy - hh, cz - hd], // 1: back-top-right
      [cx + hw, cy + hh, cz - hd], // 2: back-bottom-right
      [cx - hw, cy + hh, cz - hd], // 3: back-bottom-left
      [cx - hw, cy - hh, cz + hd], // 4: front-top-left
      [cx + hw, cy - hh, cz + hd], // 5: front-top-right
      [cx + hw, cy + hh, cz + hd], // 6: front-bottom-right
      [cx - hw, cy + hh, cz + hd]  // 7: front-bottom-left
    );

    const pairs = [
      [0, 1], [1, 2], [2, 3], [3, 0], // back face
      [4, 5], [5, 6], [6, 7], [7, 4], // front face
      [0, 4], [1, 5], [2, 6], [3, 7], // depth connectors
    ];

    for (let i = 0; i < pairs.length; i++) {
      edges.push([base + pairs[i][0], base + pairs[i][1], !!secondary]);
    }
    return base;
  }

  function addQuadPrimitive(vertices, edges, pts, secondary) {
    const base = vertices.length;
    for (let i = 0; i < pts.length; i++) {
      vertices.push(pts[i]);
    }
    for (let i = 0; i < pts.length; i++) {
      edges.push([base + i, base + ((i + 1) % pts.length), !!secondary]);
    }
    return base;
  }

  function buildArcadeClusterMesh() {
    const vertices = [];
    const edges = [];

    // 1. Lower plinth base
    addBoxPrimitive(vertices, edges, 2, 39, 0, 52, 10, 40, false);

    // 2. Main upright arcade / server cabinet body
    addBoxPrimitive(vertices, edges, 4, 2, -2, 42, 64, 34, false);

    // 3. Upper marquee / telemetry header
    addBoxPrimitive(vertices, edges, 4, -36, 2, 44, 12, 38, false);

    // 4. Protruding control deck shelf on front (+z)
    addBoxPrimitive(vertices, edges, 4, 12, 20, 40, 6, 12, false);

    // 5. Recessed screen cutout + inner CRT/LCD frame on front face (z = 15)
    addQuadPrimitive(
      vertices,
      edges,
      [
        [-12, -23, 15],
        [20, -23, 15],
        [20, 3, 15],
        [-12, 3, 15],
      ],
      false
    );
    addQuadPrimitive(
      vertices,
      edges,
      [
        [-9, -20, 13],
        [17, -20, 13],
        [17, 0, 13],
        [-9, 0, 13],
      ],
      true
    );

    // Screen crosshair / bezel corner depth lines
    const idxOuter = vertices.length - 8;
    const idxInner = vertices.length - 4;
    for (let c = 0; c < 4; c++) {
      edges.push([idxOuter + c, idxInner + c, true]);
    }

    // 6. Side auxiliary server rack box
    addBoxPrimitive(vertices, edges, -28, 14, -6, 20, 44, 28, false);

    // Internal server blade rack lines (secondary faint edges)
    for (let s = -2; s <= 24; s += 8) {
      const l = vertices.length;
      vertices.push([-37, s, 8], [-19, s, 8]);
      edges.push([l, l + 1, true]);
    }

    // 7. Dimension tick anchors (3D endpoints projected into crisp CAD calipers)
    const dimStart = vertices.length;
    vertices.push(
      [34, -42, 16], // 0: height top
      [34, 44, 16],  // 1: height bottom
      [-24, 52, 22], // 2: width left
      [28, 52, 22]   // 3: width right
    );

    return {
      vertices,
      edges,
      dimensions: [
        { a: dimStart, b: dimStart + 1, label: "0.9 m", tickDx: 5, tickDy: 0, textDx: 8, textDy: 3 },
        { a: dimStart + 2, b: dimStart + 3, label: "0.6 m", tickDx: 0, tickDy: 5, textDx: 0, textDy: 14 },
      ],
    };
  }

  function buildTowerClusterMesh() {
    const vertices = [];
    const edges = [];

    // 1. Stepped base platform & lower pedestal
    addBoxPrimitive(vertices, edges, 0, 40, 0, 58, 8, 48, false);
    addBoxPrimitive(vertices, edges, -2, 29, -2, 40, 14, 34, false);

    // 2. Main vertical terminal / robotic tower column
    addBoxPrimitive(vertices, edges, -8, -10, -4, 26, 64, 26, false);

    // Horizontal bay divisions along main column (secondary)
    for (let y = -30; y <= 14; y += 11) {
      const b = vertices.length;
      vertices.push([-21, y, 9], [5, y, 9], [5, y, -17]);
      edges.push([b, b + 1, true], [b + 1, b + 2, true]);
    }

    // 3. Adjacent terminal desk / console module
    addBoxPrimitive(vertices, edges, 18, 12, 8, 22, 22, 22, false);
    // Angled display screen frame above terminal desk
    addQuadPrimitive(
      vertices,
      edges,
      [
        [9, -11, 14],
        [27, -11, 14],
        [27, 2, 18],
        [9, 2, 18],
      ],
      false
    );

    // 4. Cantilevered upper robotic armature boom & sensor head
    addBoxPrimitive(vertices, edges, 4, -46, -2, 34, 8, 14, false);
    addBoxPrimitive(vertices, edges, 22, -41, 2, 10, 12, 10, false);

    // Vertical telemetry mast
    const mastIdx = vertices.length;
    vertices.push([-14, -42, -8], [-14, -60, -8], [-10, -56, -8]);
    edges.push([mastIdx, mastIdx + 1, false], [mastIdx + 1, mastIdx + 2, true]);

    // 5. Dimension tick anchors
    const dimStart = vertices.length;
    vertices.push(
      [-32, -52, 10], // 0: tower height top
      [-32, 44, 10],  // 1: tower height bottom
      [-29, 54, 24],  // 2: base width left
      [29, 54, 24]    // 3: base width right
    );

    return {
      vertices,
      edges,
      dimensions: [
        { a: dimStart, b: dimStart + 1, label: "1.2 m", tickDx: -5, tickDy: 0, textDx: -38, textDy: 3 },
        { a: dimStart + 2, b: dimStart + 3, label: "0.6 m", tickDx: 0, tickDy: 5, textDx: 0, textDy: 14 },
      ],
    };
  }

  // ==========================================================================
  // 3D MATH & CANVAS RENDERING
  // ==========================================================================

  function projectMesh(mesh, cx, cy, scale, rotX, rotY, rotZ, outPts) {
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosZ = Math.cos(rotZ);
    const sinZ = Math.sin(rotZ);
    const focal = 380;

    const verts = mesh.vertices;
    for (let i = 0; i < verts.length; i++) {
      const vx = verts[i][0];
      const vy = verts[i][1];
      const vz = verts[i][2];

      // Rotate X
      const y1 = vy * cosX - vz * sinX;
      const z1 = vy * sinX + vz * cosX;

      // Rotate Y
      const x2 = vx * cosY + z1 * sinY;
      const z2 = -vx * sinY + z1 * cosY;

      // Rotate Z
      const x3 = x2 * cosZ - y1 * sinZ;
      const y3 = x2 * sinZ + y1 * cosZ;

      const persp = focal / Math.max(60, focal - z2);
      const sx = cx + x3 * persp * scale;
      const sy = cy + y3 * persp * scale;

      if (!outPts[i]) {
        outPts[i] = { x: sx, y: sy, z: z2 };
      } else {
        outPts[i].x = sx;
        outPts[i].y = sy;
        outPts[i].z = z2;
      }
    }
    return outPts;
  }

  // Reusable projection buffers to avoid per-frame allocations
  const bufIcosa = [];
  const bufArcade = [];
  const bufTower = [];

  function drawWireframeMesh(mesh, pts, drawNodes) {
    const edges = mesh.edges;

    // Pass 1: Back / secondary edges
    ctx.beginPath();
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const p1 = pts[e[0]];
      const p2 = pts[e[1]];
      const avgZ = (p1.z + p2.z) * 0.5;
      if (e[2] || avgZ < 0) {
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
    }
    ctx.strokeStyle = COLOR_EDGE_BACK;
    ctx.stroke();

    // Pass 2: Front primary edges
    ctx.beginPath();
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (e[2]) continue;
      const p1 = pts[e[0]];
      const p2 = pts[e[1]];
      if ((p1.z + p2.z) * 0.5 >= 0) {
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
    }
    ctx.strokeStyle = COLOR_EDGE_FRONT;
    ctx.stroke();

    // Pass 3: Vertex node dots
    if (drawNodes) {
      const count = mesh.dimensions ? mesh.vertices.length - 4 : mesh.vertices.length;
      ctx.fillStyle = COLOR_NODE_BACK;
      for (let i = 0; i < count; i++) {
        if (pts[i].z < 0) {
          ctx.fillRect(pts[i].x - 0.9, pts[i].y - 0.9, 1.8, 1.8);
        }
      }
      ctx.fillStyle = COLOR_NODE_FRONT;
      for (let i = 0; i < count; i++) {
        if (pts[i].z >= 0) {
          ctx.fillRect(pts[i].x - 1.1, pts[i].y - 1.1, 2.2, 2.2);
        }
      }
    }

    // Pass 4: CAD dimension ticks & metric labels
    if (mesh.dimensions) {
      ctx.strokeStyle = COLOR_EDGE_FRONT;
      ctx.fillStyle = COLOR_DIM_TEXT;
      ctx.font = `500 10px ${FONT_MONO}`;
      ctx.textBaseline = "middle";

      for (let i = 0; i < mesh.dimensions.length; i++) {
        const d = mesh.dimensions[i];
        const pa = pts[d.a];
        const pb = pts[d.b];

        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.moveTo(pa.x - d.tickDx, pa.y - d.tickDy);
        ctx.lineTo(pa.x + d.tickDx, pa.y + d.tickDy);
        ctx.moveTo(pb.x - d.tickDx, pb.y - d.tickDy);
        ctx.lineTo(pb.x + d.tickDx, pb.y + d.tickDy);
        ctx.stroke();

        const mx = (pa.x + pb.x) * 0.5 + d.textDx;
        const my = (pa.y + pb.y) * 0.5 + d.textDy;
        ctx.textAlign = d.tickDy !== 0 ? "center" : "left";
        ctx.fillText(d.label, mx, my);
      }
    }
  }

  function renderCanvas(scrollProgress) {
    if (!ctx || isMobile || reducedMotion) return;

    ctx.clearRect(0, 0, vw, vh);
    ctx.lineWidth = 1;

    // Responsive scale clamped so props stay clean inside flanks
    const rawScale = Math.min(vw / 1440, vh / 900);
    const unitScale = Math.max(0.72, Math.min(1.22, rawScale));
    const scrollBias = scrollProgress * 1.6;

    const leftX = vw >= 1200 ? vw * 0.20 : vw * 0.14;
    const rightX = vw * 0.86;

    // 1. Left-Top: Rotating 3D Icosahedron (radius ~44) around y ~ 26%
    projectMesh(
      MESH_ICOSAHEDRON,
      leftX,
      vh * 0.26,
      unitScale,
      0.42 + icosaAngle * 0.55 + scrollBias * 0.25,
      icosaAngle + scrollBias * 0.4,
      0.18,
      bufIcosa
    );
    drawWireframeMesh(MESH_ICOSAHEDRON, bufIcosa, true);

    // 2. Right-Bottom: Isometric Arcade / Server Cabinet Cluster around y ~ 62%
    const isoYawRight = -0.62 + Math.sin(isoPhase) * 0.06 + (scrollProgress - 0.5) * 0.18;
    const isoPitchRight = 0.44 + Math.cos(isoPhase * 0.7) * 0.03;
    projectMesh(
      MESH_ARCADE_CLUSTER,
      rightX,
      vh * 0.62,
      unitScale,
      isoPitchRight,
      isoYawRight,
      0.0,
      bufArcade
    );
    drawWireframeMesh(MESH_ARCADE_CLUSTER, bufArcade, true);

    // 4. Left-Bottom: Isometric Terminal / Robotic Tower Cluster around y ~ 65%
    const isoYawLeft = 0.62 + Math.cos(isoPhase * 0.9) * 0.06 - (scrollProgress - 0.5) * 0.18;
    const isoPitchLeft = 0.43 + Math.sin(isoPhase * 0.6) * 0.03;
    projectMesh(
      MESH_TOWER_CLUSTER,
      leftX,
      vh * 0.65,
      unitScale,
      isoPitchLeft,
      isoYawLeft,
      0.0,
      bufTower
    );
    drawWireframeMesh(MESH_TOWER_CLUSTER, bufTower, true);
  }

  // ==========================================================================
  // DOM BUILDERS (SVG OVERLAY + ALTITUDE RAILS + STYLES)
  // ==========================================================================

  function ensureBaseStyles() {
    if (styleEl || document.getElementById("scene-backdrop-styles")) return;
    styleEl = document.createElement("style");
    styleEl.id = "scene-backdrop-styles";
    styleEl.textContent = [
      ".scene-backdrop{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:0;}",
      ".scene-arcs-svg,.scene-wireframe-canvas,.scene-altitude-rails{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;}",
      ".scene-altitude-rail{position:absolute;top:0;bottom:0;width:72px;overflow:hidden;}",
      ".scene-altitude-rail--left{left:20%;transform:translateX(-100%);border-right:1px solid rgba(255,255,255,0.06);}",
      ".scene-altitude-rail--right{right:20%;transform:translateX(100%);border-left:1px solid rgba(255,255,255,0.06);}",
      ".scene-altitude-track{position:absolute;top:0;left:0;right:0;will-change:transform;}",
      ".scene-altitude-step{position:relative;height:160px;font-family:'JetBrains Mono',ui-monospace,monospace;font-size:10px;line-height:1;letter-spacing:0.1em;color:rgba(255,255,255,0.22);user-select:none;}",
      ".scene-altitude-major{position:absolute;top:0;display:flex;align-items:center;gap:6px;}",
      ".scene-altitude-rail--left .scene-altitude-major{right:0;flex-direction:row-reverse;}",
      ".scene-altitude-rail--right .scene-altitude-major{left:0;}",
      ".scene-altitude-mark{display:block;width:10px;height:1px;background:rgba(255,255,255,0.24);}",
      ".scene-altitude-minor{position:absolute;width:5px;height:1px;background:rgba(255,255,255,0.10);}",
      ".scene-altitude-rail--left .scene-altitude-minor{right:0;}",
      ".scene-altitude-rail--right .scene-altitude-minor{left:0;}",
      ".scene-altitude-echo{position:absolute;top:48%;font-family:'JetBrains Mono',ui-monospace,monospace;font-size:9px;letter-spacing:0.14em;text-transform:uppercase;color:rgba(255,255,255,0.28);white-space:nowrap;max-width:64px;overflow:hidden;text-overflow:ellipsis;}",
      ".scene-altitude-rail--left .scene-altitude-echo{right:14px;text-align:right;}",
      ".scene-altitude-rail--right .scene-altitude-echo{left:14px;text-align:left;}",
      "@media (max-width:767px){.scene-altitude-rail{width:46px;}.scene-altitude-rail--left{left:0;transform:none;border-right:none;}.scene-altitude-rail--right{right:0;transform:none;border-left:none;}.scene-altitude-echo{display:none;}.scene-wireframe-canvas{display:none;}}",
    ].join("");
    const head = document.head || document.documentElement;
    head.insertBefore(styleEl, head.firstChild);
  }

  function svgNode(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      const keys = Object.keys(attrs);
      for (let i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    return el;
  }

  function arcPath(cx, cy, r, startDeg, endDeg) {
    const rad1 = (startDeg * Math.PI) / 180;
    const rad2 = (endDeg * Math.PI) / 180;
    const x1 = cx + r * Math.cos(rad1);
    const y1 = cy + r * Math.sin(rad1);
    const x2 = cx + r * Math.cos(rad2);
    const y2 = cy + r * Math.sin(rad2);
    const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
    const sweep = endDeg > startDeg ? 1 : 0;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  function addCrosshair(parent, cx, cy, size, stroke) {
    parent.appendChild(
      svgNode("path", {
        d: `M ${cx - size} ${cy} H ${cx + size} M ${cx} ${cy - size} V ${cy + size}`,
        stroke: stroke || "rgba(255, 255, 255, 0.24)",
        "stroke-width": "1",
        "vector-effect": "non-scaling-stroke",
        fill: "none",
      })
    );
  }

  function addAnnotation(parent, x, y, text, anchor) {
    const t = svgNode("text", {
      x: x,
      y: y,
      fill: "rgba(255, 255, 255, 0.24)",
      "font-family": FONT_MONO,
      "font-size": "10",
      "font-weight": "500",
      "letter-spacing": "0.08em",
      "text-anchor": anchor || "start",
    });
    t.textContent = text;
    parent.appendChild(t);
  }

  function buildSvgOverlay() {
    const svg = svgNode("svg", {
      class: "scene-arcs-svg",
      viewBox: "0 0 1440 900",
      preserveAspectRatio: "xMidYMid slice",
      "aria-hidden": "true",
    });

    // Subtle CAD datum grid hairlines on outer flanks
    const gridGroup = svgNode("g", {
      stroke: "rgba(255, 255, 255, 0.04)",
      "stroke-width": "1",
      fill: "none",
    });

    const hLines = [180, 450, 720];
    for (let i = 0; i < hLines.length; i++) {
      const y = hLines[i];
      gridGroup.appendChild(
        svgNode("path", {
          d: `M 0 ${y} H 410 M 1030 ${y} H 1440`,
          "vector-effect": "non-scaling-stroke",
        })
      );
    }

    // Vertical flank coordinate baselines
    gridGroup.appendChild(
      svgNode("path", {
        d: "M 202 48 V 852 M 1238 48 V 852",
        "stroke-dasharray": "3 7",
        "vector-effect": "non-scaling-stroke",
      })
    );
    svg.appendChild(gridGroup);

    // Sweeping radial & perspective concentric guide arcs on left & right flanks
    const arcsGroup = svgNode("g", { fill: "none" });
    const sideRadii = [380, 460, 540, 640, 760];

    for (let i = 0; i < sideRadii.length; i++) {
      const r = sideRadii[i];
      const stroke = i % 2 === 0 ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.04)";
      const dash = i % 2 === 1 ? "4 6" : null;

      const leftAttrs = {
        d: arcPath(-140, 450, r, -56, 56),
        stroke,
        "stroke-width": "1",
        "vector-effect": "non-scaling-stroke",
      };
      if (dash) leftAttrs["stroke-dasharray"] = dash;
      arcsGroup.appendChild(svgNode("path", leftAttrs));

      const rightAttrs = {
        d: arcPath(1580, 450, r, 124, 236),
        stroke,
        "stroke-width": "1",
        "vector-effect": "non-scaling-stroke",
      };
      if (dash) rightAttrs["stroke-dasharray"] = dash;
      arcsGroup.appendChild(svgNode("path", rightAttrs));
    }

    // Perspective corridor concentric arcs around center (720, 450), clipped to flanks
    const corridorRadii = [430, 545, 675];
    for (let i = 0; i < corridorRadii.length; i++) {
      const r = corridorRadii[i];
      const stroke = i === 1 ? "rgba(255, 255, 255, 0.08)" : "rgba(255, 255, 255, 0.04)";
      arcsGroup.appendChild(
        svgNode("path", {
          d: arcPath(720, 450, r, 142, 218),
          stroke,
          "stroke-width": "1",
          "vector-effect": "non-scaling-stroke",
        })
      );
      arcsGroup.appendChild(
        svgNode("path", {
          d: arcPath(720, 450, r, -38, 38),
          stroke,
          "stroke-width": "1",
          "vector-effect": "non-scaling-stroke",
        })
      );
    }

    // Concentric calibration reticles around the 4 wireframe prop anchors
    const reticles = [
      { cx: 202, cy: 234, r1: 68, r2: 96 },
      { cx: 1238, cy: 252, r1: 68, r2: 96 },
      { cx: 202, cy: 585, r1: 76, r2: 108 },
      { cx: 1238, cy: 558, r1: 76, r2: 108 },
    ];
    for (let i = 0; i < reticles.length; i++) {
      const rt = reticles[i];
      arcsGroup.appendChild(
        svgNode("circle", {
          cx: rt.cx,
          cy: rt.cy,
          r: rt.r1,
          stroke: "rgba(255, 255, 255, 0.08)",
          "stroke-width": "1",
          "vector-effect": "non-scaling-stroke",
        })
      );
      arcsGroup.appendChild(
        svgNode("circle", {
          cx: rt.cx,
          cy: rt.cy,
          r: rt.r2,
          stroke: "rgba(255, 255, 255, 0.04)",
          "stroke-width": "1",
          "stroke-dasharray": "2 6",
          "vector-effect": "non-scaling-stroke",
        })
      );
    }
    svg.appendChild(arcsGroup);

    // Subtle damped cosine glyph (top-left) & stepped sync pulse glyph (top-right)
    const glyphs = svgNode("g", {
      fill: "none",
      stroke: "rgba(255, 255, 255, 0.14)",
      "stroke-width": "1",
      "vector-effect": "non-scaling-stroke",
    });
    let waveD = "M 68 164";
    for (let s = 0; s <= 48; s++) {
      const x = s / 12;
      const py = 164 - Math.exp(-x * 0.65) * Math.cos(x * 3.8) * 10;
      waveD += ` L ${(68 + s * 2.2).toFixed(1)} ${py.toFixed(1)}`;
    }
    glyphs.appendChild(svgNode("path", { d: waveD }));
    glyphs.appendChild(
      svgNode("path", {
        d: "M 1268 166 H 1288 V 158 H 1304 V 166 H 1326 V 154 H 1338 V 166 H 1372",
      })
    );
    svg.appendChild(glyphs);

    // CAD Crosshairs (+) symmetrically across left & right flanks
    const crosshairs = [
      [54, 124], [202, 234], [202, 585], [54, 792], [356, 450],
      [1386, 124], [1238, 252], [1238, 558], [1386, 792], [1084, 450],
    ];
    for (let i = 0; i < crosshairs.length; i++) {
      addCrosshair(svg, crosshairs[i][0], crosshairs[i][1], 6, "rgba(255, 255, 255, 0.24)");
    }

    // Mathematical & Engineering Annotations in JetBrains Mono
    addAnnotation(svg, 70, 128, "y = e^(-x) cos(\u03c9x + \u03c6)", "start");
    addAnnotation(svg, 70, 144, "\u03b8 = 35.0\u00b0 // PERSP", "start");
    addAnnotation(svg, 70, 796, "Z-AXIS // ARCHIVE CORRIDOR", "start");

    addAnnotation(svg, 1370, 128, "\u0394t \u2264 16.6ms", "end");
    addAnnotation(svg, 1370, 144, "\u2211 P2P \u2225 DO-SYNC", "end");
    addAnnotation(svg, 1370, 796, "SYS // 1440\u00d7900 CAD-REF", "end");

    return svg;
  }

  function buildAltitudeRailSide(side) {
    const rail = document.createElement("div");
    rail.className = `scene-altitude-rail scene-altitude-rail--${side}`;

    const track = document.createElement("div");
    track.className = "scene-altitude-track";

    // Render 3 full cycles (24 steps = 3840px) so seamless modulo wrap covers any desktop viewport
    const totalSteps = ALTITUDE_LABELS.length * 3;
    for (let i = 0; i < totalSteps; i++) {
      const step = document.createElement("div");
      step.className = "scene-altitude-step";

      const major = document.createElement("div");
      major.className = "scene-altitude-major";

      const mark = document.createElement("span");
      mark.className = "scene-altitude-mark";

      const label = document.createElement("span");
      label.textContent = ALTITUDE_LABELS[i % ALTITUDE_LABELS.length];

      major.appendChild(mark);
      major.appendChild(label);
      step.appendChild(major);

      // 4 minor intermediate ticks between each major 500-unit step
      for (let m = 1; m <= 4; m++) {
        const minor = document.createElement("span");
        minor.className = "scene-altitude-minor";
        minor.style.top = `${m * (ALTITUDE_STEP_PX / 5)}px`;
        step.appendChild(minor);
      }

      track.appendChild(step);
    }

    const echo = document.createElement("div");
    echo.className = "scene-altitude-echo";
    echo.textContent = "ARCHIVE";

    rail.appendChild(track);
    rail.appendChild(echo);

    return { rail, track, echo };
  }

  function buildAltitudeRails() {
    const wrap = document.createElement("div");
    wrap.className = "scene-altitude-rails";
    wrap.setAttribute("aria-hidden", "true");

    const left = buildAltitudeRailSide("left");
    const right = buildAltitudeRailSide("right");

    wrap.appendChild(left.rail);
    wrap.appendChild(right.rail);

    leftTrackEl = left.track;
    rightTrackEl = right.track;
    leftEchoEl = left.echo;
    rightEchoEl = right.echo;

    return wrap;
  }

  // ==========================================================================
  // VIEWPORT & MEDIA SYNC
  // ==========================================================================

  function syncViewportCache() {
    vw = window.innerWidth || document.documentElement.clientWidth || 1440;
    vh = window.innerHeight || document.documentElement.clientHeight || 900;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    isMobile = vw < MOBILE_BREAKPOINT;

    if (!canvasEl) return;

    if (isMobile || reducedMotion) {
      canvasEl.style.display = "none";
      if (ctx) {
        ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
      }
      return;
    }

    canvasEl.style.display = "block";
    const targetW = Math.max(1, Math.round(vw * dpr));
    const targetH = Math.max(1, Math.round(vh * dpr));
    if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
      canvasEl.width = targetW;
      canvasEl.height = targetH;
    }
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function handleResize() {
    syncViewportCache();
    renderCanvas(0);
  }

  function handleMotionChange(e) {
    reducedMotion = !!(e && e.matches);
    syncViewportCache();
    if (reducedMotion && leftTrackEl && rightTrackEl) {
      leftTrackEl.style.transform = "translate3d(0, 0px, 0)";
      rightTrackEl.style.transform = "translate3d(0, 0px, 0)";
      lastOffsetPx = 0;
    } else {
      renderCanvas(0);
    }
  }

  function teardownListeners() {
    window.removeEventListener("resize", handleResize);
    if (motionQuery) {
      if (typeof motionQuery.removeEventListener === "function") {
        motionQuery.removeEventListener("change", handleMotionChange);
      } else if (typeof motionQuery.removeListener === "function") {
        motionQuery.removeListener(handleMotionChange);
      }
    }
  }

  // ==========================================================================
  // PUBLIC API
  // ==========================================================================

  function init(container) {
    if (!container) return;

    teardownListeners();
    ensureBaseStyles();

    containerEl = container;
    containerEl.innerHTML = "";

    motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    reducedMotion = !!(motionQuery && motionQuery.matches);

    // a) SVG Concentric Guide Arcs + Crosshairs + Math Annotations
    svgEl = buildSvgOverlay();
    containerEl.appendChild(svgEl);

    // b) HiDPI 3D Wireframe Canvas
    canvasEl = document.createElement("canvas");
    canvasEl.className = "scene-wireframe-canvas";
    canvasEl.setAttribute("aria-hidden", "true");
    ctx = canvasEl.getContext("2d");
    containerEl.appendChild(canvasEl);

    // c) Flanking Altitude Ruler Rails
    railsEl = buildAltitudeRails();
    containerEl.appendChild(railsEl);

    lastFrameTime = typeof performance !== "undefined" ? performance.now() : Date.now();
    lastOffsetPx = null;
    lastTitle = null;
    initialized = true;

    syncViewportCache();
    window.addEventListener("resize", handleResize, { passive: true });
    if (motionQuery) {
      if (typeof motionQuery.addEventListener === "function") {
        motionQuery.addEventListener("change", handleMotionChange);
      } else if (typeof motionQuery.addListener === "function") {
        motionQuery.addListener(handleMotionChange);
      }
    }

    // Initial draw
    renderCanvas(0);
  }

  function update(scrollProgress, scrollY, activeTitle) {
    if (!initialized || !containerEl) return;

    const progress = Number.isFinite(scrollProgress) ? scrollProgress : 0;
    const sy = Number.isFinite(scrollY) ? scrollY : 0;
    const title = typeof activeTitle === "string" ? activeTitle.trim() : "";

    // 1. Update active section echo labels only when activeTitle changes
    if (title !== lastTitle) {
      lastTitle = title;
      const displayTitle = title ? title.toUpperCase() : "ARCHIVE";
      if (leftEchoEl) leftEchoEl.textContent = displayTitle;
      if (rightEchoEl) rightEchoEl.textContent = displayTitle;
    }

    // 2. Update altitude ruler rails via pure translate3d modulo repeating cycle
    if (!reducedMotion && leftTrackEl && rightTrackEl) {
      const parallax = Math.max(0, sy) * 0.45;
      const offset = -(parallax % ALTITUDE_CYCLE_PX);
      const rounded = Math.round(offset * 10) / 10;
      if (rounded !== lastOffsetPx) {
        lastOffsetPx = rounded;
        const tf = `translate3d(0, ${rounded}px, 0)`;
        leftTrackEl.style.transform = tf;
        rightTrackEl.style.transform = tf;
      }
    }

    // 3. Skip canvas rendering on mobile (<768px) or reduced motion
    if (isMobile || reducedMotion || !ctx) return;

    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const elapsed = now - lastFrameTime;
    const scrollChanged = Math.abs(progress - lastDrawnProgress) > 0.0005;
    if (!scrollChanged && elapsed < FRAME_INTERVAL_MS) return;

    if (elapsed >= FRAME_INTERVAL_MS) {
      const dt = Math.min(0.05, Math.max(0.001, elapsed / 1000));
      lastFrameTime = now;
      icosaAngle += dt * 0.36;
      isoPhase += dt * 0.55;
    }

    lastDrawnProgress = progress;
    renderCanvas(progress);
  }

  window.Scene = {
    init: init,
    update: update,
  };
})();
