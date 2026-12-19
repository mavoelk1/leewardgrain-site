(function () {
  const $ = s => document.querySelector(s);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const PHOTOS = window.PHOTOS || [];
  const pad3 = n => String(n).padStart(3, "0");
  const shipText = s => s.shipping ? "+ $" + s.shipping + " shipping" : "Free US shipping";
  const donateText = (s, signed, n = 1) => "\u2665 Estimated $" + n * ((s.donation || 0) + (signed ? (window.SIGNED_UPCHARGE || 0) : 0)) + " donated to cancer research" + (n > 1 ? " (" + n + " prints)" : "");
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
    const openAll = i => { shown = PHOTOS; openLb(i); };
    screen.addEventListener("click", () => { if (current >= 0) openAll(current); });
    $("#sc-order").addEventListener("click", () => { if (current >= 0) openAll(current); });
    window.addEventListener("resize", measure);
    window.addEventListener("load", measure);
    measure();
    project(0);
    requestAnimationFrame(tick);

    // Rolls: one strip per subject, scrolled by hand.
    const rolls = $("#rolls");
    const cats = window.CATEGORY_ORDER || [...new Set(PHOTOS.map(p => p.category))];

    // Subjects: click one to see every photo in it on a contact sheet.
    const sheet = $("#sheet"), grid = $("#sheet-grid");
    let sheetList = [];
    function openSheet(cat) {
      sheetList = PHOTOS.filter(p => p.category === cat);
      $("#sheet-title").textContent = cat;
      $("#sheet-count").textContent = "Roll " + String(cats.indexOf(cat) + 1).padStart(2, "0") + " \u25B8 " + sheetList.length + " photographs";
      grid.innerHTML = sheetList.map((p, i) =>
        '<button class="sheet-item" data-i="' + i + '"><img src="' + p.thumb + '" width="' + p.w + '" height="' + p.h + '" alt="' + p.caption + '" loading="lazy"></button>').join("");
      sheet.hidden = false; sheet.scrollTop = 0; document.body.style.overflow = "hidden";
      sheet.querySelector(".sheet-close").focus();
    }
    function closeSheet() { sheet.hidden = true; document.body.style.overflow = ""; }
    grid.addEventListener("click", e => {
      const b = e.target.closest(".sheet-item");
      if (b) { shown = sheetList; openLb(+b.dataset.i); }
    });
    sheet.querySelector(".sheet-close").addEventListener("click", closeSheet);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && lb.hidden && !sheet.hidden) closeSheet(); });
    const subjects = $("#subjects");
    subjects.innerHTML = '<span class="small">Browse by subject</span>' + cats.map(c =>
      '<button data-cat="' + c + '">' + c + ' <sup>' + PHOTOS.filter(p => p.category === c).length + '</sup></button>').join("");
    subjects.addEventListener("click", e => { const b = e.target.closest("button"); if (b) openSheet(b.dataset.cat); });
    cats.forEach((cat, k) => {
      const list = PHOTOS.map((p, i) => [p, i]).filter(([p]) => p.category === cat);
      const roll = document.createElement("div");
      roll.className = "roll";
      roll.innerHTML = '<div class="roll-head"><span class="small">Roll ' + String(k + 1).padStart(2, "0") + ' · ' + list.length + ' exp.</span><h2>' + cat + '</h2></div>' +
        '<div class="strip manual"><div class="track">' + list.map(([p, i], n) => frameHTML(p, i, n + 1)).join("") + '</div></div>';
      roll.querySelector(".track").addEventListener("click", e => {
        const c = e.target.closest(".cell");
        if (c) openAll(+c.dataset.i);
      });
      roll.querySelector("h2").addEventListener("click", () => openSheet(cat));
      roll.querySelector("h2").title = "See all " + cat;
      rolls.appendChild(roll);
    });
  }

  /* ---------------- Lightbox ---------------- */
  let lbIndex = 0;
  function showLb() {
    const p = shown[lbIndex];
    $("#lb-img").src = p.src;
    $("#lb-img").alt = p.caption;
    const cap = $("#lb-cap"); if (cap) cap.textContent = p.caption;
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
      '<div class="buy"><span class="total"></span><span class="ship small"></span><a class="btn" href="#">Order this print</a></div>' +
      '<p class="small give-note">&#9829; All profits are donated to cancer research.</p>';
    order.addEventListener("change", updateOrder);
    order.addEventListener("submit", e => e.preventDefault());
  }
  function updateOrder() {
    if (!order || !window.PRINT_SIZES || !shown[lbIndex]) return;
    const sizes = window.PRINT_SIZES, up = window.SIGNED_UPCHARGE || 0;
    const s = sizes[+order.querySelector('input[name="lbs"]:checked').value];
    const signed = order.querySelector('input[name="lbg"]:checked').value === "1";
    const title = "photo " + shown[lbIndex].src.match(/(\d+)\.jpg$/)[1];
    order.querySelector(".total").textContent = "$" + (s.price + (signed ? up : 0));
    order.querySelector(".ship").textContent = shipText(s);
    order.querySelector(".give-note").textContent = donateText(s, signed);
    const subj = "Print order: " + title + " (" + s.label + ", " + (signed ? "signed" : "unsigned") + ")";
    order.querySelector(".btn").href = "mailto:" + window.PRINT_ORDER_EMAIL + "?subject=" + encodeURIComponent(subj);
  }
  function openLb(i) { lbIndex = i; showLb(); lb.hidden = false; document.body.style.overflow = "hidden"; }
  function closeLb() { lb.hidden = true; const sh = $("#sheet"); document.body.style.overflow = sh && !sh.hidden ? "hidden" : ""; }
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

  /* ---------------- Prints: pick your photograph ---------------- */
  const catalog = $("#catalog");
  if (catalog && window.PRINT_SIZES) {
    const sizes = window.PRINT_SIZES, up = window.SIGNED_UPCHARGE || 0;
    const noOf = p => p.src.match(/(\d+)\.jpg$/)[1];
    const isV = p => p.h > p.w;
    const pick = { orient: "h", cat: "All", h: "006", v: "047" };
    catalog.innerHTML =
      '<article class="lot">' +
        '<div class="strip still lot-film"><div class="mat"><img id="pr-img" alt=""></div></div>' +
        '<div class="lot-info">' +
          '<span class="no small edge-label" id="pr-no"></span>' +
          '<p class="edition small">Archival paper · Uncropped · Hand-developed film</p>' +
          '<div class="field"><span class="small">Size</span><div class="sizes" id="pr-size">' +
            sizes.map((s, j) => '<label><input type="radio" name="prs" value="' + j + '"' + (j === 1 ? " checked" : "") + '><span>' + s.label + '</span></label>').join("") +
          '</div></div>' +
          '<div class="field"><span class="small">Finish</span><div class="sign">' +
            '<label><input type="radio" name="prg" value="0" checked><span>Unsigned</span></label>' +
            '<label><input type="radio" name="prg" value="1"><span>Signed +$' + up + '</span></label>' +
          '</div></div>' +
          '<div class="buy"><span class="total" id="pr-total"></span><span class="ship small" id="pr-ship"></span><a class="btn" id="pr-order" href="#">Order print</a></div>' +
          '<p class="small give-note">&#9829; All profits are donated to cancer research.</p>' +
        '</div>' +
      '</article>';
    const grid = $("#pr-grid"), filt = $("#pr-filters");
    function current() { return pick[pick.orient]; }
    function update() {
      const p = byNo(current());
      const img = $("#pr-img");
      img.src = p.src; img.width = p.w; img.height = p.h;
      catalog.querySelector(".lot").classList.toggle("vertical", isV(p));
      $("#pr-no").innerHTML = "LG 400 &#9656; " + current() + "A &nbsp;·&nbsp; " + (isV(p) ? "Vertical" : "Horizontal");
      const s = sizes[+catalog.querySelector('input[name="prs"]:checked').value];
      const signed = catalog.querySelector('input[name="prg"]:checked').value === "1";
      // Sizes read as portrait for vertical photos.
      catalog.querySelectorAll("#pr-size span").forEach((el, j) => {
        const [a, b] = sizes[j].label.replace(/"/g, "").split("×");
        el.textContent = isV(p) ? a + "×" + b + '"' : b + "×" + a + '"';
      });
      $("#pr-total").textContent = "$" + (s.price + (signed ? up : 0));
      $("#pr-ship").textContent = shipText(s);
      catalog.querySelector(".give-note").textContent = donateText(s, signed);
      const btn = $("#pr-order");
      if (s.checkoutUrl && s.checkoutUrl[signed ? "signed" : "unsigned"]) btn.href = s.checkoutUrl[signed ? "signed" : "unsigned"];
      else btn.href = "mailto:" + window.PRINT_ORDER_EMAIL + "?subject=" + encodeURIComponent("Print order: photo " + current() + " (" + s.label + ", " + (signed ? "signed" : "unsigned") + ")");
      grid.querySelectorAll(".b-item").forEach(el => {
        el.hidden = el.dataset.o !== pick.orient || (pick.cat !== "All" && el.dataset.cat !== pick.cat);
        el.classList.toggle("picked", el.dataset.no === current());
      });
    }
    grid.innerHTML = PHOTOS.map(p => '<button class="b-item' + (isV(p) ? " tall" : "") + '" data-no="' + noOf(p) + '" data-o="' + (isV(p) ? "v" : "h") + '" data-cat="' + p.category + '"><img src="' + p.thumb + '" alt="' + p.caption + '" loading="lazy"><b></b></button>').join("");
    filt.innerHTML = ["All", ...(window.CATEGORY_ORDER || [])].map(c => '<button class="chip' + (c === "All" ? " active" : "") + '" data-c="' + c + '">' + c + '</button>').join("");
    filt.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      pick.cat = b.dataset.c;
      filt.querySelectorAll(".chip").forEach(x => x.classList.toggle("active", x === b));
      update();
    });
    grid.addEventListener("click", e => {
      const el = e.target.closest(".b-item"); if (!el) return;
      pick[pick.orient] = el.dataset.no;
      update();
      if (catalog.getBoundingClientRect().bottom < 120 || window.innerWidth < 900) catalog.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });
    $("#pr-orient").addEventListener("change", e => { pick.orient = e.target.value; update(); });
    catalog.addEventListener("change", update);
    update();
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
    const layoutFor = n => n >= 5 ? "salon" : n === 4 ? "grid" : "row";
    const rowH = n => n === 1 ? 30 : n === 2 ? 24 : 20;
    const roomHTML = (kind, wall, fabric, ps) =>
      '<div class="hang ' + layoutFor(ps.length) + '">' + (ps.length ? hang(layoutFor(ps.length), ps) : '<p class="b-empty small">Pick photos below to hang them here</p>') + '</div>' +
      (window.roomSVG ? window.roomSVG(kind, wall, fabric) : '');

    /* Build your own set */
    const B = { kind: "sofa", wall: "#3c4350", photos: [], filter: "All" };
    const WALLS = ["#3c4350", "#ece6dc", "#e9d8cc", "#c9cfbf", "#e7ddd0", "#d9dde0", "#2f3b34", "#b9a48a"];
    const FABRIC = { sofa: "#d8cbb6", sideboard: null, armchair: "#8e9a78" };
    const bRoom = $("#b-room");
    // To scale: the sofa is ~84" wide, so 1cqw of room width is ~1.47".
    const IN = 1 / 1.47;
    const FRAMES = [[8, 10, 5, 7], [11, 14, 8, 10], [16, 20, 11, 14], [18, 24, 13, 19]]; // frame W,H and print W,H (inches, portrait)
    function scaledFrame(p, j) {
      const [fw, fh, pw, ph] = FRAMES[j];
      const v = p.h > p.w;
      const W = (v ? fw : fh) * IN, H = (v ? fh : fw) * IN;
      const PW = (v ? pw : ph) * IN, PH = (v ? ph : pw) * IN;
      const ar = p.w / p.h;
      let iw = PW, ih = PW / ar;
      if (ih > PH) { ih = PH; iw = PH * ar; }
      const b = Math.max(0.35, H * 0.035);
      return '<div class="frame sized" style="--b:' + b.toFixed(2) + 'cqw;width:' + W.toFixed(2) + 'cqw;height:' + H.toFixed(2) + 'cqw">' +
        '<img src="' + p.thumb + '" alt="' + p.caption + '" style="width:' + iw.toFixed(2) + 'cqw;height:' + ih.toFixed(2) + 'cqw"></div>';
    }
    function scaledHang(ps, j) {
      const f = p => scaledFrame(p, j);
      if (ps.length === 4) return '<div class="col">' + f(ps[0]) + f(ps[2]) + '</div><div class="col">' + f(ps[1]) + f(ps[3]) + '</div>';
      if (ps.length === 5) return '<div class="rows"><div class="r">' + ps.slice(0, 3).map(f).join("") + '</div><div class="r">' + ps.slice(3).map(f).join("") + '</div></div>';
      return ps.map(f).join("");
    }
    function drawBuilder() {
      if (!bRoom) return;
      const ps = B.photos.map(byNo).filter(Boolean);
      const j = +$('#b-size input:checked').value;
      bRoom.style.setProperty("--wallc", B.wall);
      bRoom.innerHTML = '<div class="hang scaled">' + (ps.length ? scaledHang(ps, j) : '<p class="b-empty small">Pick photos below to hang them here</p>') + '</div>' +
        (window.roomSVG ? window.roomSVG(B.kind, B.wall, FABRIC[B.kind]) : '');
      $("#b-scale").textContent = ps.length ? "Shown to scale: " + window.PRINT_SIZES[j].label + " prints in " + FRAMES[j][0] + "×" + FRAMES[j][1] + "\" frames over an 84\" sofa" : "";
      $("#b-count").innerHTML = "Your set &#9656; " + ps.length + " / 5 prints";
      $("#b-grid").querySelectorAll(".b-item").forEach(el => {
        const k = B.photos.indexOf(el.dataset.no);
        el.classList.toggle("picked", k >= 0);
        el.querySelector("b").textContent = k >= 0 ? k + 1 : "";
      });
      const sizes = window.PRINT_SIZES, up = window.SIGNED_UPCHARGE || 0;
      const s = sizes[+$('#b-size input:checked').value];
      const signed = $('#b-sign input:checked').value === "1";
      const total = ps.length * (s.price + (signed ? up : 0));
      $("#b-total").textContent = "$" + total;
      $("#b-ship").textContent = ps.length ? shipText(s) : "";
      $("#b-give").textContent = ps.length ? donateText(s, signed, ps.length) : "\u2665 Every print donates to cancer research";
      const subj = "Set order: photos " + B.photos.join(", ") + " (" + s.label + ", " + (signed ? "signed" : "unsigned") + ")";
      const btn = $("#b-order");
      btn.href = ps.length ? "mailto:" + window.PRINT_ORDER_EMAIL + "?subject=" + encodeURIComponent(subj) : "#";
      btn.classList.toggle("disabled", !ps.length);
    }
    if (bRoom) {
      $("#b-size").innerHTML = window.PRINT_SIZES.map((s, j) => '<label><input type="radio" name="bs" value="' + j + '"' + (j === 1 ? " checked" : "") + '><span>' + s.label + ' &middot; $' + s.price + '</span></label>').join("");
      $("#b-sign").querySelector('input[value="1"]').nextElementSibling.textContent = "Signed +$" + (window.SIGNED_UPCHARGE || 0) + " each";
      $("#b-wall").innerHTML = WALLS.map((c, i) => '<button style="--c:' + c + '" data-c="' + c + '" aria-label="Wall colour ' + (i + 1) + '"' + (i === 0 ? ' class="on"' : '') + '></button>').join("");
      $("#b-wall").addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        B.wall = b.dataset.c;
        $("#b-wall").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
        drawBuilder();
      });
      $("#b-kind").addEventListener("change", e => { B.kind = e.target.value; drawBuilder(); });
      $("#b-size").addEventListener("change", drawBuilder);
      $("#b-sign").addEventListener("change", drawBuilder);
      $("#b-clear").addEventListener("click", () => { B.photos = []; drawBuilder(); });
      $("#b-order").addEventListener("click", e => { if (!B.photos.length) e.preventDefault(); });
      const cats = ["All", ...(window.CATEGORY_ORDER || [])];
      const bf = $("#b-filters");
      bf.innerHTML = cats.map(c => '<button class="chip' + (c === "All" ? " active" : "") + '" data-c="' + c + '">' + c + '</button>').join("");
      const grid = $("#b-grid");
      grid.innerHTML = PHOTOS.map(p => {
        const no = p.src.match(/(\d+)\.jpg$/)[1];
        return '<button class="b-item" data-no="' + no + '" data-cat="' + p.category + '"><img src="' + p.thumb + '" alt="' + p.caption + '" loading="lazy"><b></b></button>';
      }).join("");
      bf.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        bf.querySelectorAll(".chip").forEach(x => x.classList.toggle("active", x === b));
        grid.querySelectorAll(".b-item").forEach(el => { el.hidden = b.dataset.c !== "All" && el.dataset.cat !== b.dataset.c; });
      });
      grid.addEventListener("click", e => {
        const el = e.target.closest(".b-item"); if (!el) return;
        const no = el.dataset.no, k = B.photos.indexOf(no);
        if (k >= 0) B.photos.splice(k, 1);
        else if (B.photos.length < 5) B.photos.push(no);
        else { el.classList.add("nope"); setTimeout(() => el.classList.remove("nope"), 400); return; }
        drawBuilder();
      });
      drawBuilder();
    }

    window.SETS.forEach((s, k) => {
      const ps = s.photos.map(byNo).filter(Boolean);
      const sec = document.createElement("section");
      sec.className = "set";
      sec.innerHTML =
        '<div class="set-head"><span class="small edge-label">Set ' + String(k + 1).padStart(2, "0") + ' &#9656; ' + ps.length + ' prints</span>' +
          '<h2>' + s.title + '</h2></div>' +
        '<div class="strip still"><div class="room" style="--wallc:' + s.wall + '">' +
          '<div class="hang ' + s.layout + '">' + hang(s.layout, ps) + '</div>' +
          (window.roomSVG ? window.roomSVG(s.furniture, s.wall, s.fabric) : '') +
        '</div></div>' +
        '<div class="set-foot"><p class="small">' + s.photos.length + ' framed prints</p>' +
          '<button class="btn">Start from this set</button></div>';
      sec.querySelector(".set-foot .btn").addEventListener("click", () => {
        if (!bRoom) return;
        B.photos = s.photos.slice(0, 5); B.kind = s.furniture; B.wall = s.wall;
        const r = $('#b-kind input[value="' + s.furniture + '"]'); if (r) r.checked = true;
        $("#b-wall").querySelectorAll("button").forEach(x => x.classList.toggle("on", x.dataset.c === s.wall));
        drawBuilder();
        $("#builder").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      });
      setsEl.appendChild(sec);
    });
    const finish = $(".finish");
    if (finish) finish.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      finish.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === b));
      document.body.dataset.frame = b.dataset.frame;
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
