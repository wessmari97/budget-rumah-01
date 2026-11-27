// Budget Rumah — charts: a donut of spending by category and a grouped bar
// chart of income vs spending per month. Hand-drawn on <canvas>, no library.

export function fitCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

export function formatShort(n) {
  if (n >= 1000000) {
    const v = n / 1000000;
    return "Rp" + (Number.isInteger(v) ? v : v.toFixed(1).replace(".", ",")) + " jt";
  }
  if (n >= 1000) return "Rp" + Math.round(n / 1000) + " rb";
  return "Rp" + n;
}

// Donut: slices = [{label, value, color}]. Draws the ring and the total in
// the middle. Returns the slices with their share for the legend.
export function drawDonut(canvas, slices, centerLabel, centerValue) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 8;
  const inner = outer * 0.62;
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fillStyle = "#e7e2d6";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    return slices.map((s) => ({ ...s, share: 0 }));
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.fillStyle = "#22302a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillText(centerLabel, cx, cy - 12);
  ctx.font = "700 19px system-ui, sans-serif";
  ctx.fillText(centerValue, cx, cy + 12);
  return slices.map((s) => ({ ...s, share: total ? s.value / total : 0 }));
}

// Grouped bars: months = [{label, income, spending}]. Two bars per month.
export function drawTrend(canvas, months) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const padL = 46;
  const padR = 10;
  const padT = 26;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxV = Math.max(1, ...months.flatMap((m) => [m.income, m.spending]));
  const nice = Math.ceil(maxV / 2000000) * 2000000;
  const y = (v) => padT + plotH - (v / nice) * plotH;

  ctx.strokeStyle = "#ddd6c6";
  ctx.fillStyle = "#6b7a72";
  ctx.font = "11px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let g = 0; g <= 4; g++) {
    const v = (nice / 4) * g;
    ctx.beginPath();
    ctx.moveTo(padL, y(v));
    ctx.lineTo(w - padR, y(v));
    ctx.stroke();
    ctx.fillText(formatShort(v), padL - 6, y(v));
  }

  const groupW = plotW / months.length;
  const barW = Math.min(34, groupW / 3);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  months.forEach((m, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const inH = (m.income / nice) * plotH;
    const outH = (m.spending / nice) * plotH;
    ctx.fillStyle = "#1f6b4a";
    ctx.fillRect(gx - barW - 3, y(m.income), barW, inH);
    ctx.fillStyle = "#d98e1f";
    ctx.fillRect(gx + 3, y(m.spending), barW, outH);
    ctx.fillStyle = "#22302a";
    ctx.font = "700 11px system-ui, sans-serif";
    ctx.fillText(formatShort(m.income), gx - barW / 2 - 3, y(m.income) - 6);
    ctx.fillText(formatShort(m.spending), gx + barW / 2 + 3, y(m.spending) - 6);
    ctx.fillStyle = "#6b7a72";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(m.label, gx, h - 10);
  });

  // Legend
  ctx.textAlign = "left";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillStyle = "#1f6b4a";
  ctx.fillRect(padL, 8, 10, 10);
  ctx.fillStyle = "#22302a";
  ctx.fillText("Pemasukan", padL + 15, 17);
  ctx.fillStyle = "#d98e1f";
  ctx.fillRect(padL + 92, 8, 10, 10);
  ctx.fillStyle = "#22302a";
  ctx.fillText("Pengeluaran", padL + 107, 17);
}
