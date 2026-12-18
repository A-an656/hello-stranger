// Liquid glass: bends whatever is behind an element, strongest at its edge.
// Chromium draws the real refraction; other browsers keep the CSS frosted fallback.
(() => {
  const chromium = !!window.chrome || /Chrome|CriOS/.test(navigator.userAgent) && !/iPhone|iPad/.test(navigator.userAgent);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('style', 'position:absolute;width:0;height:0');
  svg.setAttribute('aria-hidden', 'true');
  document.body.append(svg);
  let n = 0;
  function map(w, h, r, bezel) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const px = i + .5 - w / 2, py = j + .5 - h / 2;
      const qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = Math.max(qx, 0), ay = Math.max(qy, 0), l = Math.hypot(ax, ay);
      const depth = -(l + Math.min(Math.max(qx, qy), 0) - r);
      let nx = 0, ny = 0;
      if (l > 0) { nx = ax / l; ny = ay / l; } else if (qx > qy) nx = 1; else ny = 1;
      const k = Math.max(0, 1 - Math.max(depth, 0) / bezel), m = k * k * (3 - 2 * k) * .95, o = (j * w + i) * 4;
      d[o] = 128 - Math.sign(px) * nx * m * 127; d[o + 1] = 128 - Math.sign(py) * ny * m * 127; d[o + 2] = 128; d[o + 3] = 255;
    }
    x.putImageData(im, 0, 0); return c.toDataURL();
  }
  window.liquid = (el, { bezel = 28, scale = 70, blur = 2, sat = 1.5 } = {}) => {
    if (!chromium) return;
    const id = 'lq' + n++;
    const f = document.createElementNS(svg.namespaceURI, 'filter');
    f.id = id; svg.append(f);
    let lw = 0, lh = 0;
    const fit = () => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (!w || !h || (w === lw && h === lh)) return; lw = w; lh = h;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      for (const [k, v] of Object.entries({ filterUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h, 'color-interpolation-filters': 'sRGB' })) f.setAttribute(k, v);
      f.innerHTML = `<feImage href="${map(w, h, r, Math.min(bezel, w / 2, h / 2))}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/><feDisplacementMap in="b" in2="m" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>`;
      el.style.backdropFilter = `url(#${id}) saturate(${sat}) brightness(1.06)`;
    };
    fit(); new ResizeObserver(fit).observe(el);
  };
})();
