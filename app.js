(function () {
  const $ = s => document.querySelector(s);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Breathing mosaic (home page) ---------------- */
  const gallery = $("#gallery");
  const filters = $(".filters");
  const photos = window.PHOTOS || [];
  let visible = [];
  let tiles = [];

  // Tile sizes in grid cells (cells are square), by orientation and prominence.
  const SIZES = {
    land: { 1: [3, 2], 2: [4, 3], 3: [6, 4] },
    port: { 1: [2, 3], 2: [3, 4], 3: [4, 6] },
    sq:   { 1: [2, 2], 2: [3, 3], 3: [5, 5] }
  };
  // Narrow screens (6 columns): photos are either half width or full width.
  const SIZES_NARROW = {
    land: { 1: [3, 2], 2: [3, 2], 3: [6, 4] },
    port: { 1: [3, 4], 2: [3, 4], 3: [6, 9] },
    sq:   { 1: [3, 3], 2: [3, 3], 3: [6, 6] }
  };
  const shape = p => {
    const r = (p.w || 3) / (p.h || 2);
    return r > 1.15 ? "land" : r < 0.87 ? "port" : "sq";
  };
  const cols = () => parseInt(getComputedStyle(gallery).getPropertyValue("--cols")) || 12;

  function applySize(t) {
    const C = cols();
    let [w, h] = (C <= 6 ? SIZES_NARROW : SIZES)[t.shape][t.level];
    if (w > C) { h = Math.max(1, Math.round(h * C / w)); w = C; }
    t.el.style.gridColumn = `span ${w}`;
    t.el.style.gridRow = `span ${h}`;
    t.el.classList.toggle("is-hero", t.level === 3);
  }

  // Deterministic starting mix: roughly 1 in 9 large, 1 in 4 medium.
  function startLevel(i) {
    const x = Math.sin(i * 12.9898) * 43758.5453;
    const r = x - Math.floor(x);
    return i % 9 === 0 ? 3 : r < 0.28 ? 2 : 1;
  }

  if (gallery && photos.length) {
    const seen = [...new Set(photos.map(p => p.category))];
    const order = window.CATEGORY_ORDER || seen;
    const cats = ["All", ...order.filter(c => seen.includes(c)), ...seen.filter(c => !order.includes(c))];
    cats.forEach((c, i) => {
      const b = document.createElement("button");
      b.className = "chip" + (i === 0 ? " active" : "");
      b.textContent = c;
      b.setAttribute("role", "tab");
      b.addEventListener("click", () => {
        filters.querySelectorAll(".chip").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
        render(c);
      });
      filters.appendChild(b);
    });

    function render(cat) {
      visible = cat === "All" ? photos.slice() : photos.filter(p => p.category === cat);
      gallery.innerHTML = "";
      tiles = visible.map((p, i) => {
        const el = document.createElement("figure");
        el.className = "tile";
        el.tabIndex = 0;
        el.innerHTML = `<img src="${p.thumb || p.src}" alt="${p.caption}" loading="lazy" decoding="async">
          <figcaption class="mono">${p.caption}</figcaption>`;
        el.addEventListener("click", () => openLb(i));
        el.addEventListener("keydown", e => { if (e.key === "Enter") openLb(i); });
        gallery.appendChild(el);
        const t = { el, p, shape: shape(p), level: startLevel(i) };
        applySize(t);
        return t;
      });
    }
    render("All");

    let lastCols = cols();
    window.addEventListener("resize", () => {
      const c = cols();
      if (c !== lastCols) { lastCols = c; tiles.forEach(applySize); }
    });

    // --- Breathing: every few seconds one photo grows to the spotlight
    // and the previous one relaxes back, with a smooth (FLIP) reflow.
    const inView = el => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight;
    };
    const nearView = el => {
      const r = el.getBoundingClientRect();
      return r.bottom > -innerHeight * 0.5 && r.top < innerHeight * 1.5;
    };

    function flip(change) {
      const moving = tiles.filter(t => nearView(t.el));
      const before = new Map(moving.map(t => [t, t.el.getBoundingClientRect()]));
      change();
      moving.forEach(t => {
        const a = before.get(t), b = t.el.getBoundingClientRect();
        if (!b.width || !b.height) return;
        const dx = a.left - b.left, dy = a.top - b.top;
        const sx = a.width / b.width, sy = a.height / b.height;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < .01 && Math.abs(sy - 1) < .01) return;
        t.el.animate(
          [{ transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
           { transformOrigin: "0 0", transform: "none" }],
          { duration: 1400, easing: "cubic-bezier(.45, 0, .2, 1)" }
        );
      });
    }

    let paused = false;
    gallery.addEventListener("pointerenter", () => { paused = true; });
    gallery.addEventListener("pointerleave", () => { paused = false; });
    gallery.addEventListener("focusin", () => { paused = true; });
    gallery.addEventListener("focusout", () => { paused = false; });

    function breathe() {
      if (paused || document.hidden || !lb.hidden || tiles.length < 4) return;
      const onScreen = tiles.filter(t => inView(t.el));
      if (onScreen.length < 3) return;
      const heroes = onScreen.filter(t => t.level === 3);
      const calm = onScreen.filter(t => t.level < 3);
      const grow = calm[Math.floor(Math.random() * calm.length)];
      const shrink = heroes.length ? heroes[Math.floor(Math.random() * heroes.length)] : null;
      flip(() => {
        if (shrink) { shrink.level = Math.random() < .5 ? 2 : 1; applySize(shrink); }
        if (grow) { grow.level = 3; applySize(grow); }
        // Occasionally nudge a small photo up to medium so the rhythm keeps shifting.
        const smalls = onScreen.filter(t => t.level === 1 && t !== shrink);
        const mids = onScreen.filter(t => t.level === 2 && t !== grow && t !== shrink);
        if (smalls.length && mids.length && Math.random() < .6) {
          const up = smalls[Math.floor(Math.random() * smalls.length)];
          const down = mids[Math.floor(Math.random() * mids.length)];
          up.level = 2; down.level = 1; applySize(up); applySize(down);
        }
      });
    }
    if (!reduceMotion) setInterval(breathe, 3800);
  }

  /* ---------------- Lightbox ---------------- */
  const lb = $("#lightbox") || { hidden: true };
  let current = 0;
  function showLb() {
    const p = visible[current];
    $("#lb-img").src = p.src; $("#lb-img").alt = p.caption;
    $("#lb-cap").textContent = `${p.caption} · ${p.category}`;
  }
  function openLb(i) { current = i; showLb(); lb.hidden = false; document.body.style.overflow = "hidden"; }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; }
  function step(d) { current = (current + d + visible.length) % visible.length; showLb(); }
  if (lb.querySelector) {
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

  /* ---------------- Contact form (about page) ---------------- */
  const form = $("#contact-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const d = new FormData(form);
      const body = encodeURIComponent(`${d.get("message")}\n\n${d.get("name")} (${d.get("email")})`);
      window.location.href = `mailto:${window.PRINT_ORDER_EMAIL || "hello@example.com"}?subject=${encodeURIComponent("Hello from the website")}&body=${body}`;
      $("#form-note").textContent = "Thanks! Your mail app should open now.";
    });
  }

  /* ---------------- Prints shop (prints page) ---------------- */
  const shop = $("#shop");
  if (shop) {
    const prints = window.PRINTS || [];
    const SIZES_P = window.PRINT_SIZES || [];
    const UP = window.SIGNED_UPCHARGE || 0;
    prints.forEach((pr, i) => {
      const sizes = pr.sizes || SIZES_P;
      const card = document.createElement("article");
      card.className = "print-card";
      const opts = sizes.map((s, j) => `<option value="${j}">${s.label} &mdash; $${s.price}</option>`).join("");
      card.innerHTML = `
        <div class="print-img"><img src="${pr.img}" alt="${pr.title}" loading="lazy"><span class="price-tag mono">From $${Math.min(...sizes.map(s => s.price))}</span></div>
        <div class="print-body">
          <h3>${pr.title}</h3>
          <p class="edition mono">${pr.edition} &middot; numbered</p>
          <label class="sr-only" for="size-${i}">Size</label>
          <select id="size-${i}">${opts}</select>
          <div class="sign-toggle mono" role="radiogroup" aria-label="Signature">
            <label><input type="radio" name="sign-${i}" value="unsigned" checked><span>Unsigned</span></label>
            <label><input type="radio" name="sign-${i}" value="signed"><span>Signed +$${UP}</span></label>
          </div>
          <div class="print-buy">
            <span class="total"></span>
            <span class="ship mono"></span>
            <a class="btn buy-btn" href="#">Buy print</a>
          </div>
        </div>`;
      const sel = card.querySelector("select");
      const btn = card.querySelector(".buy-btn");
      const total = card.querySelector(".total");
      const update = () => {
        const s = sizes[sel.value];
        const signed = card.querySelector(`input[name="sign-${i}"]:checked`).value === "signed";
        const ship = s.shipping || 0;
        total.textContent = `$${s.price + (signed ? UP : 0)}`;
        card.querySelector(".ship").textContent = ship ? `+ $${ship} shipping` : "";
        const url = s.checkoutUrl && s.checkoutUrl[signed ? "signed" : "unsigned"];
        if (url) { btn.href = url; btn.textContent = "Buy print"; }
        else {
          const what = `${pr.title} (${s.label}, ${signed ? "signed" : "unsigned"}, $${s.price + (signed ? UP : 0) + ship} incl. shipping)`;
          btn.href = `mailto:${window.PRINT_ORDER_EMAIL}?subject=${encodeURIComponent(`Print order: ${what}`)}`;
          btn.textContent = "Order print";
        }
      };
      card.addEventListener("change", update);
      update();
      shop.appendChild(card);
    });
  }

  /* ---------------- Instagram + footer year ---------------- */
  const ig = (window.INSTAGRAM || "").replace(/^@/, "");
  document.querySelectorAll(".ig-link").forEach(l => {
    if (!ig) { l.style.display = "none"; return; }
    l.href = `https://www.instagram.com/${ig}/`;
    if (l.classList.contains("ig-handle")) l.textContent = `@${ig}`;
  });
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();
})();
