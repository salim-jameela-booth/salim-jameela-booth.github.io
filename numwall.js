// لوحة الأرقام: one drawing used for the printed texture and for live edits in the viewer
(function (g) {
  const C = { purple: '#5D50A2', ink: '#2A2350', cream: '#F5F1E6' }, F = '"Baloo Bhaijaan 2",B,sans-serif';
  const COL = ['#5D50A2', '#C9502F', '#0F5C3E', '#5D50A2', '#C9502F', '#0F5C3E'];
  // 1168 x 1500 px = 2.34 x 3 m; the first 75 px on the left sit behind the screen wall
  const BOX = [[640, 150, 480, 112], [115, 150, 480, 112], [640, 342, 480, 112], [115, 342, 480, 112], [640, 534, 480, 112], [115, 534, 480, 112]];
  const fit = (x, t, s, w, wt = 700) => { do { x.font = `${wt} ${s}px ${F}`; } while (x.measureText(t).width > w && --s > 12); };
  function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }
  g.drawNumbers = function (cv, items, title) {
    const x = cv.getContext('2d'); cv.width = 1168; cv.height = 1500; x.fillStyle = C.cream; x.fillRect(0, 0, 1168, 1500); x.textAlign = 'center'; x.direction = 'rtl'; x.textBaseline = 'alphabetic';
    x.fillStyle = C.purple; fit(x, title || 'أرقام نفتخر فيها', 88, 1000, 800); x.fillText(title || 'أرقام نفتخر فيها', 622, 98);
    items.slice(0, 6).forEach((it, i) => {
      const v = String(it.v).trim(), t = String(it.t).trim(); if (!v && !t) return; const [bx, by, bw, bh] = BOX[i], n = Math.max(1, v.length), gap = 7, w = Math.min(bh * .76, (bw - gap * (n - 1)) / n), tw = w * n + gap * (n - 1); let px = bx + (bw - tw) / 2;
      x.fillStyle = '#D3AC79'; rr(x, px - 14, by + bh - 6, tw + 28, 14, 4); x.fill();
      for (const c of v) {
        x.save(); x.shadowColor = '#2a235055'; x.shadowBlur = 12; x.shadowOffsetY = 6; x.fillStyle = '#fff'; rr(x, px, by, w, bh, 8); x.fill(); x.restore();
        x.fillStyle = COL[i]; x.font = `800 ${Math.min(bh * .98, w * 1.5)}px ${F}`; x.direction = 'ltr'; const m = x.measureText(c); x.fillText(c, px + w / 2, by + bh / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); x.direction = 'rtl';
        x.fillStyle = '#2a235018'; x.fillRect(px, by + bh / 2 - 1, w, 2.5); px += w + gap;
      }
      fit(x, t, 42, bw); x.fillStyle = C.ink; x.fillText(t, bx + bw / 2, by + bh + 54);
    });
  };
  // tube capacity is 11 layers of 7; pick the smallest round ball value that fits
  g.ballValue = n => { for (const b of [1, 5, 10, 50, 100, 200, 500, 1000, 5000, 10000, 50000, 100000]) if (n / b <= 73) return b; return 1e6; };
  g.drawTube = function (cv, items) {
    const x = cv.getContext('2d'); cv.width = 800; cv.height = 160; x.textAlign = 'center'; x.direction = 'rtl';
    [[0, 1, '#C9502F'], [400, 0, '#5D50A2']].forEach(([ox, i, c]) => { x.fillStyle = c; x.fillRect(ox, 0, 400, 160); x.fillStyle = '#fff'; const a = `${items[i].v} ${items[i].t}`; fit(x, a, 50, 370, 800); x.fillText(a, ox + 200, 68); const b = `كل كرة = ${g.ballValue(+items[i].v || 0)}`; fit(x, b, 46, 370, 700); x.fillText(b, ox + 200, 126); });
  };
  // scale model name plates: place + number of visits
  g.PLACES = [{ t: 'المدارس', v: '14' }, { t: 'الحدائق والألعاب', v: '8' }, { t: 'المولات والأسواق', v: '3' }, { t: 'الفعاليات والممشى', v: '2' }, { t: 'المستشفيات', v: '1' }, { t: 'المراكز والجمعيات', v: '4' }];
  g.PCOL = ['#5D50A2', '#0F5C3E', '#C9502F', '#C9502F', '#0F5C3E', '#5D50A2'];
  g.drawSigns = function (cv, items) {
    const x = cv.getContext('2d'); cv.width = 1024; cv.height = 1536; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    items.slice(0, 6).forEach((it, i) => {
      const y = i * 256, v = String(it.v || ''), c = g.PCOL[i]; x.fillStyle = '#FBFAF6'; x.fillRect(0, y, 1024, 256); if (v) { x.fillStyle = c; x.fillRect(0, y, 256, 256); }
      x.direction = 'rtl'; x.fillStyle = C.ink; fit(x, it.t, 150, v ? 720 : 960, 800); x.fillText(it.t, v ? 640 : 512, y + 172);
      x.fillStyle = '#fff'; x.direction = 'ltr'; if (v) { fit(x, v, 190, 220, 800); const m = x.measureText(v); x.fillText(v, 128, y + 128 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }
    });
  };
  g.NUMS = [{ v: '6100', t: 'مجلة موزعة' }, { v: '4610', t: 'هدية' }, { v: '14', t: 'مدرسة' }, { v: '15', t: 'فعالية ويوم عالمي' }, { v: '5', t: 'مراكز وجمعيات ومستشفيات' }, { v: '34', t: 'إجمالي الجهات' }];
})(globalThis);
