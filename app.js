(function () {
  const $ = s => document.querySelector(s);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PHOTOS = window.PHOTOS || [];
  const pad3 = n => String(n).padStart(3, "0");
  const byNo = no => PHOTOS.find(p => p.src.endsWith("/" + no + ".jpg"));

  /* ---------------- The wall (home page) ---------------- */
  // Each row pattern: [startColumn, span, alignSelf] on a 12-column grid.
  const ROWS = [
    [[3, 7, "start"]],
    [[1, 5, "end"], [8, 4, "start"]],
    [[2, 4, "start"], [7, 6, "center"]],
    [[1, 3, "start"], [5, 4, "end"], [10, 3, "center"]],
    [[6, 6, "start"]],
    [[1, 6, "center"], [9, 4, "end"]],
    [[4, 5, "start"]],
    [[1, 4, "end"], [6, 3, "start"], [10, 3, "end"]]
  ];

  const wall = $("#wall");
  const lb = $("#lightbox");
  let shown = [];

  function layout(list) {
    wall.innerHTML = "";
    shown = list;
    let i = 0, row = 1, r = 0;
    while (i < list.length) {
      const pattern = ROWS[r % ROWS.length];
      for (const [start, span, align] of pattern) {
        if (i >= list.length) break;
        const p = list[i];
        const portrait = p.h > p.w;
        let s = span, c = start;
        if (portrait) { s = Math.max(3, Math.round(span * 0.66)); c = start + Math.floor((span - s) / 2); }
        const fig = document.createElement("figure");
        fig.className = "piece" + (s <= 4 ? " narrow" : "") + (c > 6 ? " right" : "");
        fig.style.gridColumn = c + " / span " + s;
        fig.style.gridRow = String(row);
        fig.style.alignSelf = align;
        fig.tabIndex = 0;
        fig.dataset.i = i;
        fig.innerHTML = '<img src="' + p.thumb + '" width="' + p.w + '" height="' + p.h + '" loading="lazy" alt="' + p.caption + '">' +
          '<figcaption class="small"><b>' + p.caption + '</b></figcaption>';
        fig.addEventListener("click", () => openLb(+fig.dataset.i));
        fig.addEventListener("keydown", e => { if (e.key === "Enter") openLb(+fig.dataset.i); });
        wall.appendChild(fig);
        io.observe(fig);
        i++;
      }
      row++; r++;
    }
  }

  const io = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    for (const e of entries) {
      e.target.classList.toggle("onscreen", e.isIntersecting);
      if (e.isIntersecting) e.target.classList.add("seen");
    }
  }, { rootMargin: "0px 0px -8% 0px" }) : { observe: el => el.classList.add("seen", "onscreen") };

  let paused = false;
  function breathe() {
    if (paused || document.hidden || !$("#lightbox").hidden) return;
    const on = [...wall.querySelectorAll(".piece.onscreen")];
    if (!on.length) return;
    const cur = wall.querySelector(".piece.lit");
    const pool = on.filter(el => el !== cur);
    const next = pool.length ? pool[Math.floor(Math.random() * pool.length)] : on[0];
    if (cur) cur.classList.remove("lit");
    next.classList.add("lit");
  }

  if (wall) {
    const cats = window.CATEGORY_ORDER || [...new Set(PHOTOS.map(p => p.category))];
    const filters = $(".filters");
    const all = ["All", ...cats];
    all.forEach(c => {
      const b = document.createElement("button");
      b.className = "chip" + (c === "All" ? " active" : "");
      b.textContent = c;
      b.addEventListener("click", () => {
        filters.querySelectorAll(".chip").forEach(x => x.classList.toggle("active", x === b));
        layout(c === "All" ? PHOTOS : PHOTOS.filter(p => p.category === c));
      });
      filters.appendChild(b);
    });
    const count = $("#count");
    if (count) count.textContent = PHOTOS.length;
    layout(PHOTOS);
    if (!reduceMotion) {
      wall.classList.add("breathing");
      wall.addEventListener("pointerover", e => { if (e.target.closest(".piece")) paused = true; });
      wall.addEventListener("pointerout", e => { if (e.target.closest(".piece")) paused = false; });
      setTimeout(breathe, 900);
      setInterval(breathe, 3400);
    }
  }

  /* ---------------- Film reel (home page) ---------------- */
  const reel = $("#reel");
  if (reel) {
    shown = PHOTOS;
    const track = reel.querySelector(".track");
    const frameHTML = (p, i, n) =>
      '<button class="cell" data-i="' + i + '" aria-label="' + p.caption + '">' +
        '<span class="edge small">LG 400 &nbsp; ' + n + '<b>&#9656;</b> ' + n + 'A</span>' +
        '<img src="' + p.thumb + '" alt="" loading="lazy">' +
      '</button>';
    // Two copies so the strip can loop without a seam.
    track.innerHTML = PHOTOS.map((p, i) => frameHTML(p, i, i + 1)).join("") + PHOTOS.map((p, i) => frameHTML(p, i, i + 1)).join("");
    const screen = $("#screen"), imgs = screen.querySelectorAll("img");
    let front = 0, current = -1;
    function project(i) {
      if (i === current) return;
      current = i;
      const p = PHOTOS[i];
      const next = imgs[1 - front];
      next.onload = () => { next.classList.add("show"); imgs[front].classList.remove("show"); front = 1 - front; };
      next.src = p.src;
      next.alt = p.caption;
      $("#sc-title").textContent = p.caption;
      $("#sc-frame").textContent = "Frame " + (i + 1) + " / " + PHOTOS.length;
      track.querySelectorAll(".cell.on").forEach(c => c.classList.remove("on"));
      track.querySelectorAll('.cell[data-i="' + i + '"]').forEach(c => c.classList.add("on"));
    }
    let x = 0, last = performance.now(), hold = false, half = 0;
    const speed = reduceMotion ? 0 : 38; // px per second
    const measure = () => { half = track.scrollWidth / 2; };
    function underGate() {
      const mid = reel.getBoundingClientRect().left + reel.clientWidth / 2;
      for (const c of track.children) {
        const r = c.getBoundingClientRect();
        if (r.left <= mid && r.right >= mid) return +c.dataset.i;
      }
      return current < 0 ? 0 : current;
    }
    function tick(t) {
      const dt = Math.min(0.1, (t - last) / 1000); last = t;
      if (!hold && !document.hidden && lb.hidden) {
        x += speed * dt;
        if (half && x >= half) x -= half;
        track.style.transform = "translate3d(" + (-x) + "px,0,0)";
      }
      project(underGate());
      requestAnimationFrame(tick);
    }
    reel.addEventListener("pointerenter", () => { hold = true; });
    reel.addEventListener("pointerleave", () => { hold = false; });
    track.addEventListener("click", e => {
      const c = e.target.closest(".cell");
      if (!c) return;
      // Slide the clicked frame into the gate.
      const mid = reel.getBoundingClientRect().left + reel.clientWidth / 2;
      const r = c.getBoundingClientRect();
      x += (r.left + r.width / 2) - mid;
      if (x < 0) x += half;
      if (half && x >= half) x -= half;
      track.style.transform = "translate3d(" + (-x) + "px,0,0)";
      project(+c.dataset.i);
    });
    screen.addEventListener("click", () => { if (current >= 0) openLb(current); });
    $("#sc-order").addEventListener("click", () => { if (current >= 0) openLb(current); });
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    measure();
    project(0);
    requestAnimationFrame(tick);

    // Rolls: one strip per subject, scrolled by hand.
    const rolls = $("#rolls");
    const cats = window.CATEGORY_ORDER || [...new Set(PHOTOS.map(p => p.category))];
    cats.forEach((cat, k) => {
      const list = PHOTOS.map((p, i) => [p, i]).filter(([p]) => p.category === cat);
      const roll = document.createElement("div");
      roll.className = "roll";
      roll.innerHTML = '<div class="roll-head"><span class="small">Roll ' + String(k + 1).padStart(2, "0") + ' · ' + list.length + ' exp.</span><h2>' + cat + '</h2></div>' +
        '<div class="strip manual"><div class="track">' + list.map(([p, i], n) => frameHTML(p, i, n + 1)).join("") + '</div></div>';
      roll.querySelector(".track").addEventListener("click", e => {
        const c = e.target.closest(".cell");
        if (c) openLb(+c.dataset.i);
      });
      rolls.appendChild(roll);
    });
  }

  /* ---------------- Lightbox ---------------- */
  let lbIndex = 0;
  function showLb() {
    const p = shown[lbIndex];
    $("#lb-img").src = p.src;
    $("#lb-img").alt = p.caption;
    $("#lb-cap").textContent = p.caption;
    const pos = $("#lb-pos");
    if (pos) pos.textContent = (lbIndex + 1) + " / " + shown.length;
    updateOrder();
  }
  // Order panel inside the lightbox: every photo can be ordered as a print.
  const order = $("#lb-order");
  if (order && window.PRINT_SIZES) {
    const sizes = window.PRINT_SIZES, up = window.SIGNED_UPCHARGE || 0;
    order.innerHTML =
      '<div class="field"><span class="small">Size</span><div class="sizes">' +
        sizes.map((s, j) => '<label><input type="radio" name="lbs" value="' + j + '"' + (j === 1 ? " checked" : "") + '><span>' + s.label + '</span></label>').join("") +
      '</div></div>' +
      '<div class="field"><span class="small">Finish</span><div class="sign">' +
        '<label><input type="radio" name="lbg" value="0" checked><span>Unsigned</span></label>' +
        '<label><input type="radio" name="lbg" value="1"><span>Signed +$' + up + '</span></label>' +
      '</div></div>' +
      '<div class="buy"><span class="total"></span><span class="ship small"></span><a class="btn" href="#">Order this print</a></div>';
    order.addEventListener("change", updateOrder);
    order.addEventListener("submit", e => e.preventDefault());
  }
  function updateOrder() {
    if (!order || !window.PRINT_SIZES || !shown[lbIndex]) return;
    const sizes = window.PRINT_SIZES, up = window.SIGNED_UPCHARGE || 0;
    const s = sizes[+order.querySelector('input[name="lbs"]:checked').value];
    const signed = order.querySelector('input[name="lbg"]:checked').value === "1";
    const title = shown[lbIndex].caption;
    order.querySelector(".total").textContent = "$" + (s.price + (signed ? up : 0));
    order.querySelector(".ship").textContent = "+ $" + s.shipping + " shipping";
    const subj = "Print order: " + title + " (" + s.label + ", " + (signed ? "signed" : "unsigned") + ")";
    order.querySelector(".btn").href = "mailto:" + window.PRINT_ORDER_EMAIL + "?subject=" + encodeURIComponent(subj);
  }
  function openLb(i) { lbIndex = i; showLb(); lb.hidden = false; document.body.style.overflow = "hidden"; }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; }
  function step(d) { lbIndex = (lbIndex + d + shown.length) % shown.length; showLb(); }
  if (lb) {
    lb.querySelector(".lb-close").addEventListener("click", closeLb);
    lb.querySelector(".lb-prev").addEventListener("click", () => step(-1));
    lb.querySelector(".lb-next").addEventListener("click", () => step(1));
    lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", e => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  }

  /* ---------------- Prints catalog ---------------- */
  const catalog = $("#catalog");
  if (catalog && window.PRINTS) {
    const sizes = window.PRINT_SIZES, up = window.SIGNED_UPCHARGE || 0;
    window.PRINTS.forEach((pr, k) => {
      const ph = byNo(pr.photo) || {};
      const title = ph.caption || pr.photo;
      const lot = document.createElement("article");
      lot.className = "lot";
      const name = "p" + k;
      lot.innerHTML =
        '<div class="strip still lot-film"><div class="mat"><img src="' + ph.src + '" width="' + ph.w + '" height="' + ph.h + '" loading="lazy" alt="' + title + '"></div></div>' +
        '<div class="lot-info">' +
          '<span class="no small edge-label">LG 400 &#9656; ' + String(k + 1).padStart(2, "0") + 'A</span>' +
          '<h2>' + title + '</h2>' +
          '<p class="edition small">' + pr.edition + ' · Archival paper · Uncropped</p>' +
          '<div class="field"><span class="small">Size</span><div class="sizes">' +
            sizes.map((s, j) => '<label><input type="radio" name="' + name + 's" value="' + j + '"' + (j === 1 ? " checked" : "") + '><span>' + s.label + '</span></label>').join("") +
          '</div></div>' +
          '<div class="field"><span class="small">Finish</span><div class="sign">' +
            '<label><input type="radio" name="' + name + 'g" value="0" checked><span>Unsigned</span></label>' +
            '<label><input type="radio" name="' + name + 'g" value="1"><span>Signed +$' + up + '</span></label>' +
          '</div></div>' +
          '<div class="buy"><span class="total"></span><span class="ship small"></span><a class="btn" href="#">Order print</a></div>' +
        '</div>';
      catalog.appendChild(lot);
      const update = () => {
        const j = +lot.querySelector('input[name="' + name + 's"]:checked').value;
        const signed = lot.querySelector('input[name="' + name + 'g"]:checked').value === "1";
        const s = sizes[j];
        lot.querySelector(".total").textContent = "$" + (s.price + (signed ? up : 0));
        lot.querySelector(".ship").textContent = "+ $" + s.shipping + " shipping";
        const btn = lot.querySelector(".btn");
        if (s.checkoutUrl && s.checkoutUrl[signed ? "signed" : "unsigned"]) {
          btn.href = s.checkoutUrl[signed ? "signed" : "unsigned"];
        } else {
          const subj = "Print order: " + title + " (" + s.label + ", " + (signed ? "signed" : "unsigned") + ")";
          btn.href = "mailto:" + window.PRINT_ORDER_EMAIL + "?subject=" + encodeURIComponent(subj);
        }
      };
      lot.addEventListener("change", update);
      update();
    });
  }

  /* ---------------- Sets, hung in a room ---------------- */
  const setsEl = $("#sets");
  if (setsEl && window.SETS) {
    const frameHTML = (p, outerH) => {
      const ar = p.w / p.h;
      const m = outerH * 0.11;            // mat
      const b = Math.max(0.35, outerH * 0.025); // moulding
      const imgH = outerH - 2 * (m + b);
      return '<div class="frame" style="--m:' + m.toFixed(2) + 'cqw;--b:' + b.toFixed(2) + 'cqw">' +
        '<img src="' + p.thumb + '" alt="' + p.caption + '" style="height:' + imgH.toFixed(2) + 'cqw;width:' + (imgH * ar).toFixed(2) + 'cqw"></div>';
    };
    const hang = (layout, ps) => {
      const g = 1.8;
      if (layout === "salon") {
        const H = 27, h = (H - g) / 2;
        return '<div class="col">' + frameHTML(ps[1], h) + frameHTML(ps[2], h) + '</div>' +
          frameHTML(ps[0], H) +
          '<div class="col">' + frameHTML(ps[3], h) + frameHTML(ps[4], h) + '</div>';
      }
      if (layout === "grid") {
        const h = 14;
        return '<div class="col">' + frameHTML(ps[0], h) + frameHTML(ps[2], h) + '</div>' +
          '<div class="col">' + frameHTML(ps[1], h) + frameHTML(ps[3], h) + '</div>';
      }
      return ps.map(p => frameHTML(p, 20)).join("");  // row
    };
    const furniture = {
      sofa: '<div class="sofa"><i class="back"></i><i class="seat"></i><i class="arm l"></i><i class="arm r"></i><i class="leg l"></i><i class="leg r"></i></div>' +
            '<div class="plant r"><i class="pot"></i><i class="leaf a"></i><i class="leaf b"></i><i class="leaf c"></i><i class="leaf d"></i></div>',
      console: '<div class="console"><i class="top"></i><i class="leg l"></i><i class="leg r"></i><i class="shelf"></i></div>' +
               '<div class="lamp"><i class="shade"></i><i class="stem"></i><i class="base"></i></div><div class="vase"></div>',
      bench: '<div class="bench"><i class="top"></i><i class="leg l"></i><i class="leg r"></i></div>' +
             '<div class="books"><i></i><i></i><i></i></div>' +
             '<div class="plant l tall"><i class="pot"></i><i class="leaf a"></i><i class="leaf b"></i><i class="leaf c"></i><i class="leaf d"></i></div>'
    };
    window.SETS.forEach((s, k) => {
      const ps = s.photos.map(byNo).filter(Boolean);
      const sec = document.createElement("section");
      sec.className = "set";
      sec.innerHTML =
        '<div class="set-head"><span class="small edge-label">Set ' + String(k + 1).padStart(2, "0") + ' &#9656; ' + ps.length + ' prints</span>' +
          '<h2>' + s.title + '</h2></div>' +
        '<div class="strip still"><div class="room f-' + s.furniture + '" style="--wallc:' + s.wall + '">' +
          '<div class="hang ' + s.layout + '">' + hang(s.layout, ps) + '</div>' +
          '<div class="floor"></div>' + furniture[s.furniture] +
        '</div></div>' +
        '<div class="set-foot"><p class="small">' + ps.map(p => p.caption).join(" · ") + '</p>' +
          '<a class="btn" href="mailto:' + window.PRINT_ORDER_EMAIL + '?subject=' + encodeURIComponent("Set enquiry: " + s.title) + '">Ask about this set</a></div>';
      setsEl.appendChild(sec);
    });
    const finish = $(".finish");
    if (finish) finish.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      finish.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b));
      setsEl.dataset.frame = b.dataset.frame;
    });
  }

  /* ---------------- Contact form (opens the visitor's mail app) ---------------- */
  const form = $("#contact-form");
  if (form) form.addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(form);
    const body = d.get("message") + "\n\n" + d.get("name") + " (" + d.get("email") + ")";
    location.href = "mailto:" + window.PRINT_ORDER_EMAIL + "?subject=" + encodeURIComponent("Hello from " + d.get("name")) + "&body=" + encodeURIComponent(body);
    $("#form-note").textContent = "Opening your mail app…";
  });

  /* ---------------- Instagram + year ---------------- */
  const ig = window.INSTAGRAM;
  document.querySelectorAll(".ig-link").forEach(a => {
    if (!ig) { a.remove(); return; }
    a.href = "https://www.instagram.com/" + ig + "/";
    if (a.classList.contains("ig-handle")) a.textContent = "@" + ig;
  });
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();
})();
