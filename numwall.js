// لوحة الأرقام: one drawing used for the printed texture and for live edits in the viewer
(function (g) {
  const C = { purple: '#5D50A2', ink: '#2A2350', cream: '#F4F0E0' }, F = '"Baloo Bhaijaan 2",B,sans-serif';
  const COL = ['#F04F82', '#29A7DC', '#5D50A2', '#F5A12B', '#2FB597', '#F0453C'];
  const BOX = [[590, 138, 520, 148], [50, 138, 520, 148], [775, 392, 335, 124], [413, 392, 335, 124], [50, 392, 335, 124], [330, 640, 500, 150]];
  const fit = (x, t, s, w, wt = 700) => { do { x.font = `${wt} ${s}px ${F}`; } while (x.measureText(t).width > w && --s > 12); };
  function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
  g.drawNumbers = function (cv, items, title) {
    const x = cv.getContext('2d'); cv.width = 1160; cv.height = 1200; x.fillStyle = C.cream; x.fillRect(0, 0, 1160, 1200); x.textAlign = 'center'; x.direction = 'rtl'; x.textBaseline = 'alphabetic';
    x.fillStyle = C.purple; fit(x, title || 'أرقام نفتخر فيها', 84, 1000, 800); x.fillText(title || 'أرقام نفتخر فيها', 580, 98);
    items.slice(0, 6).forEach((it, i) => {
      const v = String(it.v).trim(), t = String(it.t).trim(); if (!v && !t) return; const [bx, by, bw, bh] = BOX[i], n = Math.max(1, v.length), gap = 7, w = Math.min(bh * .76, (bw - gap * (n - 1)) / n), tw = w * n + gap * (n - 1); let px = bx + (bw - tw) / 2;
      x.fillStyle = '#d9d2bd'; rr(x, px - 14, by + bh - 12, tw + 28, 20, 8); x.fill();
      for (const c of v) {
        x.save(); x.shadowColor = '#2a235055'; x.shadowBlur = 12; x.shadowOffsetY = 6; x.fillStyle = '#fff'; rr(x, px, by, w, bh, 14); x.fill(); x.restore();
        x.fillStyle = COL[i]; x.font = `800 ${Math.min(bh * .98, w * 1.5)}px ${F}`; x.direction = 'ltr'; const m = x.measureText(c); x.fillText(c, px + w / 2, by + bh / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); x.direction = 'rtl';
        x.fillStyle = '#2a235018'; x.fillRect(px, by + bh / 2 - 1, w, 2.5); px += w + gap;
      }
      const s = i > 1 && i < 5 ? 34 : 40; fit(x, t, s, bw - 44); const lw = x.measureText(t).width + 40; x.fillStyle = '#fff'; rr(x, bx + (bw - lw) / 2, by + bh + 18, lw, 52, 26); x.fill(); x.fillStyle = C.ink; x.fillText(t, bx + bw / 2, by + bh + 56);
    });
  };
  // tube capacity is 11 layers of 7; pick the smallest round ball value that fits
  g.ballValue = n => { for (const b of [1, 5, 10, 50, 100, 200, 500, 1000, 5000, 10000, 50000, 100000]) if (n / b <= 73) return b; return 1e6; };
  g.drawTube = function (cv, items) {
    const x = cv.getContext('2d'); cv.width = 800; cv.height = 160; x.textAlign = 'center'; x.direction = 'rtl';
    [[0, 1, '#29A7DC'], [400, 0, '#F04F82']].forEach(([ox, i, c]) => { x.fillStyle = c; x.fillRect(ox, 0, 400, 160); x.fillStyle = '#fff'; const a = `${items[i].v} ${items[i].t}`; fit(x, a, 50, 370, 800); x.fillText(a, ox + 200, 68); const b = `كل كرة = ${g.ballValue(+items[i].v || 0)}`; fit(x, b, 46, 370, 700); x.fillText(b, ox + 200, 126); });
  };
  // six general places on the wooden model: name + number; one pin per visit while they fit in 20 holes
  g.pinValue = n => { for (const b of [1, 2, 5, 10, 20, 50, 100, 500, 1000, 5000]) if (n / b <= 20) return b; return 1e5; };
  g.PLACES = [{ t: 'المدارس', v: '14' }, { t: 'أماكن الألعاب', v: '8' }, { t: 'المولات والأسواق', v: '3' }, { t: 'الفعاليات والممشى', v: '2' }, { t: 'المستشفيات', v: '1' }, { t: 'المراكز والجمعيات', v: '4' }];
  g.PCOL = ['#5D50A2', '#E8860C', '#1C8FC0', '#D9342B', '#1F9C80', '#DB3A72'];
  g.drawSigns = function (cv, items) {
    const x = cv.getContext('2d'); cv.width = 1024; cv.height = 1536; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    items.slice(0, 6).forEach((it, i) => {
      const y = i * 256, v = String(it.v || 0), k = g.pinValue(+v), c = g.PCOL[i]; x.fillStyle = c; x.fillRect(0, y, 1024, 256); x.direction = 'rtl'; x.fillStyle = '#fff'; fit(x, it.t, 150, 690, 800); x.fillText(it.t, 660, y + (k > 1 ? 148 : 172));
      if (k > 1) { x.font = `700 52px ${F}`; x.fillText(`كل دبوس = ${k}`, 660, y + 224); }
      x.fillStyle = '#fff'; rr(x, 28, y + 26, 250, 204, 26); x.fill(); x.fillStyle = c; x.direction = 'ltr'; fit(x, v, 190, 226, 800); const m = x.measureText(v); x.fillText(v, 153, y + 128 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    });
  };
  g.NUMS = [{ v: '6100', t: 'مجلة موزعة' }, { v: '4610', t: 'هدية' }, { v: '14', t: 'مدرسة' }, { v: '15', t: 'فعالية ويوم عالمي' }, { v: '5', t: 'مراكز وجمعيات ومستشفيات' }, { v: '34', t: 'إجمالي الجهات' }];
})(globalThis);
