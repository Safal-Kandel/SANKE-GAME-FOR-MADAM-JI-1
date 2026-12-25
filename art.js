/* =====================================================================
   SNAKE PARADISE — High-Resolution Cartoon Vector Art Renderer
   Draws animated fruits, power-ups, expressive slithering cartoon snakes,
   and 4 rich animated environments (Jungle, Desert, Neon City, Snow World).
   ===================================================================== */
(function () {
  const SP = (window.SnakeParadise = window.SnakeParadise || {});
  const TWO_PI = Math.PI * 2;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ===================================================================
     1. CARTOON FRUITS RENDERER
     Draws each fruit centered at (0,0) scaled to radius `r`.
     =================================================================== */
  function drawFruitShape(ctx, id, r) {
    ctx.save();
    switch (id) {
      case "cherry": {
        // Stems
        ctx.strokeStyle = "#3c8c2e";
        ctx.lineWidth = r * 0.15;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-r * 0.38, r * 0.15);
        ctx.quadraticCurveTo(-r * 0.15, -r * 0.65, r * 0.12, -r * 0.85);
        ctx.moveTo(r * 0.38, r * 0.2);
        ctx.quadraticCurveTo(r * 0.25, -r * 0.48, r * 0.12, -r * 0.85);
        ctx.stroke();
        // Cute leaf
        ctx.fillStyle = "#56d64b";
        ctx.strokeStyle = "#1f6a29";
        ctx.lineWidth = r * 0.08;
        ctx.beginPath();
        ctx.ellipse(r * 0.38, -r * 0.72, r * 0.32, r * 0.16, -0.35, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
        // Left & right glossy cherries
        [[-r * 0.36, r * 0.26, r * 0.44], [r * 0.36, r * 0.32, r * 0.42]].forEach(([cx, cy, cr]) => {
          const g = ctx.createRadialGradient(cx - cr * 0.3, cy - cr * 0.3, cr * 0.1, cx, cy, cr);
          g.addColorStop(0, "#ff7d97");
          g.addColorStop(0.55, "#e61945");
          g.addColorStop(1, "#8c0b2c");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, TWO_PI);
          ctx.fill();
          ctx.strokeStyle = "#69071e";
          ctx.lineWidth = r * 0.08;
          ctx.stroke();
          // Gloss highlight
          ctx.fillStyle = "rgba(255,255,255,0.75)";
          ctx.beginPath();
          ctx.ellipse(cx - cr * 0.32, cy - cr * 0.3, cr * 0.2, cr * 0.12, -0.6, 0, TWO_PI);
          ctx.fill();
        });
        break;
      }

      case "strawberry": {
        const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, r * 0.08, r * 0.95);
        g.addColorStop(0, "#ff7c8f");
        g.addColorStop(0.55, "#ff2a4b");
        g.addColorStop(1, "#b50c2b");
        ctx.fillStyle = g;
        ctx.strokeStyle = "#7a081d";
        ctx.lineWidth = r * 0.08;
        ctx.beginPath();
        ctx.moveTo(0, r * 0.88);
        ctx.bezierCurveTo(-r * 0.85, r * 0.35, -r * 0.88, -r * 0.52, -r * 0.22, -r * 0.56);
        ctx.quadraticCurveTo(0, -r * 0.52, r * 0.22, -r * 0.56);
        ctx.bezierCurveTo(r * 0.88, -r * 0.52, r * 0.85, r * 0.35, 0, r * 0.88);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Seeds
        ctx.fillStyle = "#ffe680";
        const seeds = [[-0.36, -0.15], [0, -0.1], [0.36, -0.15], [-0.26, 0.2], [0.26, 0.2], [0, 0.42], [0, 0.15]];
        seeds.forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.ellipse(sx * r, sy * r, r * 0.055, r * 0.09, 0, 0, TWO_PI);
          ctx.fill();
        });
        // Crown leaves
        ctx.fillStyle = "#48d149";
        ctx.strokeStyle = "#1d6e24";
        ctx.lineWidth = r * 0.07;
        for (let i = -2; i <= 2; i++) {
          ctx.save();
          ctx.translate(0, -r * 0.52);
          ctx.rotate(i * 0.46);
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.1, r * 0.15, r * 0.32, 0, 0, TWO_PI);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        // Highlight
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.beginPath();
        ctx.ellipse(-r * 0.35, -r * 0.26, r * 0.16, r * 0.09, -0.65, 0, TWO_PI);
        ctx.fill();
        break;
      }

      case "apple": {
        // Stem
        ctx.strokeStyle = "#6e3d19";
        ctx.lineWidth = r * 0.15;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.5);
        ctx.quadraticCurveTo(r * 0.06, -r * 0.85, r * 0.2, -r * 0.92);
        ctx.stroke();
        // Leaf
        ctx.fillStyle = "#5be04d";
        ctx.strokeStyle = "#1f6a29";
        ctx.lineWidth = r * 0.07;
        ctx.beginPath();
        ctx.ellipse(r * 0.34, -r * 0.72, r * 0.3, r * 0.15, -0.4, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
        // Apple body
        const g = ctx.createRadialGradient(-r * 0.3, -r * 0.25, r * 0.1, 0, r * 0.08, r * 0.95);
        g.addColorStop(0, "#ff7c78");
        g.addColorStop(0.55, "#e62432");
        g.addColorStop(1, "#940d1b");
        ctx.fillStyle = g;
        ctx.strokeStyle = "#660a14";
        ctx.lineWidth = r * 0.08;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.48);
        ctx.bezierCurveTo(-r * 0.52, -r * 0.82, -r * 0.95, -r * 0.22, -r * 0.68, r * 0.45);
        ctx.bezierCurveTo(-r * 0.46, r * 0.88, -r * 0.14, r * 0.88, 0, r * 0.72);
        ctx.bezierCurveTo(r * 0.14, r * 0.88, r * 0.46, r * 0.88, r * 0.68, r * 0.45);
        ctx.bezierCurveTo(r * 0.95, -r * 0.22, r * 0.52, -r * 0.82, 0, -r * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Gloss
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath();
        ctx.ellipse(-r * 0.36, -r * 0.16, r * 0.18, r * 0.28, -0.35, 0, TWO_PI);
        ctx.fill();
        break;
      }

      case "grapes": {
        // Stem & leaf
        ctx.strokeStyle = "#5c3416";
        ctx.lineWidth = r * 0.13;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.5);
        ctx.quadraticCurveTo(r * 0.08, -r * 0.82, r * 0.26, -r * 0.88);
        ctx.stroke();
        ctx.fillStyle = "#53d64b";
        ctx.strokeStyle = "#1f6a29";
        ctx.lineWidth = r * 0.07;
        ctx.beginPath();
        ctx.ellipse(-r * 0.28, -r * 0.72, r * 0.28, r * 0.15, 0.3, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
        // Cluster of purple grapes
        const pts = [
          [-0.36, -0.3], [0, -0.34], [0.36, -0.3],
          [-0.44, 0.02], [-0.12, 0.02], [0.22, 0.02], [0.46, 0.02],
          [-0.26, 0.34], [0.06, 0.34], [0.32, 0.34],
          [0, 0.64]
        ];
        pts.forEach(([px, py]) => {
          const cx = px * r;
          const cy = py * r;
          const gr = r * 0.28;
          const g = ctx.createRadialGradient(cx - gr * 0.3, cy - gr * 0.3, gr * 0.1, cx, cy, gr);
          g.addColorStop(0, "#e0aaff");
          g.addColorStop(0.55, "#8e33d1");
          g.addColorStop(1, "#4a0e78");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx, cy, gr, 0, TWO_PI);
          ctx.fill();
          ctx.strokeStyle = "#360a59";
          ctx.lineWidth = r * 0.055;
          ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,0.6)";
          ctx.beginPath();
          ctx.arc(cx - gr * 0.32, cy - gr * 0.32, gr * 0.2, 0, TWO_PI);
          ctx.fill();
        });
        break;
      }

      case "watermelon": {
        ctx.rotate(-0.18);
        // Green rind arc
        ctx.fillStyle = "#22a84a";
        ctx.strokeStyle = "#0e5725";
        ctx.lineWidth = r * 0.08;
        ctx.beginPath();
        ctx.arc(0, -r * 0.12, r * 0.88, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // White inner rind
        ctx.fillStyle = "#eaffdb";
        ctx.beginPath();
        ctx.arc(0, -r * 0.12, r * 0.72, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        // Juicy pink flesh
        const g = ctx.createRadialGradient(0, -r * 0.05, r * 0.05, 0, -r * 0.12, r * 0.68);
        g.addColorStop(0, "#ff7b93");
        g.addColorStop(0.7, "#ff2e55");
        g.addColorStop(1, "#c9183c");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -r * 0.12, r * 0.64, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        // Seeds
        ctx.fillStyle = "#211518";
        [[-0.3, 0.14], [0, 0.1], [0.3, 0.14], [-0.15, 0.33], [0.15, 0.33]].forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.ellipse(sx * r, sy * r, r * 0.055, r * 0.09, sx * 0.8, 0, TWO_PI);
          ctx.fill();
        });
        break;
      }

      case "mango": {
        ctx.rotate(0.25);
        // Leaf
        ctx.fillStyle = "#4cd137";
        ctx.strokeStyle = "#1b6e22";
        ctx.lineWidth = r * 0.07;
        ctx.beginPath();
        ctx.ellipse(-r * 0.25, -r * 0.7, r * 0.3, r * 0.14, -0.5, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
        // Mango teardrop body
        const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.1, 0, r * 0.05, r * 0.95);
        g.addColorStop(0, "#ffe46b");
        g.addColorStop(0.55, "#ff9f1c");
        g.addColorStop(1, "#e84a27");
        ctx.fillStyle = g;
        ctx.strokeStyle = "#8a2c0f";
        ctx.lineWidth = r * 0.08;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.72);
        ctx.bezierCurveTo(r * 0.82, -r * 0.62, r * 0.86, r * 0.58, r * 0.12, r * 0.82);
        ctx.bezierCurveTo(-r * 0.48, r * 0.94, -r * 0.78, r * 0.24, -r * 0.58, -r * 0.3);
        ctx.bezierCurveTo(-r * 0.46, -r * 0.62, -r * 0.22, -r * 0.74, 0, -r * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Gloss
        ctx.fillStyle = "rgba(255,255,255,0.58)";
        ctx.beginPath();
        ctx.ellipse(-r * 0.22, -r * 0.18, r * 0.16, r * 0.3, -0.2, 0, TWO_PI);
        ctx.fill();
        break;
      }

      case "pineapple": {
        // Spiky crown
        ctx.fillStyle = "#48d149";
        ctx.strokeStyle = "#196123";
        ctx.lineWidth = r * 0.06;
        [[-0.45, -0.58], [-0.22, -0.82], [0, -0.96], [0.22, -0.82], [0.45, -0.58]].forEach(([tx, ty], i) => {
          ctx.beginPath();
          ctx.moveTo(0, -r * 0.25);
          ctx.quadraticCurveTo(tx * r * 0.5, ty * r * 0.8, tx * r, ty * r);
          ctx.quadraticCurveTo(tx * r * 0.1 + (i - 2) * r * 0.08, -r * 0.45, 0, -r * 0.25);
          ctx.fill();
          ctx.stroke();
        });
        // Body
        const g = ctx.createRadialGradient(-r * 0.2, 0, r * 0.1, 0, r * 0.2, r * 0.82);
        g.addColorStop(0, "#fff07c");
        g.addColorStop(0.6, "#f7b801");
        g.addColorStop(1, "#c97400");
        ctx.fillStyle = g;
        ctx.strokeStyle = "#7d4500";
        ctx.lineWidth = r * 0.08;
        ctx.beginPath();
        ctx.ellipse(0, r * 0.2, r * 0.58, r * 0.68, 0, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
        // Cross-hatch lines
        ctx.save();
        ctx.clip();
        ctx.strokeStyle = "rgba(130, 68, 0, 0.42)";
        ctx.lineWidth = r * 0.06;
        for (let k = -3; k <= 3; k++) {
          ctx.beginPath();
          ctx.moveTo(-r, r * (0.2 + k * 0.28) - r * 0.5);
          ctx.lineTo(r, r * (0.2 + k * 0.28) + r * 0.5);
          ctx.moveTo(r, r * (0.2 + k * 0.28) - r * 0.5);
          ctx.lineTo(-r, r * (0.2 + k * 0.28) + r * 0.5);
          ctx.stroke();
        }
        ctx.restore();
        break;
      }
    }
    ctx.restore();
  }

  // Reusable tiny offscreen canvas for clean golden fruit glaze (never affects board pixels)
  const goldenCacheCanvas = document.createElement("canvas");
  goldenCacheCanvas.width = 128;
  goldenCacheCanvas.height = 128;
  const goldenCacheCtx = goldenCacheCanvas.getContext("2d");

  function drawFruit(ctx, x, y, cellSize, fruitId, isGolden, time, perfMode) {
    const bob = Math.sin(time * 4.4 + x * 0.05) * cellSize * 0.06;
    const tilt = Math.sin(time * 2.8 + y * 0.04) * 0.08;
    const pulse = 1 + Math.sin(time * 5.2) * 0.05;
    const r = cellSize * 0.46 * (isGolden ? 1.12 : 1) * pulse;

    // Ground contact shadow
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.26)";
    ctx.beginPath();
    ctx.ellipse(x, y + cellSize * 0.34, r * 0.72, r * 0.24, 0, 0, TWO_PI);
    ctx.fill();

    // Soft glowing halo
    if (!perfMode) {
      const glowR = isGolden ? r * 2.0 : r * 1.45;
      const halo = ctx.createRadialGradient(x, y + bob, r * 0.2, x, y + bob, glowR);
      if (isGolden) {
        halo.addColorStop(0, "rgba(255, 244, 150, 0.75)");
        halo.addColorStop(0.5, "rgba(255, 200, 30, 0.35)");
        halo.addColorStop(1, "rgba(255, 200, 30, 0)");
      } else {
        halo.addColorStop(0, "rgba(255, 255, 255, 0.32)");
        halo.addColorStop(1, "rgba(255, 255, 255, 0)");
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y + bob, glowR, 0, TWO_PI);
      ctx.fill();
    }

    ctx.translate(x, y + bob);
    ctx.rotate(tilt);

    if (isGolden) {
      // Rotating star burst rays behind golden fruit
      ctx.save();
      ctx.rotate(time * 1.5);
      ctx.fillStyle = "rgba(255, 232, 92, 0.55)";
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.45);
        ctx.lineTo(-r * 0.14, -r * 1.25);
        ctx.lineTo(r * 0.14, -r * 1.25);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Render fruit with metallic golden glaze on offscreen canvas
      goldenCacheCtx.clearRect(0, 0, 128, 128);
      goldenCacheCtx.save();
      goldenCacheCtx.globalCompositeOperation = "source-over";
      goldenCacheCtx.translate(64, 64);
      drawFruitShape(goldenCacheCtx, fruitId, 44);
      goldenCacheCtx.globalCompositeOperation = "source-atop";
      const goldGrad = goldenCacheCtx.createLinearGradient(-44, -44, 44, 44);
      goldGrad.addColorStop(0, "rgba(255, 248, 150, 0.78)");
      goldGrad.addColorStop(0.5, "rgba(255, 200, 20, 0.62)");
      goldGrad.addColorStop(1, "rgba(218, 128, 0, 0.72)");
      goldenCacheCtx.fillStyle = goldGrad;
      goldenCacheCtx.fillRect(-64, -64, 128, 128);
      goldenCacheCtx.restore();

      const drawSize = (128 / 44) * r;
      ctx.drawImage(goldenCacheCanvas, -drawSize / 2, -drawSize / 2, drawSize, drawSize);

      // Orbiting sparkles
      for (let i = 0; i < 3; i++) {
        const a = time * 3.4 + (i * TWO_PI) / 3;
        const sx = Math.cos(a) * r * 1.1;
        const sy = Math.sin(a) * r * 0.85;
        drawSparkle(ctx, sx, sy, r * 0.24, "#fffbe0");
      }
    } else {
      drawFruitShape(ctx, fruitId, r);
    }

    ctx.restore();
  }

  function drawSparkle(ctx, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0);
    ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
    ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0);
    ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPowerUp(ctx, x, y, cellSize, typeId, time, progressLeft) {
    const meta = SP.POWERUPS[typeId];
    if (!meta) return;
    const bob = Math.sin(time * 5.0) * cellSize * 0.08;
    const r = cellSize * 0.44;
    ctx.save();
    ctx.translate(x, y + bob);

    // Outer pulsing ring
    const ringR = r * (1.28 + Math.sin(time * 6) * 0.12);
    ctx.strokeStyle = meta.glow;
    ctx.lineWidth = Math.max(2, cellSize * 0.07);
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, TWO_PI);
    ctx.stroke();

    // Countdown progress arc
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(2, cellSize * 0.055);
    ctx.beginPath();
    ctx.arc(0, 0, ringR + 2, -Math.PI / 2, -Math.PI / 2 + TWO_PI * Math.max(0, progressLeft));
    ctx.stroke();

    // Glossy orb
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.35, meta.color);
    g.addColorStop(1, "rgba(15, 25, 45, 0.85)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TWO_PI);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Icon text
    ctx.fillStyle = typeId === "double" ? "#3b1c00" : "#ffffff";
    ctx.font = `900 ${Math.round(r * 0.92)}px "Fredoka", "Nunito", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(typeId === "double" ? "2×" : typeId === "slow" ? "⏱" : "🛡", 0, 1);

    ctx.restore();
  }

  /* ===================================================================
     2. ANIMATED REALISTIC-CARTOON SNAKE RENDERER
     Multi-pass continuous ribbon rendering: ZERO segment seams,
     arc-length resampled smooth spline, continuous glossy highlight,
     tapered tail, natural slither, and expressive cartoon head!
     =================================================================== */

  // Helper: smooth a polyline with Chaikin corner softening + quadratic rounding + uniform arc-length resampling
  function smoothAndResample(pts, stepDist) {
    if (pts.length < 2) return pts.slice();

    // First gentle pass: if polyline has 3+ points, create flowing quadratic Bezier curves around every turn
    let dense = [];
    dense.push({ x: pts[0].x, y: pts[0].y });

    if (pts.length === 2) {
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const n = Math.max(2, Math.ceil(dist / Math.max(2, stepDist)));
      for (let k = 1; k <= n; k++) {
        const t = k / n;
        dense.push({
          x: pts[0].x + (pts[1].x - pts[0].x) * t,
          y: pts[0].y + (pts[1].y - pts[0].y) * t
        });
      }
    } else {
      // One subtle Chaikin smoothing pass for ultra-graceful S-curves on quick zigzags
      let work = pts;
      if (pts.length >= 4) {
        const chaikin = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          if (i > 0) chaikin.push({ x: p0.x * 0.75 + p1.x * 0.25, y: p0.y * 0.75 + p1.y * 0.25 });
          if (i < pts.length - 2) chaikin.push({ x: p0.x * 0.25 + p1.x * 0.75, y: p0.y * 0.25 + p1.y * 0.75 });
        }
        chaikin.push(pts[pts.length - 1]);
        work = chaikin;
      }

      const mid0x = (work[0].x + work[1].x) * 0.5;
      const mid0y = (work[0].y + work[1].y) * 0.5;
      const nHead = Math.max(2, Math.ceil(Math.hypot(mid0x - work[0].x, mid0y - work[0].y) / Math.max(2, stepDist)));
      for (let k = 1; k <= nHead; k++) {
        const t = k / nHead;
        dense.push({ x: work[0].x + (mid0x - work[0].x) * t, y: work[0].y + (mid0y - work[0].y) * t });
      }

      for (let i = 1; i < work.length - 1; i++) {
        const p0x = (work[i - 1].x + work[i].x) * 0.5;
        const p0y = (work[i - 1].y + work[i].y) * 0.5;
        const cx = work[i].x;
        const cy = work[i].y;
        const p1x = (work[i].x + work[i + 1].x) * 0.5;
        const p1y = (work[i].y + work[i + 1].y) * 0.5;

        const approxLen = Math.hypot(cx - p0x, cy - p0y) + Math.hypot(p1x - cx, p1y - cy);
        const steps = Math.max(4, Math.ceil(approxLen / Math.max(2, stepDist)));
        for (let k = 1; k <= steps; k++) {
          const t = k / steps;
          const mt = 1 - t;
          dense.push({
            x: mt * mt * p0x + 2 * mt * t * cx + t * t * p1x,
            y: mt * mt * p0y + 2 * mt * t * cy + t * t * p1y
          });
        }
      }

      const last = work[work.length - 1];
      const prevMid = dense[dense.length - 1];
      const nTail = Math.max(2, Math.ceil(Math.hypot(last.x - prevMid.x, last.y - prevMid.y) / Math.max(2, stepDist)));
      for (let k = 1; k <= nTail; k++) {
        const t = k / nTail;
        dense.push({ x: prevMid.x + (last.x - prevMid.x) * t, y: prevMid.y + (last.y - prevMid.y) * t });
      }
    }

    // Uniform arc-length resampling
    const resampled = [dense[0]];
    let carry = 0;
    let prev = dense[0];
    for (let i = 1; i < dense.length; i++) {
      const cur = dense[i];
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.0001) continue;
      const ux = dx / d;
      const uy = dy / d;
      let pos = 0;
      while (carry + (d - pos) >= stepDist) {
        const need = stepDist - carry;
        pos += need;
        resampled.push({ x: prev.x + ux * pos, y: prev.y + uy * pos });
        carry = 0;
      }
      carry += d - pos;
      prev = cur;
    }
    const tailEnd = dense[dense.length - 1];
    const lastRes = resampled[resampled.length - 1];
    if (Math.hypot(tailEnd.x - lastRes.x, tailEnd.y - lastRes.y) > 0.5) {
      resampled.push(tailEnd);
    }
    return resampled;
  }

  function hexToRgb(hex) {
    const clean = (hex || "#58da4e").replace("#", "");
    const n = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function lerpColor(hexA, hexB, t) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const r = Math.round(a.r + (b.r - a.r) * t);
    const g = Math.round(a.g + (b.g - a.g) * t);
    const bl = Math.round(a.b + (b.b - a.b) * t);
    return `rgb(${r},${g},${bl})`;
  }

  function shadeHex(hex, factor) {
    const c = hexToRgb(hex);
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return `rgb(${clamp(c.r * factor)},${clamp(c.g * factor)},${clamp(c.b * factor)})`;
  }

  // Helper: trace a single mathematically smooth closed envelope polygon for the entire snake body
  function traceRibbonPath(ctx, segs, radiusScale = 1, radiusAdd = 0, shiftX = 0, shiftY = 0) {
    if (segs.length < 2) return false;
    const left = [];
    const right = [];
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      const r = Math.max(1.2, s.r * radiusScale + radiusAdd);
      const nx = -Math.sin(s.ang);
      const ny = Math.cos(s.ang);
      left.push({ x: s.dx + shiftX + nx * r, y: s.dy + shiftY + ny * r });
      right.push({ x: s.dx + shiftX - nx * r, y: s.dy + shiftY - ny * r });
    }

    ctx.beginPath();
    // Rounded neck cap behind head
    const h = segs[0];
    const hr = Math.max(1.2, h.r * radiusScale + radiusAdd);
    ctx.arc(h.dx + shiftX, h.dy + shiftY, hr, h.ang - Math.PI * 0.5, h.ang + Math.PI * 0.5, false);

    // Smooth left envelope going toward tail
    for (let i = 1; i < left.length; i++) {
      const p0 = left[i - 1];
      const p1 = left[i];
      ctx.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
    }
    const lt = left[left.length - 1];
    ctx.lineTo(lt.x, lt.y);

    // Sleek pointed-rounded tail tip cap
    const tEnd = segs[segs.length - 1];
    const tr = Math.max(1.2, tEnd.r * radiusScale + radiusAdd);
    ctx.arc(tEnd.dx + shiftX, tEnd.dy + shiftY, tr, tEnd.ang + Math.PI * 0.5, tEnd.ang + Math.PI * 1.5, false);

    // Smooth right envelope returning to neck
    for (let i = right.length - 2; i >= 0; i--) {
      const p0 = right[i + 1];
      const p1 = right[i];
      ctx.quadraticCurveTo(p0.x, p0.y, (p0.x + p1.x) * 0.5, (p0.y + p1.y) * 0.5);
    }
    ctx.closePath();
    return true;
  }

  function drawSnake(ctx, opts) {
    const {
      runs,
      headPos,
      headAngle,
      cellSize,
      skin,
      time,
      lookTarget,
      eatTimer,
      bulges,
      dead,
      deadTimer,
      activePowerUps,
      perfMode,
      wrapWidth = 0,
      wrapHeight = 0
    } = opts;

    if (!runs || !runs.length) return;
    const baseRadius = cellSize * 0.38;
    const outlineThick = Math.max(2.4, cellSize * 0.082);
    const stepDist = Math.max(2.5, cellSize * (perfMode ? 0.22 : 0.14));

    const processedRuns = [];
    let totalArcLen = 0;
    for (let rIdx = 0; rIdx < runs.length; rIdx++) {
      const raw = runs[rIdx];
      if (!raw || raw.length < 2) continue;
      const smoothPts = smoothAndResample(raw, stepDist);
      const segs = [];
      let localArc = totalArcLen;
      for (let i = 0; i < smoothPts.length; i++) {
        if (i > 0) {
          localArc += Math.hypot(smoothPts[i].x - smoothPts[i - 1].x, smoothPts[i].y - smoothPts[i - 1].y);
        }
        const pPrev = smoothPts[Math.max(0, i - 1)];
        const pNext = smoothPts[Math.min(smoothPts.length - 1, i + 1)];
        // Smooth tangent pointing toward head
        const ang = Math.atan2(pPrev.y - pNext.y, pPrev.x - pNext.x);
        segs.push({ x: smoothPts[i].x, y: smoothPts[i].y, arc: localArc, ang });
      }
      totalArcLen = localArc;
      processedRuns.push(segs);
    }

    if (!processedRuns.length) return;
    const safeTotal = Math.max(1, totalArcLen);

    // Precompute exact smooth radius (graceful organic taper + gentle neck contour + gulp bulge)
    processedRuns.forEach((segs) => {
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        const frac = s.arc / safeTotal;

        let taper = 1;
        if (frac > 0.56) {
          const u = (frac - 0.56) / 0.44;
          taper = 1 - Math.pow(u, 1.48) * 0.72;
        }
        // Subtle organic neck narrowing right behind the sculpted head
        if (frac < 0.09) {
          const u = frac / 0.09;
          taper *= 0.88 + Math.sin(u * Math.PI * 0.5) * 0.12;
        }

        // Smooth gulp bulge traveling down the torso after eating
        let bulgeBoost = 1;
        if (bulges && bulges.length) {
          for (const b of bulges) {
            const d = Math.abs(frac - b);
            if (d < 0.15) {
              bulgeBoost = Math.max(bulgeBoost, 1 + Math.cos((d / 0.15) * Math.PI * 0.5) * 0.32);
            }
          }
        }

        s.frac = frac;
        s.r = Math.max(cellSize * 0.09, baseRadius * taper * bulgeBoost);
      }
    });

    // Organic lateral slither undulation (smoothly phased along physical arc-length!)
    if (!perfMode && !dead) {
      const maxAmp = cellSize * 0.06;
      processedRuns.forEach((segs) => {
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i];
          const headFade = Math.min(1, s.arc / (cellSize * 1.55));
          const tailBoost = 0.85 + Math.pow(s.frac, 1.1) * 0.65;
          const amp = maxAmp * headFade * tailBoost;
          const wave = Math.sin(time * 7.6 - (s.arc / cellSize) * 1.55) * amp;
          const nx = -Math.sin(s.ang);
          const ny = Math.cos(s.ang);
          s.dx = s.x + nx * wave;
          s.dy = s.y + ny * wave;
        }
      });
    } else {
      processedRuns.forEach((segs) => segs.forEach((s) => { s.dx = s.x; s.dy = s.y; }));
    }

    // Recompute refined tangents AFTER slither wave so head, sheen & scales stay razor-aligned
    processedRuns.forEach((segs) => {
      for (let i = 0; i < segs.length; i++) {
        const pPrev = segs[Math.max(0, i - 1)];
        const pNext = segs[Math.min(segs.length - 1, i + 1)];
        if (Math.hypot(pPrev.dx - pNext.dx, pPrev.dy - pNext.dy) > 0.001) {
          segs[i].ang = Math.atan2(pPrev.dy - pNext.dy, pPrev.dx - pNext.dx);
        }
      }
    });

    // Compute exact toroidal wrap offsets for seamless Endless portal crossing
    const offsets = [];
    if (wrapWidth > 0 && wrapHeight > 0) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      processedRuns.forEach((segs) => {
        segs.forEach((s) => {
          if (s.dx < minX) minX = s.dx;
          if (s.dx > maxX) maxX = s.dx;
          if (s.dy < minY) minY = s.dy;
          if (s.dy > maxY) maxY = s.dy;
        });
      });
      const pad = cellSize * 1.5;
      const sxMin = Math.floor(-(maxX + pad) / wrapWidth);
      const sxMax = Math.ceil((wrapWidth - (minX - pad)) / wrapWidth);
      const syMin = Math.floor(-(maxY + pad) / wrapHeight);
      const syMax = Math.ceil((wrapHeight - (minY - pad)) / wrapHeight);
      for (let sy = syMin; sy <= syMax; sy++) {
        for (let sx = sxMin; sx <= sxMax; sx++) {
          const ox = sx * wrapWidth;
          const oy = sy * wrapHeight;
          if (maxX + ox + pad >= 0 && minX + ox - pad <= wrapWidth &&
              maxY + oy + pad >= 0 && minY + oy - pad <= wrapHeight) {
            offsets.push({ ox, oy });
          }
        }
      }
    }
    if (!offsets.length) offsets.push({ ox: 0, oy: 0 });

    const darkFlank = shadeHex(skin.bodyB, 0.78);
    const brightTop = lerpColor(skin.bodyA, "#ffffff", 0.16);

    const drawSingleCopy = () => {
      for (let rIdx = processedRuns.length - 1; rIdx >= 0; rIdx--) {
        const segs = processedRuns[rIdx];
        if (segs.length < 2) continue;

        // 1. Soft blurred-feel ground contact shadow
        ctx.save();
        if (traceRibbonPath(ctx, segs, 1.0, outlineThick * 0.65, 0, cellSize * 0.13)) {
          ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
          ctx.fill();
        }
        if (traceRibbonPath(ctx, segs, 0.85, outlineThick * 0.15, 0, cellSize * 0.15)) {
          ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
          ctx.fill();
        }
        ctx.restore();

        // 2. Optional ambient aura (Cyber Neon or active Shield)
        if (!perfMode && (skin.glow || (activePowerUps && activePowerUps.shield > 0))) {
          ctx.save();
          const gColor = (activePowerUps && activePowerUps.shield > 0) ? "#7eff8c" : skin.glow;
          if (traceRibbonPath(ctx, segs, 1.0, outlineThick + 6)) {
            ctx.fillStyle = gColor;
            ctx.globalAlpha = 0.22;
            ctx.fill();
          }
          ctx.restore();
        }

        // 3. Outer dark silhouette border (single smooth closed ribbon — ZERO scallops or seams!)
        ctx.save();
        if (traceRibbonPath(ctx, segs, 1.0, outlineThick)) {
          ctx.fillStyle = skin.outline;
          ctx.fill();
        }
        ctx.restore();

        // 4. Inside clipped exact smooth body silhouette: 3D lighting + scales + belly + specular sheen!
        ctx.save();
        if (traceRibbonPath(ctx, segs, 1.0, 0)) {
          ctx.clip();

          // Base smooth longitudinal gradient (head -> tail)
          let gx0 = Infinity, gy0 = Infinity, gx1 = -Infinity, gy1 = -Infinity;
          for (let i = 0; i < segs.length; i++) {
            const s = segs[i];
            if (s.dx < gx0) gx0 = s.dx;
            if (s.dx > gx1) gx1 = s.dx;
            if (s.dy < gy0) gy0 = s.dy;
            if (s.dy > gy1) gy1 = s.dy;
          }
          const gPad = baseRadius * 2 + outlineThick + 8;
          const hPt = segs[0];
          const tPt = segs[segs.length - 1];
          const bodyGrad = ctx.createLinearGradient(hPt.dx, hPt.dy, tPt.dx, tPt.dy);
          bodyGrad.addColorStop(0, skin.bodyA);
          bodyGrad.addColorStop(0.55, lerpColor(skin.bodyA, skin.bodyB, 0.45));
          bodyGrad.addColorStop(1, darkFlank);
          ctx.fillStyle = bodyGrad;
          ctx.fillRect(gx0 - gPad, gy0 - gPad, (gx1 - gx0) + gPad * 2, (gy1 - gy0) + gPad * 2);

          // 3D Flank shading along bottom/shadow side of tube
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.strokeStyle = darkFlank;
          ctx.globalAlpha = 0.36;
          ctx.beginPath();
          for (let i = 0; i < segs.length; i++) {
            const s = segs[i];
            const nx = -Math.sin(s.ang);
            const ny = Math.cos(s.ang);
            const px = s.dx - nx * s.r * 0.56;
            const py = s.dy - ny * s.r * 0.56;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.lineWidth = baseRadius * 0.72;
          ctx.stroke();

          // Warm cream belly strip nestled on lower flank
          ctx.strokeStyle = skin.belly;
          ctx.globalAlpha = 0.32;
          ctx.beginPath();
          for (let i = 0; i < segs.length; i++) {
            const s = segs[i];
            const nx = -Math.sin(s.ang);
            const ny = Math.cos(s.ang);
            const px = s.dx - nx * s.r * 0.44;
            const py = s.dy - ny * s.r * 0.44;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.lineWidth = baseRadius * 0.38;
          ctx.stroke();

          // Subtle realistic iridescent scale diamonds mesh clipped inside the skin!
          if (!perfMode) {
            ctx.globalAlpha = 0.16;
            ctx.strokeStyle = skin.outline;
            ctx.lineWidth = Math.max(1, cellSize * 0.032);
            const scaleStep = cellSize * 0.36;
            let nextScale = cellSize * 0.35;
            for (let i = 0; i < segs.length; i++) {
              const s = segs[i];
              if (s.arc < nextScale || s.frac > 0.92) continue;
              nextScale = s.arc + scaleStep;
              ctx.save();
              ctx.translate(s.dx, s.dy);
              ctx.rotate(s.ang);
              const sr = s.r * 0.72;
              ctx.beginPath();
              ctx.moveTo(0, -sr);
              ctx.quadraticCurveTo(sr * 0.42, 0, 0, sr);
              ctx.moveTo(-sr * 0.38, -sr * 0.55);
              ctx.quadraticCurveTo(sr * 0.16, -sr * 0.1, -sr * 0.38, sr * 0.55);
              ctx.stroke();
              ctx.restore();
            }
          }

          // Arc-length-anchored organic markings (diamonds, chevrons, rings, or neon pulses)
          const markSpacing = cellSize * 0.88;
          let nextMark = cellSize * 0.75;
          for (let i = 0; i < segs.length; i++) {
            const s = segs[i];
            if (s.arc < nextMark || s.frac > 0.9) continue;
            nextMark = s.arc + markSpacing;

            ctx.save();
            ctx.translate(s.dx, s.dy);
            ctx.rotate(s.ang);
            const w = s.r * 2;
            ctx.fillStyle = skin.pattern;
            ctx.strokeStyle = skin.pattern;

            if (skin.patternType === "diamond") {
              ctx.globalAlpha = 0.58;
              ctx.beginPath();
              ctx.moveTo(w * 0.24, 0);
              ctx.quadraticCurveTo(w * 0.08, -w * 0.22, -w * 0.24, 0);
              ctx.quadraticCurveTo(w * 0.08, w * 0.22, w * 0.24, 0);
              ctx.closePath();
              ctx.fill();
            } else if (skin.patternType === "chevron") {
              ctx.lineWidth = Math.max(2, w * 0.1);
              ctx.lineCap = "round";
              ctx.lineJoin = "round";
              ctx.globalAlpha = 0.62;
              ctx.beginPath();
              ctx.moveTo(-w * 0.16, -w * 0.3);
              ctx.quadraticCurveTo(w * 0.1, 0, -w * 0.16, w * 0.3);
              ctx.stroke();
            } else if (skin.patternType === "stripe") {
              ctx.globalAlpha = 0.52;
              ctx.beginPath();
              ctx.ellipse(0, 0, w * 0.11, w * 0.42, 0, 0, TWO_PI);
              ctx.fill();
            } else if (skin.patternType === "neon") {
              ctx.globalAlpha = 0.72 + 0.28 * Math.sin(time * 6 - s.arc * 0.06);
              const neonIdx = Math.round(s.arc / markSpacing);
              ctx.fillStyle = neonIdx % 2 === 0 ? "#00f5d4" : "#ff2e97";
              ctx.beginPath();
              ctx.ellipse(0, 0, w * 0.1, w * 0.4, 0, 0, TWO_PI);
              ctx.fill();
            }
            ctx.restore();
          }

          // Top sunlit ridge warm tint
          ctx.globalAlpha = 0.34;
          ctx.strokeStyle = brightTop;
          ctx.beginPath();
          for (let i = 0; i < segs.length; i++) {
            const s = segs[i];
            const nx = -Math.sin(s.ang);
            const ny = Math.cos(s.ang);
            const px = s.dx + nx * s.r * 0.36;
            const py = s.dy + ny * s.r * 0.36;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.lineWidth = baseRadius * 0.46;
          ctx.stroke();

          // Razor-crisp glossy specular shine along top curve
          ctx.globalAlpha = 0.3;
          ctx.strokeStyle = "#ffffff";
          ctx.beginPath();
          for (let i = 0; i < segs.length; i++) {
            const s = segs[i];
            const nx = -Math.sin(s.ang);
            const ny = Math.cos(s.ang);
            const px = s.dx + nx * s.r * 0.44;
            const py = s.dy + ny * s.r * 0.44;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.lineWidth = Math.max(1.8, baseRadius * 0.16);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Sculpted Expressive Head seated seamlessly on top of the neck
      const smoothHead = processedRuns[0]?.[0] || headPos;
      if (smoothHead) {
        drawSnakeHead(ctx, {
          x: smoothHead.dx ?? smoothHead.x,
          y: smoothHead.dy ?? smoothHead.y,
          angle: headAngle,
          cellSize,
          skin,
          time,
          lookTarget,
          eatTimer,
          dead,
          deadTimer,
          activePowerUps
        });
      }
    };

    offsets.forEach(({ ox, oy }) => {
      ctx.save();
      if (ox !== 0 || oy !== 0) ctx.translate(ox, oy);
      drawSingleCopy();
      ctx.restore();
    });
  }

  function drawSnakeHead(ctx, { x, y, angle, cellSize, skin, time, lookTarget, eatTimer, dead, deadTimer, activePowerUps }) {
    const hr = cellSize * 0.5;
    const isEating = eatTimer > 0;
    const breath = 1 + Math.sin(time * 4.2) * 0.025;
    const nearFruit = lookTarget ? Math.hypot(lookTarget.x - x, lookTarget.y - y) < cellSize * 3.8 : false;

    const irisColors = {
      emerald: "#c8f048",
      coral: "#ffb74d",
      ocean: "#4dd0e1",
      amethyst: "#d0a2ff",
      golden: "#ff9800",
      cyber: "#00f5d4"
    };
    const iris = irisColors[skin.id] || "#d4e85c";

    ctx.save();
    ctx.translate(x, y);

    if (dead) {
      const shake = Math.sin(deadTimer * 28) * Math.max(0, 1 - deadTimer * 1.6) * cellSize * 0.08;
      ctx.translate(shake, 0);
    }

    ctx.rotate(angle);
    ctx.scale(breath, 2 - breath); // gentle alive breathing squash-and-stretch

    // Ground contact shadow beneath head
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.beginPath();
    ctx.ellipse(hr * 0.08, hr * 0.16, hr * 1.08, hr * 0.88, 0, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    // Animated organic forked tongue
    if (!dead) {
      const cycle = nearFruit ? (time * 2.5) % 1 : (time * 0.58) % 1;
      const flickWindow = nearFruit ? 0.52 : 0.24;
      if (cycle < flickWindow) {
        const phase = Math.sin((cycle / flickWindow) * Math.PI);
        const len = hr * (0.42 + phase * 1.02);
        const wag = Math.sin(time * 36) * hr * 0.1 * phase;
        ctx.save();
        ctx.strokeStyle = skin.tongue;
        ctx.lineWidth = Math.max(2, hr * 0.13);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(hr * 0.82, 0);
        ctx.quadraticCurveTo(hr * 0.82 + len * 0.45, wag, hr * 0.82 + len, wag * 0.72);
        ctx.moveTo(hr * 0.82 + len * 0.76, wag * 0.68);
        ctx.lineTo(hr * 0.82 + len * 1.18, wag * 0.72 - hr * 0.22);
        ctx.moveTo(hr * 0.82 + len * 0.76, wag * 0.68);
        ctx.lineTo(hr * 0.82 + len * 1.18, wag * 0.72 + hr * 0.22);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Happy open eating mouth
    if (isEating) {
      ctx.fillStyle = "#b01e3e";
      ctx.strokeStyle = skin.outline;
      ctx.lineWidth = Math.max(2, hr * 0.1);
      ctx.beginPath();
      ctx.ellipse(hr * 0.86, 0, hr * 0.42, hr * 0.46, 0, 0, TWO_PI);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff758f";
      ctx.beginPath();
      ctx.ellipse(hr * 0.82, hr * 0.08, hr * 0.22, hr * 0.16, 0, 0, TWO_PI);
      ctx.fill();
    }

    // Sculpted pear-shaped serpent head (tapers gracefully to rounded snout & blends into neck!)
    const hg = ctx.createRadialGradient(hr * 0.05, -hr * 0.32, hr * 0.08, hr * 0.08, 0, hr * 1.25);
    hg.addColorStop(0, lerpColor(skin.headTop, "#ffffff", 0.22));
    hg.addColorStop(0.55, skin.headTop);
    hg.addColorStop(1, skin.headBot);
    ctx.fillStyle = hg;
    ctx.strokeStyle = skin.outline;
    ctx.lineWidth = Math.max(2.4, cellSize * 0.082);

    ctx.beginPath();
    ctx.moveTo(-hr * 0.76, -hr * 0.62);
    ctx.bezierCurveTo(-hr * 0.25, -hr * 1.08, hr * 0.58, -hr * 0.92, hr * 1.06, -hr * 0.34);
    ctx.quadraticCurveTo(hr * 1.26, 0, hr * 1.06, hr * 0.34);
    ctx.bezierCurveTo(hr * 0.58, hr * 0.92, -hr * 0.25, hr * 1.08, -hr * 0.76, hr * 0.62);
    ctx.quadraticCurveTo(-hr * 1.0, 0, -hr * 0.76, -hr * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle delicate crown scale shading on forehead
    ctx.save();
    ctx.fillStyle = skin.pattern;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.ellipse(-hr * 0.15, 0, hr * 0.34, hr * 0.24, 0, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    // Glossy sunlit snout & forehead shine
    ctx.fillStyle = "rgba(255, 255, 255, 0.36)";
    ctx.beginPath();
    ctx.ellipse(hr * 0.22, -hr * 0.34, hr * 0.52, hr * 0.18, 0.12, 0, TWO_PI);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.beginPath();
    ctx.ellipse(hr * 0.78, -hr * 0.16, hr * 0.2, hr * 0.11, 0.2, 0, TWO_PI);
    ctx.fill();

    // Cute soft blush cheeks
    ctx.fillStyle = skin.cheek;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(hr * 0.16, -hr * 0.58, hr * 0.2, hr * 0.12, 0.15, 0, TWO_PI);
    ctx.ellipse(hr * 0.16, hr * 0.58, hr * 0.2, hr * 0.12, -0.15, 0, TWO_PI);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Sculpted subtle nostrils near tip of snout
    ctx.fillStyle = skin.outline;
    ctx.beginPath();
    ctx.ellipse(hr * 0.88, -hr * 0.16, Math.max(1.5, hr * 0.085), Math.max(1.1, hr * 0.055), 0.3, 0, TWO_PI);
    ctx.ellipse(hr * 0.88, hr * 0.16, Math.max(1.5, hr * 0.085), Math.max(1.1, hr * 0.055), -0.3, 0, TWO_PI);
    ctx.fill();

    // Expressive glossy layered eyes with colored iris & smooth blinking!
    const blinkCycle = time % 4.3;
    const isBlinking = !dead && !isEating && blinkCycle > 4.14;
    let lookX = 0.32;
    let lookY = 0;
    if (lookTarget && !dead) {
      const worldAngle = Math.atan2(lookTarget.y - y, lookTarget.x - x);
      const rel = worldAngle - angle;
      lookX = Math.cos(rel) * 0.36;
      lookY = Math.sin(rel) * 0.3;
    }

    [-1, 1].forEach((side) => {
      const ex = hr * 0.14;
      const ey = side * hr * 0.47;
      const er = hr * (isEating ? 0.38 : 0.33);

      // Gentle brow ridge shadow behind eye for depth
      ctx.fillStyle = skin.outline;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(ex - hr * 0.03, ey + side * hr * 0.03, er * 1.18, 0, TWO_PI);
      ctx.fill();
      ctx.globalAlpha = 1;

      if (dead) {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = skin.outline;
        ctx.lineWidth = Math.max(1.8, hr * 0.085);
        ctx.beginPath();
        ctx.arc(ex, ey, er * 1.04, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "#1a1a2e";
        ctx.lineWidth = Math.max(2.2, hr * 0.11);
        ctx.lineCap = "round";
        const xs = er * 0.48;
        ctx.beginPath();
        ctx.moveTo(ex - xs, ey - xs);
        ctx.lineTo(ex + xs, ey + xs);
        ctx.moveTo(ex + xs, ey - xs);
        ctx.lineTo(ex - xs, ey + xs);
        ctx.stroke();
      } else if (isBlinking) {
        ctx.strokeStyle = skin.outline;
        ctx.lineWidth = Math.max(2.2, hr * 0.11);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(ex, ey + side * hr * 0.03, er * 0.68, side < 0 ? Math.PI * 1.15 : Math.PI * 0.15, side < 0 ? Math.PI * 1.85 : Math.PI * 0.85);
        ctx.stroke();
      } else {
        // Glossy white sclera
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = skin.outline;
        ctx.lineWidth = Math.max(1.8, hr * 0.085);
        ctx.beginPath();
        ctx.ellipse(ex, ey, er * 1.06, er * 0.94, side * -0.1, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();

        // Colored iris ring
        const ir = er * 0.64;
        const px = ex + lookX * er * 0.56;
        const py = ey + lookY * er * 0.56;
        ctx.fillStyle = iris;
        ctx.beginPath();
        ctx.arc(px, py, ir, 0, TWO_PI);
        ctx.fill();

        // Deep dark glossy pupil
        const pr = er * 0.45;
        ctx.fillStyle = "#0e1d14";
        ctx.beginPath();
        ctx.arc(px + lookX * er * 0.12, py + lookY * er * 0.12, pr, 0, TWO_PI);
        ctx.fill();

        // Dual sparkly catchlights
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px - pr * 0.3, py - pr * 0.34, pr * 0.4, 0, TWO_PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px + pr * 0.36, py + pr * 0.32, pr * 0.18, 0, TWO_PI);
        ctx.fill();
      }
    });

    // Active Shield bubble
    if (activePowerUps && activePowerUps.shield > 0) {
      ctx.strokeStyle = "rgba(130, 255, 160, 0.9)";
      ctx.fillStyle = "rgba(130, 255, 160, 0.16)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, hr * 1.42 + Math.sin(time * 8) * 2, 0, TWO_PI);
      ctx.fill();
      ctx.stroke();
    }

    if (activePowerUps && activePowerUps.double > 0) {
      drawSparkle(ctx, -hr * 0.25, -hr * 1.25 + Math.sin(time * 7) * 2, hr * 0.32, "#ffe066");
    }

    ctx.restore();

    // Orbiting dizzy stars when losing
    if (dead) {
      ctx.save();
      ctx.translate(x, y - hr * 0.95);
      for (let i = 0; i < 3; i++) {
        const a = time * 4.5 + (i * TWO_PI) / 3;
        const sx = Math.cos(a) * hr * 1.15;
        const sy = Math.sin(a) * hr * 0.35;
        drawSparkle(ctx, sx, sy, hr * 0.3, i % 2 === 0 ? "#ffe066" : "#fff");
      }
      ctx.restore();
    }
  }

  /* ===================================================================
     3. LIVE FULL-VIEWPORT ANIMATED ENVIRONMENT BACKGROUND
     =================================================================== */
  function createAmbientParticles(envId, count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random(),
        y: Math.random(),
        size: 0.45 + Math.random() * 1.1,
        speed: 0.015 + Math.random() * 0.045,
        phase: Math.random() * TWO_PI,
        hue: Math.random(),
        kind: i % 5 === 0 ? "butterfly" : "mote"
      });
    }
    return arr;
  }

  function drawFullBackground(ctx, w, h, envId, time, particles, perfMode) {
    ctx.clearRect(0, 0, w, h);

    if (envId === "jungle") {
      // Rich sunlit tropical sky-to-forest gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#1d6e3a");
      bg.addColorStop(0.5, "#15512a");
      bg.addColorStop(1, "#0b2e17");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft warm sunbeams
      if (!perfMode) {
        ctx.save();
        for (let i = 0; i < 3; i++) {
          const sx = w * (0.18 + i * 0.3) + Math.sin(time * 0.25 + i) * 30;
          const beam = ctx.createLinearGradient(sx, 0, sx + 120, h);
          beam.addColorStop(0, "rgba(255, 250, 185, 0.14)");
          beam.addColorStop(1, "rgba(255, 250, 185, 0)");
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(sx - 60, 0);
          ctx.lineTo(sx + 80, 0);
          ctx.lineTo(sx + 260, h);
          ctx.lineTo(sx + 40, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Layered rolling jungle foliage silhouettes along bottom
      drawHillLayer(ctx, w, h, h * 0.82, 34, 0.004, "#1e6e36", time * 0.2);
      drawHillLayer(ctx, w, h, h * 0.9, 26, 0.006, "#164f27", -time * 0.15);

      // Swaying corner palm fronds
      drawPalmCorner(ctx, -10, -10, Math.min(w, h) * 0.32, 0.4, time, "#2a9644", "#48cc59");
      drawPalmCorner(ctx, w + 10, -10, Math.min(w, h) * 0.32, Math.PI - 0.4, time + 1.2, "#24873d", "#3fc251");
      drawPalmCorner(ctx, -10, h + 10, Math.min(w, h) * 0.28, -0.5, time + 2.1, "#1e7534", "#32ad45");
      drawPalmCorner(ctx, w + 10, h + 10, Math.min(w, h) * 0.28, Math.PI + 0.5, time + 3.0, "#1e7534", "#32ad45");

      // Decorative flowers along bottom edges
      const flowers = [
        [0.08, 0.93, "#ff7eb6"], [0.16, 0.96, "#ffe066"], [0.28, 0.95, "#ff6b6b"],
        [0.74, 0.95, "#ffe066"], [0.85, 0.92, "#ff7eb6"], [0.93, 0.96, "#a8e6cf"]
      ];
      flowers.forEach(([fx, fy, col], i) => {
        drawFlower(ctx, fx * w, fy * h + Math.sin(time * 2 + i) * 3, 13, col);
      });

      // Butterflies & floating golden pollen
      particles.forEach((p) => {
        const px = ((p.x + time * p.speed * 0.28) % 1.1 - 0.05) * w;
        const py = ((p.y - time * p.speed * 0.08) % 1 + 1) % 1 * h + Math.sin(time * 2 + p.phase) * 18;
        if (p.kind === "butterfly" && !perfMode) {
          drawButterfly(ctx, px, py, 9 * p.size, time * 11 + p.phase, p.hue > 0.5 ? "#ffe066" : "#ff8fab");
        } else {
          ctx.fillStyle = "rgba(255, 250, 190, 0.42)";
          ctx.beginPath();
          ctx.arc(px, py, 2.6 * p.size, 0, TWO_PI);
          ctx.fill();
        }
      });
    } else if (envId === "desert") {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#4a1f10");
      bg.addColorStop(0.32, "#c65d28");
      bg.addColorStop(0.68, "#f0a23e");
      bg.addColorStop(1, "#a8521b");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Warm glowing desert sun
      const sunX = w * 0.78;
      const sunY = h * 0.22;
      const sunG = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, Math.min(w, h) * 0.3);
      sunG.addColorStop(0, "#fff8d6");
      sunG.addColorStop(0.3, "rgba(255, 224, 120, 0.65)");
      sunG.addColorStop(1, "rgba(255, 180, 60, 0)");
      ctx.fillStyle = sunG;
      ctx.beginPath();
      ctx.arc(sunX, sunY, Math.min(w, h) * 0.3, 0, TWO_PI);
      ctx.fill();

      // Layered sand dunes
      drawHillLayer(ctx, w, h, h * 0.68, 42, 0.0028, "#d97d2e", 0.3);
      drawHillLayer(ctx, w, h, h * 0.8, 34, 0.0038, "#bf6320", 1.2);
      drawHillLayer(ctx, w, h, h * 0.9, 24, 0.005, "#8f3f13", 2.0);

      // Cute saguaro cacti
      drawCactus(ctx, w * 0.09, h * 0.86, Math.min(w, h) * 0.14);
      drawCactus(ctx, w * 0.91, h * 0.88, Math.min(w, h) * 0.12);

      // Drifting golden sand motes
      particles.forEach((p) => {
        const px = ((p.x + time * p.speed * 0.6) % 1) * w;
        const py = p.y * h + Math.sin(time * 1.6 + p.phase) * 14;
        ctx.fillStyle = "rgba(255, 236, 179, 0.38)";
        ctx.beginPath();
        ctx.arc(px, py, 2.4 * p.size, 0, TWO_PI);
        ctx.fill();
      });
    } else if (envId === "neon") {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#090418");
      bg.addColorStop(0.55, "#1f0c47");
      bg.addColorStop(1, "#3d0f61");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Synthwave retro sun
      const sunX = w * 0.5;
      const sunY = h * 0.42;
      const sr = Math.min(w, h) * 0.22;
      const sg = ctx.createLinearGradient(sunX, sunY - sr, sunX, sunY + sr);
      sg.addColorStop(0, "#ffea70");
      sg.addColorStop(0.5, "#ff4d94");
      sg.addColorStop(1, "#7b2cbf");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sr, 0, TWO_PI);
      ctx.fill();

      // City skyline silhouette
      ctx.fillStyle = "#0e0626";
      const buildingW = Math.max(28, w / 22);
      for (let bx = 0; bx < w + buildingW; bx += buildingW) {
        const bh = h * (0.16 + ((Math.sin(bx * 0.13) + 1) * 0.11));
        ctx.fillRect(bx, h * 0.72 - bh, buildingW - 4, bh + h * 0.35);
      }

      // Perspective scrolling neon grid floor
      const horizonY = h * 0.72;
      ctx.save();
      ctx.strokeStyle = "rgba(0, 245, 212, 0.28)";
      ctx.lineWidth = 1.4;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * 32, horizonY);
        ctx.lineTo(w * 0.5 + i * 190, h);
        ctx.stroke();
      }
      const gridSpeed = (time * 0.55) % 1;
      for (let r = 0; r < 9; r++) {
        const t = ((r + gridSpeed) / 9);
        const y = horizonY + Math.pow(t, 1.8) * (h - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      // Glowing cyber particles
      particles.forEach((p) => {
        const px = p.x * w;
        const py = ((p.y - time * p.speed * 0.25) % 1 + 1) % 1 * h;
        ctx.fillStyle = p.hue > 0.5 ? "rgba(0, 245, 212, 0.65)" : "rgba(255, 46, 151, 0.6)";
        ctx.beginPath();
        ctx.arc(px, py, 2.5 * p.size, 0, TWO_PI);
        ctx.fill();
      });
    } else if (envId === "snow") {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#0b223d");
      bg.addColorStop(0.52, "#1c4b75");
      bg.addColorStop(1, "#3b7ea6");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Gentle northern lights aurora ribbon
      if (!perfMode) {
        ctx.save();
        const ag = ctx.createLinearGradient(0, h * 0.08, w, h * 0.34);
        ag.addColorStop(0, "rgba(100, 255, 218, 0)");
        ag.addColorStop(0.35, "rgba(100, 255, 218, 0.2)");
        ag.addColorStop(0.68, "rgba(130, 200, 255, 0.22)");
        ag.addColorStop(1, "rgba(180, 140, 255, 0)");
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.2);
        for (let x = 0; x <= w; x += 36) {
          ctx.lineTo(x, h * 0.16 + Math.sin(x * 0.006 + time * 0.6) * 28);
        }
        for (let x = w; x >= 0; x -= 36) {
          ctx.lineTo(x, h * 0.34 + Math.sin(x * 0.005 + time * 0.45 + 1) * 26);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Snowy hills & pine trees
      drawHillLayer(ctx, w, h, h * 0.78, 36, 0.0032, "#7ab8d9", 0.5);
      drawHillLayer(ctx, w, h, h * 0.88, 22, 0.0045, "#d8f0fc", 1.8);
      drawPine(ctx, w * 0.07, h * 0.89, 52);
      drawPine(ctx, w * 0.14, h * 0.92, 38);
      drawPine(ctx, w * 0.87, h * 0.91, 46);
      drawPine(ctx, w * 0.94, h * 0.88, 56);

      // Falling snowflakes
      particles.forEach((p) => {
        const px = ((p.x + Math.sin(time * 0.8 + p.phase) * 0.03) % 1 + 1) % 1 * w;
        const py = ((p.y + time * p.speed * 0.55) % 1) * h;
        ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
        ctx.beginPath();
        ctx.arc(px, py, 2.2 + p.size * 2.2, 0, TWO_PI);
        ctx.fill();
      });
    }
  }

  function drawHillLayer(ctx, w, h, baseY, amp, freq, color, phase) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 24; x += 24) {
      const y = baseY + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.6) * amp * 0.4;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  function drawPalmCorner(ctx, x, y, len, baseAngle, time, dark, light) {
    ctx.save();
    ctx.translate(x, y);
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      const sway = Math.sin(time * 1.4 + i) * 0.06;
      ctx.rotate(baseAngle + i * 0.42 + sway);
      ctx.fillStyle = i === 0 ? light : dark;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.5, -len * 0.24, len, 0);
      ctx.quadraticCurveTo(len * 0.5, len * 0.24, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawFlower(ctx, x, y, r, col) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = col;
    for (let i = 0; i < 5; i++) {
      ctx.rotate(TWO_PI / 5);
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.65, r * 0.38, r * 0.52, 0, 0, TWO_PI);
      ctx.fill();
    }
    ctx.fillStyle = "#ffe066";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.38, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  function drawButterfly(ctx, x, y, s, flap, col) {
    const wing = Math.abs(Math.sin(flap)) * 0.85 + 0.15;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(-s * 0.6 * wing, -s * 0.2, s * 0.65 * wing, s * 0.5, -0.3, 0, TWO_PI);
    ctx.ellipse(s * 0.6 * wing, -s * 0.2, s * 0.65 * wing, s * 0.5, 0.3, 0, TWO_PI);
    ctx.ellipse(-s * 0.45 * wing, s * 0.38, s * 0.45 * wing, s * 0.35, 0.3, 0, TWO_PI);
    ctx.ellipse(s * 0.45 * wing, s * 0.38, s * 0.45 * wing, s * 0.35, -0.3, 0, TWO_PI);
    ctx.fill();
    ctx.fillStyle = "#2b1d12";
    ctx.beginPath();
    ctx.ellipse(0, s * 0.1, s * 0.12, s * 0.55, 0, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  function drawCactus(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#2d8a4e";
    ctx.strokeStyle = "#16522b";
    ctx.lineWidth = 3;
    roundRect(ctx, -s * 0.16, -s, s * 0.32, s, s * 0.16);
    ctx.fill();
    ctx.stroke();
    // Arms
    roundRect(ctx, -s * 0.5, -s * 0.66, s * 0.38, s * 0.2, s * 0.1);
    ctx.fill();
    roundRect(ctx, -s * 0.5, -s * 0.88, s * 0.2, s * 0.4, s * 0.1);
    ctx.fill();
    roundRect(ctx, s * 0.12, -s * 0.54, s * 0.38, s * 0.2, s * 0.1);
    ctx.fill();
    roundRect(ctx, s * 0.3, -s * 0.78, s * 0.2, s * 0.42, s * 0.1);
    ctx.fill();
    // Cute bloom
    drawFlower(ctx, 0, -s - 4, s * 0.13, "#ff7eb6");
    ctx.restore();
  }

  function drawPine(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#59371e";
    ctx.fillRect(-s * 0.08, -s * 0.12, s * 0.16, s * 0.3);
    for (let i = 0; i < 3; i++) {
      const ty = -s * (0.1 + i * 0.34);
      const tw = s * (0.52 - i * 0.1);
      ctx.fillStyle = i === 2 ? "#1e6f63" : "#15544b";
      ctx.beginPath();
      ctx.moveTo(0, ty - s * 0.48);
      ctx.lineTo(-tw, ty);
      ctx.lineTo(tw, ty);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.beginPath();
      ctx.moveTo(0, ty - s * 0.48);
      ctx.lineTo(-tw * 0.48, ty - s * 0.25);
      ctx.lineTo(tw * 0.48, ty - s * 0.25);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /* ===================================================================
     4. GAME BOARD BACKGROUND (tiles + subtle world textures)
     =================================================================== */
  function drawBoard(ctx, cols, rows, cellSize, env, showGrid, mode, time) {
    const w = cols * cellSize;
    const h = rows * cellSize;

    // Base fill
    ctx.fillStyle = env.tileA;
    ctx.fillRect(0, 0, w, h);

    if (showGrid) {
      ctx.fillStyle = env.tileB;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if ((r + c) % 2 === 1) {
            ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
          }
        }
      }
      if (env.id === "neon") {
        ctx.strokeStyle = env.tileStroke;
        ctx.lineWidth = 1;
        for (let c = 1; c < cols; c++) {
          ctx.beginPath();
          ctx.moveTo(c * cellSize, 0);
          ctx.lineTo(c * cellSize, h);
          ctx.stroke();
        }
        for (let r = 1; r < rows; r++) {
          ctx.beginPath();
          ctx.moveTo(0, r * cellSize);
          ctx.lineTo(w, r * cellSize);
          ctx.stroke();
        }
      }
    }

    // Subtle organic corner details inside board (non-distracting!)
    ctx.save();
    ctx.globalAlpha = 0.16;
    const tuftColor = env.id === "jungle" ? "#1e5c21" : env.id === "desert" ? "#944914" : env.id === "snow" ? "#56a0cc" : "#00f5d4";
    ctx.fillStyle = tuftColor;
    const corners = [
      [cellSize * 0.4, cellSize * 0.4],
      [w - cellSize * 0.4, cellSize * 0.4],
      [cellSize * 0.4, h - cellSize * 0.4],
      [w - cellSize * 0.4, h - cellSize * 0.4]
    ];
    corners.forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, cellSize * 0.3, 0, TWO_PI);
      ctx.fill();
    });
    ctx.restore();

    // Subtle endless portal shimmer edge indicator
    if (mode === "endless") {
      ctx.save();
      const pulse = 0.35 + Math.sin(time * 3.5) * 0.18;
      ctx.strokeStyle = env.id === "neon" ? `rgba(0,245,212,${pulse})` : `rgba(255,235,130,${pulse})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -time * 24;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.restore();
    }

    // Soft inner shadow vignette for depth
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.22)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  /* ===================================================================
     5. LIVE SKIN PREVIEW RENDERER (for Skins Modal)
     =================================================================== */
  function drawSkinPreview(ctx, w, h, skin, time) {
    ctx.clearRect(0, 0, w, h);
    // Subtle sunlit gradient backdrop inside preview box
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "rgba(0,0,0,0.18)");
    bg.addColorStop(1, "rgba(255,255,255,0.06)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Smooth undulating horizontal snake swimming across preview!
    const pts = [];
    const count = 26;
    const startX = w * 0.76;
    const endX = w * 0.16;
    const centerY = h * 0.52;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const x = startX + (endX - startX) * t;
      const y = centerY + Math.sin(t * Math.PI * 2.5 - time * 4.2) * (16 + t * 6);
      pts.push({ x, y });
    }
    const dx = pts[0].x - pts[1].x;
    const dy = pts[0].y - pts[1].y;
    const headAngle = Math.atan2(dy, dx);

    drawSnake(ctx, {
      runs: [pts],
      headPos: pts[0],
      headAngle,
      cellSize: 42,
      skin,
      time,
      lookTarget: { x: w * 0.92, y: centerY + Math.sin(time * 2) * 14 },
      eatTimer: 0,
      bulges: [],
      dead: false,
      deadTimer: 0,
      activePowerUps: null,
      perfMode: false
    });

    // Little decorative bouncing fruit ahead of snake
    drawFruit(ctx, w * 0.89, centerY, 34, "strawberry", skin.sparkle, time, false);
  }

  SP.Art = {
    drawFruit,
    drawFruitShape,
    drawPowerUp,
    drawSnake,
    drawBoard,
    drawFullBackground,
    drawSkinPreview,
    createAmbientParticles
  };
})();
