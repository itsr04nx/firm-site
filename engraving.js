/* ============================================================================
   ROHAN.RUN.PLACE — Live Copperplate Engraving & Chiaroscuro Oil Engine
   Renders razor-sharp Retina Canvas2D architectural engravings & a matching
   oil-study frieze directly in the browser — reactive to Edition palettes,
   pointer parallax, and scroll depth.
   ============================================================================ */

(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function palette() {
    const cs = getComputedStyle(document.documentElement);
    return {
      paper: cs.getPropertyValue("--paper").trim() || "#000000",
      ink: cs.getPropertyValue("--ink").trim() || "#cdc4ba",
      inkDim: cs.getPropertyValue("--ink-dim").trim() || "#b0a9a0",
      inkMuted: cs.getPropertyValue("--ink-muted").trim() || "#958f87",
      signal: cs.getPropertyValue("--signal").trim() || "#ce5e32",
    };
  }

  function hexToRgba(hex, a) {
    const h = hex.replace("#", "").trim();
    if (h.length !== 6) return `rgba(205,196,186,${a})`;
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${a})`;
  }

  // Deterministic pseudo-random generator for stable hatching & starfields
  function mulberry32(seed) {
    return () => {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* --------------------------------------------------------------------------
     1. HERO OBSERVATORY ENGRAVING (Interactive parallax + 3D armillary sphere)
     -------------------------------------------------------------------------- */
  const heroCanvas = document.getElementById("heroCanvas");
  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    let W = 0, H = 0, DPR = 1;
    let mx = 0, my = 0, tx = 0, ty = 0;
    let scrollP = 0;
    let phase = 0;
    let stars = [];

    const resizeHero = () => {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = heroCanvas.clientWidth || window.innerWidth;
      H = heroCanvas.clientHeight || window.innerHeight;
      heroCanvas.width = Math.round(W * DPR);
      heroCanvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      const rand = mulberry32(20261225);
      stars = Array.from({ length: 190 }, () => ({
        x: rand() * W,
        y: rand() * H * 0.78,
        r: rand() < 0.14 ? 1.55 : rand() * 0.95 + 0.35,
        a: 0.16 + rand() * 0.55,
        tw: rand() * Math.PI * 2,
      }));
    };

    const drawMonolith = (cx, baseY, w, h, p, pal, accentTop = false) => {
      const topY = baseY - h;
      const sideW = w * 0.34;
      const faceW = w * 0.66;
      const lx = cx - faceW / 2;
      const rx = cx + faceW / 2;

      // Shadow cast on horizon
      ctx.save();
      const sg = ctx.createLinearGradient(cx, baseY, cx - h * 0.45, baseY + 42);
      sg.addColorStop(0, hexToRgba(pal.ink, 0.13));
      sg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(lx, baseY);
      ctx.lineTo(rx + sideW, baseY);
      ctx.lineTo(cx - h * 0.34, baseY + 42);
      ctx.lineTo(lx - h * 0.5, baseY + 34);
      ctx.closePath();
      ctx.fill();

      // Solid black occlusion face
      ctx.fillStyle = pal.paper;
      ctx.beginPath();
      ctx.moveTo(lx, baseY);
      ctx.lineTo(lx, topY + 14);
      ctx.lineTo(cx + 6, topY - 12);
      ctx.lineTo(rx + sideW, topY + 16);
      ctx.lineTo(rx + sideW, baseY);
      ctx.closePath();
      ctx.fill();

      // Front lit engraved face (dense horizontal burin hatching)
      ctx.strokeStyle = hexToRgba(pal.ink, 0.72);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let y = topY + 18; y < baseY; y += 5.5) {
        const t = (y - topY) / h;
        const inset = t < 0.2 ? 0 : 1;
        ctx.moveTo(lx + 4, y);
        ctx.lineTo(rx - 4 - (t * 6 * inset), y);
      }
      ctx.stroke();

      // Side face (diagonal crosshatch engraving)
      ctx.strokeStyle = hexToRgba(pal.ink, 0.28);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let y = topY + 18; y < baseY; y += 6.5) {
        ctx.moveTo(rx + 2, y);
        ctx.lineTo(rx + sideW - 2, Math.min(baseY, y + 18));
      }
      for (let y = topY + 26; y < baseY; y += 11) {
        ctx.moveTo(rx + sideW - 2, y);
        ctx.lineTo(rx + 2, Math.min(baseY, y + 16));
      }
      ctx.stroke();

      // Vertical architectural ribs
      ctx.strokeStyle = hexToRgba(pal.ink, 0.88);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(lx, baseY);
      ctx.lineTo(lx, topY + 14);
      ctx.lineTo(cx + 6, topY - 12);
      ctx.lineTo(rx + sideW, topY + 16);
      ctx.lineTo(rx + sideW, baseY);
      ctx.moveTo(rx, baseY);
      ctx.lineTo(rx, topY + 12);
      ctx.lineTo(cx + 6, topY - 12);
      ctx.stroke();

      // Fine vertical fluting lines
      ctx.strokeStyle = hexToRgba(pal.ink, 0.35);
      ctx.lineWidth = 0.7;
      for (let i = 1; i <= 3; i++) {
        const fx = lx + (faceW * i) / 4;
        ctx.beginPath();
        ctx.moveTo(fx, topY + 12);
        ctx.lineTo(fx, baseY);
        ctx.stroke();
      }

      // Slit apertures (server bay lancets)
      for (let row = 0; row < 5; row++) {
        const wy = topY + 46 + row * Math.max(26, h * 0.14);
        if (wy > baseY - 26) break;
        const lit = accentTop && row === 0;
        ctx.fillStyle = lit ? pal.signal : hexToRgba(pal.ink, row % 2 === 0 ? 0.82 : 0.38);
        ctx.fillRect(cx - faceW * 0.18, wy, 4, 14);
        ctx.fillRect(cx - faceW * 0.04, wy, 4, 14);
      }

      // Spire & signal ember
      if (accentTop) {
        ctx.strokeStyle = hexToRgba(pal.ink, 0.85);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(cx + 6, topY - 12);
        ctx.lineTo(cx + 6, topY - 64);
        ctx.stroke();

        const glow = ctx.createRadialGradient(cx + 6, topY - 68, 0, cx + 6, topY - 68, 46);
        glow.addColorStop(0, hexToRgba(pal.signal, 0.95));
        glow.addColorStop(0.28, hexToRgba(pal.signal, 0.32));
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx + 6, topY - 68, 46, 0, Math.PI * 2);
        ctx.fill();

        // Crisp 4-point star
        const sr = 6 + Math.sin(p * 2.4) * 1.4;
        ctx.strokeStyle = pal.signal;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(cx + 6 - sr * 1.8, topY - 68);
        ctx.lineTo(cx + 6 + sr * 1.8, topY - 68);
        ctx.moveTo(cx + 6, topY - 68 - sr * 1.8);
        ctx.lineTo(cx + 6, topY - 68 + sr * 1.8);
        ctx.stroke();
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(cx + 6, topY - 68, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawArmillary = (cx, cy, r, p, pal) => {
      ctx.save();
      ctx.translate(cx, cy);

      // Outer engraved compass ring
      ctx.strokeStyle = hexToRgba(pal.ink, 0.32);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.18, 0, Math.PI * 2);
      ctx.stroke();

      // Compass degree ticks
      ctx.beginPath();
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2 + p * 0.04;
        const inner = i % 6 === 0 ? r * 1.11 : r * 1.15;
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18);
      }
      ctx.stroke();

      // 3D tilting meridian ellipses
      const rings = [
        { rx: r, ry: r * 0.34, rot: -0.35 + Math.sin(p * 0.22) * 0.08, a: 0.72, dash: [] },
        { rx: r * 0.92, ry: r * 0.56, rot: 0.62 + p * 0.07, a: 0.45, dash: [4, 4] },
        { rx: r * 0.42, ry: r * 0.96, rot: -0.18 - p * 0.05, a: 0.52, dash: [] },
        { rx: r * 1.38, ry: r * 0.24, rot: -0.22, a: 0.36, dash: [6, 5] },
      ];
      rings.forEach((rg) => {
        ctx.save();
        ctx.rotate(rg.rot);
        ctx.setLineDash(rg.dash);
        ctx.strokeStyle = hexToRgba(pal.ink, rg.a);
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.ellipse(0, 0, rg.rx, rg.ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Orbiting signal node
      const oa = p * 0.45;
      const ox = Math.cos(oa) * r * 1.38;
      const oy = Math.sin(oa) * r * 0.24;
      const rx = ox * Math.cos(-0.22) - oy * Math.sin(-0.22);
      const ry = ox * Math.sin(-0.22) + oy * Math.cos(-0.22);
      ctx.fillStyle = pal.signal;
      ctx.beginPath();
      ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const renderHero = () => {
      const pal = palette();
      mx += (tx - mx) * 0.06;
      my += (ty - my) * 0.06;
      if (!reducedMotion) phase += 0.014;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = pal.paper;
      ctx.fillRect(0, 0, W, H);

      const focusX = W * 0.72 + mx * 18;
      const horizonY = H * 0.76 - scrollP * 28 + my * 8;

      // Atmospheric halo behind observatory
      const halo = ctx.createRadialGradient(focusX, horizonY - H * 0.28, 20, focusX, horizonY - H * 0.26, Math.max(W, H) * 0.52);
      halo.addColorStop(0, hexToRgba(pal.ink, 0.16));
      halo.addColorStop(0.45, hexToRgba(pal.ink, 0.055));
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      // Engraving sky hatching curves (celestial woodcut arcs)
      ctx.save();
      ctx.strokeStyle = hexToRgba(pal.ink, 0.12);
      ctx.lineWidth = 0.85;
      for (let i = 1; i <= 11; i++) {
        ctx.beginPath();
        ctx.arc(focusX, horizonY + 80, i * (Math.min(W, H) * 0.09), Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
      }
      ctx.restore();

      // Stippled starfield (weighted right)
      stars.forEach((st) => {
        const bias = Math.max(0.15, (st.x - W * 0.12) / (W * 0.88));
        const twinkle = 0.72 + 0.28 * Math.sin(phase * 1.1 + st.tw);
        ctx.fillStyle = hexToRgba(pal.ink, st.a * bias * twinkle);
        ctx.beginPath();
        ctx.arc(st.x + mx * (st.r * 5), st.y + my * (st.r * 3), st.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Distant etched mountain ridge behind the monoliths
      ctx.save();
      ctx.strokeStyle = hexToRgba(pal.ink, 0.24);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(W * 0.34, horizonY);
      ctx.lineTo(W * 0.44, horizonY - 58);
      ctx.lineTo(W * 0.53, horizonY - 26);
      ctx.lineTo(W * 0.65, horizonY - 94);
      ctx.lineTo(W * 0.78, horizonY - 62);
      ctx.lineTo(W * 0.89, horizonY - 108);
      ctx.lineTo(W + 10, horizonY - 40);
      ctx.stroke();
      ctx.restore();

      // Architectural perspective drafting plane below horizon
      ctx.save();
      ctx.strokeStyle = hexToRgba(pal.ink, 0.14);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(W, horizonY);
      for (let i = -8; i <= 10; i++) {
        ctx.moveTo(focusX + i * 32, horizonY);
        ctx.lineTo(focusX + i * 165, H + 40);
      }
      for (let d = 1; d <= 9; d++) {
        const y = horizonY + d * d * 4.4;
        if (y > H) break;
        ctx.moveTo(W * 0.25, y);
        ctx.lineTo(W, y);
      }
      ctx.stroke();
      ctx.restore();

      // Armillary sphere behind central spire
      const armR = Math.min(W, H) * 0.175;
      drawArmillary(focusX - 8 + mx * 10, horizonY - H * 0.36 + my * 10, armR, phase, pal);

      // Telemetry catenary links connecting the 3 monoliths
      const m1x = focusX - Math.min(180, W * 0.13);
      const m2x = focusX;
      const m3x = focusX + Math.min(185, W * 0.135);
      const m1h = Math.min(240, H * 0.29);
      const m2h = Math.min(390, H * 0.46);
      const m3h = Math.min(275, H * 0.33);

      ctx.save();
      ctx.strokeStyle = hexToRgba(pal.signal, 0.65);
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(m1x, horizonY - m1h + 26);
      ctx.quadraticCurveTo((m1x + m2x) / 2, horizonY - m2h + 40, m2x, horizonY - m2h + 62);
      ctx.moveTo(m2x, horizonY - m2h + 72);
      ctx.quadraticCurveTo((m2x + m3x) / 2, horizonY - m3h + 20, m3x, horizonY - m3h + 24);
      ctx.stroke();
      ctx.restore();

      // Draw the three stone monolith pillars (micro-1, a1, micro-2)
      drawMonolith(m1x, horizonY + 8, Math.min(72, W * 0.055), m1h, phase, pal, false);
      drawMonolith(m3x, horizonY + 12, Math.min(78, W * 0.058), m3h, phase, pal, false);
      drawMonolith(m2x, horizonY + 22, Math.min(102, W * 0.075), m2h, phase, pal, true);

      // Small engraved plate ticks & drafting ruler on lower-right
      ctx.save();
      ctx.font = '10px "Martian Mono", monospace';
      ctx.fillStyle = hexToRgba(pal.inkMuted, 0.72);
      ctx.fillText("FIG. 01 — THREE-NODE OBSERVATORY", W * 0.56, horizonY + 22);
      ctx.fillText("OCI VCN 10.0.0.0/24 · MESH 100.64.0.0/10", W * 0.56, horizonY + 38);
      ctx.restore();

      // Left-side fade to keep headline typography pure & ultra-legible
      const mask = ctx.createLinearGradient(0, 0, W * 0.62, 0);
      mask.addColorStop(0, pal.paper);
      mask.addColorStop(0.52, hexToRgba(pal.paper, 0.88));
      mask.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mask;
      ctx.fillRect(0, 0, W * 0.62, H);

      if (!reducedMotion) requestAnimationFrame(renderHero);
    };

    resizeHero();
    window.addEventListener("resize", () => { resizeHero(); if (reducedMotion) renderHero(); });
    window.addEventListener("pointermove", (e) => {
      tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    }, { passive: true });
    window.addEventListener("scroll", () => {
      const s = window.scrollY || 0;
      scrollP = Math.min(1.2, s / Math.max(1, window.innerHeight));
    }, { passive: true });
    document.querySelectorAll(".swatch-btn").forEach((b) =>
      b.addEventListener("click", () => setTimeout(() => { if (reducedMotion) renderHero(); }, 60))
    );
    renderHero();
  }

  /* --------------------------------------------------------------------------
     2. PANORAMIC FRIEZE: ENGRAVED COPPERPLATE + OIL-PAINTING TWIN (.lens)
     -------------------------------------------------------------------------- */
  const cEng = document.getElementById("friezeEngravedCanvas");
  const cOil = document.getElementById("friezeOilCanvas");

  function drawFrieze(canvas, mode) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const W = canvas.clientWidth || 1440;
    const H = canvas.clientHeight || 360;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const pal = palette();
    const rand = mulberry32(4409);
    const isOil = mode === "oil";
    const waterY = H * 0.72;

    // Sky background
    if (isOil) {
      const sky = ctx.createLinearGradient(0, 0, 0, waterY);
      sky.addColorStop(0, "#070c17");
      sky.addColorStop(0.45, "#152538");
      sky.addColorStop(0.78, "#2c3442");
      sky.addColorStop(1, "#5c3d2d");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, waterY);

      // Painterly impasto horizontal brushwork strokes in sky
      for (let i = 0; i < 240; i++) {
        const bx = rand() * W;
        const by = rand() * waterY;
        const bw = 28 + rand() * 90;
        const warm = by > waterY * 0.56;
        ctx.fillStyle = warm
          ? `rgba(206, 122, 68, ${0.03 + rand() * 0.08})`
          : `rgba(110, 152, 186, ${0.025 + rand() * 0.07})`;
        ctx.fillRect(bx, by, bw, 2 + rand() * 4.5);
      }

      // Warm golden sunset / nebula glow behind central obelisks
      const sun = ctx.createRadialGradient(W * 0.48, H * 0.52, 10, W * 0.48, H * 0.52, W * 0.28);
      sun.addColorStop(0, "rgba(235, 166, 94, 0.36)");
      sun.addColorStop(0.45, "rgba(206, 94, 50, 0.14)");
      sun.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, waterY);
    } else {
      ctx.fillStyle = pal.paper;
      ctx.fillRect(0, 0, W, H);
      // Horizontal copperplate sky burin lines
      ctx.strokeStyle = hexToRgba(pal.ink, 0.09);
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let y = 8; y < waterY; y += 5) {
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
      }
      ctx.stroke();
    }

    // Subtle stars
    for (let i = 0; i < 120; i++) {
      const sx = rand() * W;
      const sy = rand() * waterY * 0.65;
      ctx.fillStyle = isOil ? `rgba(245, 228, 196, ${0.25 + rand() * 0.6})` : hexToRgba(pal.ink, 0.25 + rand() * 0.45);
      ctx.fillRect(sx, sy, 1.4, 1.4);
    }

    // Far mountains
    const drawRidge = (pts, fillOil, strokeEng) => {
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      pts.forEach(([px, py]) => ctx.lineTo(px * W, py * H));
      ctx.lineTo(W, waterY);
      ctx.closePath();
      if (isOil) {
        ctx.fillStyle = fillOil;
        ctx.fill();
      } else {
        ctx.fillStyle = pal.paper;
        ctx.fill();
        ctx.strokeStyle = strokeEng;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        // Diagonal woodcut ridge hatching
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = hexToRgba(pal.ink, 0.19);
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        for (let x = -H; x < W + H; x += 7) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x + 120, waterY);
        }
        ctx.stroke();
        ctx.restore();
      }
    };

    drawRidge([[0.0, 0.56], [0.12, 0.42], [0.22, 0.50], [0.34, 0.36], [0.46, 0.48], [0.58, 0.34], [0.72, 0.46], [0.85, 0.38], [1.0, 0.54]], "#16202b", hexToRgba(pal.ink, 0.42));
    drawRidge([[0.0, 0.64], [0.18, 0.55], [0.30, 0.62], [0.45, 0.51], [0.62, 0.60], [0.76, 0.49], [0.92, 0.59], [1.0, 0.66]], "#1e2722", hexToRgba(pal.ink, 0.65));

    // FAR LEFT: Lighthouse casting geometric rays
    const lx = W * 0.13;
    const ly = waterY;
    const lh = H * 0.46;
    if (isOil) {
      const beam = ctx.createRadialGradient(lx, ly - lh + 12, 4, lx, ly - lh + 12, W * 0.22);
      beam.addColorStop(0, "rgba(255, 214, 130, 0.85)");
      beam.addColorStop(0.25, "rgba(206, 120, 56, 0.26)");
      beam.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(lx, ly - lh + 12);
      ctx.lineTo(lx + W * 0.26, ly - lh - 60);
      ctx.lineTo(lx + W * 0.26, ly - lh + 85);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#b8a892";
    } else {
      ctx.strokeStyle = hexToRgba(pal.ink, 0.28);
      ctx.lineWidth = 0.8;
      for (let a = -0.35; a <= 0.35; a += 0.12) {
        ctx.beginPath();
        ctx.moveTo(lx, ly - lh + 12);
        ctx.lineTo(lx + Math.cos(a) * W * 0.22, ly - lh + 12 + Math.sin(a) * W * 0.22);
        ctx.stroke();
      }
      ctx.fillStyle = pal.paper;
    }
    ctx.beginPath();
    ctx.moveTo(lx - 14, ly);
    ctx.lineTo(lx - 8, ly - lh);
    ctx.lineTo(lx + 8, ly - lh);
    ctx.lineTo(lx + 14, ly);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isOil ? "#2c221b" : pal.ink;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = isOil ? "#ffd479" : pal.signal;
    ctx.fillRect(lx - 5, ly - lh - 8, 10, 8);

    // CENTER: Three slender monolith obelisks with telemetry catenaries
    const obs = [
      { x: W * 0.42, h: H * 0.42, w: 18 },
      { x: W * 0.48, h: H * 0.56, w: 24 },
      { x: W * 0.54, h: H * 0.45, w: 19 },
    ];
    // Arcs between obelisks
    ctx.save();
    ctx.strokeStyle = isOil ? "#ce5e32" : pal.signal;
    ctx.lineWidth = isOil ? 1.8 : 1.05;
    ctx.setLineDash(isOil ? [] : [4, 4]);
    ctx.beginPath();
    ctx.moveTo(obs[0].x, waterY - obs[0].h + 14);
    ctx.quadraticCurveTo((obs[0].x + obs[1].x) / 2, waterY - obs[1].h - 14, obs[1].x, waterY - obs[1].h + 18);
    ctx.moveTo(obs[1].x, waterY - obs[1].h + 18);
    ctx.quadraticCurveTo((obs[1].x + obs[2].x) / 2, waterY - obs[2].h - 18, obs[2].x, waterY - obs[2].h + 14);
    ctx.stroke();
    ctx.restore();

    obs.forEach((o, idx) => {
      ctx.fillStyle = isOil ? (idx === 1 ? "#363e4a" : "#28303b") : pal.paper;
      ctx.beginPath();
      ctx.moveTo(o.x - o.w / 2, waterY);
      ctx.lineTo(o.x - o.w * 0.36, waterY - o.h);
      ctx.lineTo(o.x, waterY - o.h - 16);
      ctx.lineTo(o.x + o.w * 0.36, waterY - o.h);
      ctx.lineTo(o.x + o.w / 2, waterY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isOil ? "#d8c4a6" : pal.ink;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      if (idx === 1) {
        ctx.fillStyle = isOil ? "#ff9854" : pal.signal;
        ctx.beginPath();
        ctx.arc(o.x, waterY - o.h - 22, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Celestial Armillary Ring flanking the central obelisks
    ctx.save();
    ctx.translate(W * 0.65, H * 0.34);
    ctx.strokeStyle = isOil ? "rgba(232, 191, 118, 0.85)" : hexToRgba(pal.ink, 0.72);
    ctx.lineWidth = isOil ? 1.6 : 1.0;
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 44, 16, 0.35, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 16, 44, -0.25, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // RIGHT: Stone Aqueduct Bridge
    const aqStart = W * 0.72;
    const aqEnd = W * 0.96;
    const aqTop = waterY - H * 0.22;
    const arches = 5;
    const span = (aqEnd - aqStart) / arches;
    ctx.fillStyle = isOil ? "#58483c" : pal.paper;
    ctx.strokeStyle = isOil ? "#cdb99b" : pal.ink;
    ctx.lineWidth = 1.1;
    ctx.fillRect(aqStart, aqTop, aqEnd - aqStart, 10);
    ctx.strokeRect(aqStart, aqTop, aqEnd - aqStart, 10);
    for (let i = 0; i < arches; i++) {
      const x = aqStart + i * span;
      ctx.fillRect(x, aqTop + 10, 9, waterY - (aqTop + 10));
      ctx.strokeRect(x, aqTop + 10, 9, waterY - (aqTop + 10));
      ctx.beginPath();
      ctx.arc(x + span / 2 + 4.5, aqTop + 28, span / 2 - 4.5, Math.PI, 0);
      ctx.stroke();
    }

    // WATER & REFLECTIONS
    if (isOil) {
      const wg = ctx.createLinearGradient(0, waterY, 0, H);
      wg.addColorStop(0, "#24303c");
      wg.addColorStop(0.5, "#111b24");
      wg.addColorStop(1, "#070b10");
      ctx.fillStyle = wg;
      ctx.fillRect(0, waterY, W, H - waterY);
      // Warm shimmer ripples under central sunset & lighthouse
      for (let y = waterY + 5; y < H - 4; y += 5) {
        const w1 = 20 + rand() * 80;
        ctx.fillStyle = `rgba(232, 162, 88, ${0.08 + rand() * 0.14})`;
        ctx.fillRect(W * 0.48 - w1 / 2 + (rand() - 0.5) * 60, y, w1, 2);
        const w2 = 12 + rand() * 34;
        ctx.fillStyle = `rgba(255, 210, 125, ${0.09 + rand() * 0.12})`;
        ctx.fillRect(lx - w2 / 2, y, w2, 1.8);
      }
    } else {
      ctx.fillStyle = pal.paper;
      ctx.fillRect(0, waterY, W, H - waterY);
      ctx.strokeStyle = hexToRgba(pal.ink, 0.32);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, waterY);
      ctx.lineTo(W, waterY);
      for (let y = waterY + 6; y < H; y += 6.5) {
        for (let seg = 0; seg < 10; seg++) {
          const sx = rand() * W;
          const sw = 18 + rand() * 76;
          ctx.moveTo(sx, y);
          ctx.lineTo(sx + sw, y);
        }
      }
      ctx.stroke();
    }
  }

  const renderFrieze = () => {
    drawFrieze(cEng, "engraved");
    drawFrieze(cOil, "oil");
  };
  renderFrieze();
  window.addEventListener("resize", renderFrieze);
  document.querySelectorAll(".swatch-btn").forEach((b) =>
    b.addEventListener("click", () => setTimeout(renderFrieze, 60))
  );
})();
