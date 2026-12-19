(function () {
  const photos = window.PHOTOS || [];
  const gallery = document.getElementById("gallery");
  const filters = document.querySelector(".filters");
  let visible = photos.slice();
  let current = 0;

  // Filters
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
    visible.forEach((p, i) => {
      const fig = document.createElement("figure");
      fig.className = "tile";
      fig.tabIndex = 0;
      const n = String(photos.indexOf(p) + 1).padStart(2, "0");
      fig.innerHTML = `
        <div class="img-wrap"><img src="${p.thumb || p.src}" alt="${p.caption}" loading="lazy" decoding="async"${p.w ? ` width="${p.w}" height="${p.h}"` : ""}></div>
        <figcaption class="mono"><span><b>${n}</b> &nbsp;${p.caption}</span><span>${p.category}</span></figcaption>`;
      fig.addEventListener("click", () => open(i));
      fig.addEventListener("keydown", e => { if (e.key === "Enter") open(i); });
      gallery.appendChild(fig);
    });
    observe();
  }

  // Reveal on scroll
  function observe() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    gallery.querySelectorAll(".tile").forEach(t => io.observe(t));
  }

  // Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbCap = document.getElementById("lb-cap");
  function open(i) { current = i; show(); lb.hidden = false; document.body.style.overflow = "hidden"; }
  function close() { lb.hidden = true; document.body.style.overflow = ""; }
  function show() {
    const p = visible[current];
    lbImg.src = p.src; lbImg.alt = p.caption; lbCap.textContent = `${String(photos.indexOf(p) + 1).padStart(2, "0")} — ${p.caption} · ${p.category}`;
  }
  function step(d) { current = (current + d + visible.length) % visible.length; show(); }
  lb.querySelector(".lb-close").addEventListener("click", close);
  lb.querySelector(".lb-prev").addEventListener("click", () => step(-1));
  lb.querySelector(".lb-next").addEventListener("click", () => step(1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  // Contact form (placeholder: opens the visitor's mail app)
  const form = document.getElementById("contact-form");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const d = new FormData(form);
    const body = encodeURIComponent(`${d.get("message")}\n\n${d.get("name")} (${d.get("email")})`);
    window.location.href = `mailto:hello@example.com?subject=${encodeURIComponent("Hello from the website")}&body=${body}`;
    document.getElementById("form-note").textContent = "Thanks! Your mail app should open now.";
  });


  // Prints shop
  const shop = document.getElementById("shop");
  const prints = window.PRINTS || [];
  const SIZES = window.PRINT_SIZES || [];
  const UP = window.SIGNED_UPCHARGE || 0;
  prints.forEach((pr, i) => {
    const sizes = pr.sizes || SIZES;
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

  // Instagram
  const ig = (window.INSTAGRAM || "").replace(/^@/, "");
  document.querySelectorAll(".ig-link").forEach(l => {
    if (!ig) { l.style.display = "none"; return; }
    l.href = `https://www.instagram.com/${ig}/`;
    if (l.classList.contains("ig-handle")) l.textContent = `@${ig}`;
  });

  document.getElementById("year").textContent = new Date().getFullYear();
  render("All");
})();
