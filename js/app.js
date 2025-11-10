(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k, d) {
      try {
        return JSON.parse(localStorage.getItem(k)) ?? d;
      } catch {
        return d;
      }
    },
    set(k, v) {
      localStorage.setItem(k, JSON.stringify(v));
    },
  };

  // Product catalog with more attributes and stock
  const products = [
    {
      id: 1,
      name: "Aviator S1",
      price: 24999,
      tag: "New",
      cat: "Sport",
      wr: 10,
      mv: "Automatic",
      rating: 4.4,
      stock: 7,
      desc: "Bold indices, pilot bezel, sapphire glass.",
      specs: ["42mm", "10ATM", "Automatic"],
    },
    {
      id: 2,
      name: "Classic D2",
      price: 19499,
      tag: "Bestseller",
      cat: "Dress",
      wr: 3,
      mv: "Quartz",
      rating: 4.6,
      stock: 12,
      desc: "Slim profile, dauphine hands, leather strap.",
      specs: ["38mm", "3ATM", "Quartz"],
    },
    {
      id: 3,
      name: "Sport Chrono X",
      price: 27990,
      tag: "Limited",
      cat: "Sport",
      wr: 20,
      mv: "Quartz",
      rating: 4.2,
      stock: 0,
      desc: "200m WR, chronograph subdials.",
      specs: ["44mm", "20ATM", "Quartz"],
    },
    {
      id: 4,
      name: "Diver Pro",
      price: 23990,
      tag: "New",
      cat: "Diver",
      wr: 20,
      mv: "Automatic",
      rating: 4.5,
      stock: 3,
      desc: "Ceramic bezel, lumed markers.",
      specs: ["41mm", "20ATM", "Automatic"],
    },
    {
      id: 5,
      name: "Urban Quartz",
      price: 15990,
      tag: "Bestseller",
      cat: "Minimal",
      wr: 5,
      mv: "Quartz",
      rating: 4.1,
      stock: 20,
      desc: "Minimal dial, quick-release strap.",
      specs: ["40mm", "5ATM", "Quartz"],
    },
    {
      id: 6,
      name: "Heritage Auto",
      price: 32990,
      tag: "Limited",
      cat: "Dress",
      wr: 5,
      mv: "Manual",
      rating: 4.8,
      stock: 5,
      desc: "Hand-wound calibre, domed crystal.",
      specs: ["39mm", "5ATM", "Manual"],
    },
    {
      id: 7,
      name: "Field Titan",
      price: 21990,
      tag: "New",
      cat: "Field",
      wr: 10,
      mv: "Automatic",
      rating: 4.3,
      stock: 8,
      desc: "Titanium case, legible numerals.",
      specs: ["40mm", "10ATM", "Automatic"],
    },
    {
      id: 8,
      name: "Minimal Mono",
      price: 13990,
      tag: "Bestseller",
      cat: "Minimal",
      wr: 3,
      mv: "Quartz",
      rating: 4.0,
      stock: 15,
      desc: "Monochrome palette, ultra-thin.",
      specs: ["37mm", "3ATM", "Quartz"],
    },
    {
      id: 9,
      name: "GMT Voyager",
      price: 28990,
      tag: "Limited",
      cat: "Field",
      wr: 10,
      mv: "Automatic",
      rating: 4.7,
      stock: 4,
      desc: "Dual-time bezel, red GMT hand.",
      specs: ["41mm", "10ATM", "Automatic"],
    },
  ];

  // Theme
  const themeBtn = $("#themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      document.documentElement.classList.toggle("light");
      store.set(
        "theme",
        document.documentElement.classList.contains("light") ? "light" : "dark"
      );
    });
    if (store.get("theme") === "light") {
      document.documentElement.classList.add("light");
    }
  }

  // Active nav
  $$(".navlinks a").forEach((a) => {
    if (
      location.pathname.endsWith(a.getAttribute("href")) ||
      (location.pathname.endsWith("/") &&
        a.getAttribute("href") === "index.html")
    ) {
      a.classList.add("active");
    }
  });

  // Toast
  function toast(msg) {
    const t =
      $("#toast") ||
      (() => {
        const d = document.createElement("div");
        d.id = "toast";
        d.className = "toast";
        document.body.appendChild(d);
        return d;
      })();
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 1700);
  }

  // Money
  const money = (n) => "₹" + n.toLocaleString("en-IN");

  // Cart helpers
  function cartItems() {
    return store.get("cart", []);
  }
  function setCart(c) {
    store.set("cart", c);
    updateCartBadge();
  }
  function updateCartBadge() {
    const c = cartItems().reduce((n, i) => n + i.qty, 0);
    const badge = $("#cartCount");
    if (badge) badge.textContent = c;
  }
  updateCartBadge();

  // Wishlist & Compare
  function wish() {
    return store.get("wishlist", []);
  }
  function setWish(v) {
    store.set("wishlist", v);
  }
  function compare() {
    return store.get("compare", []);
  }
  function setCompare(v) {
    store.set("compare", v.slice(0, 3));
  } // limit 3

  // Recently viewed
  function addRecent(id) {
    let r = store.get("recent", []);
    r = [id, ...r.filter((x) => x !== id)].slice(0, 5);
    store.set("recent", r);
  }

  // Ratings & Reviews
  function getReviews(id) {
    return store.get("reviews_" + id, []);
  }
  function addReview(id, stars, text) {
    const r = getReviews(id);
    r.unshift({ stars, text, ts: Date.now() });
    store.set("reviews_" + id, r);
    // update product avg rating
    const p = products.find((x) => x.id === id);
    const avg = r.reduce((n, i) => n + i.stars, 0) / r.length;
    p.rating = Math.round(avg * 10) / 10;
  }

  // Stock helpers
  function updateStockOnOrder(items) {
    items.forEach((i) => {
      const p = products.find((x) => x.id === i.id);
      if (p) p.stock = Math.max(0, p.stock - i.qty);
    });
    store.set(
      "stockSnapshot",
      products.map((p) => ({ id: p.id, stock: p.stock }))
    );
  }
  // restore stock snapshot on load if exists
  const snapshot = store.get("stockSnapshot", null);
  if (snapshot) {
    snapshot.forEach((s) => {
      const p = products.find((x) => x.id === s.id);
      if (p) p.stock = s.stock;
    });
  }

  // Card UI
  function card(p) {
    const low =
      p.stock > 0 && p.stock <= 3 ? '<span class="low">Low stock</span>' : "";
    const oos = p.stock === 0 ? "oos" : "";
    return `
    <article class="card ${oos}" data-id="${p.id}">
      <div class="card-media"><img src="assets/watch.svg" alt="${
        p.name
      }"/></div>
      <div class="card-body">
        <div class="card-title">${p.name}</div>
        <div class="card-sub">${p.desc} ${low}</div>
        <div class="price-row">
          <span class="price">${money(p.price)}</span>
          <span class="pill">${p.tag}</span>
        </div>
        <div class="stars" aria-label="Rating ${p.rating}">${"★★★★★"
      .split("")
      .map(
        (s, i) =>
          `<span class="star">${
            i < Math.round(p.rating) - 1 ? "★" : "☆"
          }</span>`
      )
      .join("")}</div>
        <div class="actions">
          <button class="btn" data-detail="${p.id}">Details</button>
          <button class="btn" data-wish="${p.id}">❤</button>
          <button class="btn" data-compare="${p.id}">⇄</button>
          <button class="btn" data-add="${p.id}" ${
      p.stock === 0 ? "disabled" : ""
    }>Add</button>
          <button class="btn primary" data-buy="${p.id}" ${
      p.stock === 0 ? "disabled" : ""
    }>Buy Now</button>
        </div>
      </div>
    </article>`;
  }

  // Modal for details + reviews
  function mountModal() {
    const el = document.createElement("div");
    el.className = "modal";
    el.id = "modal";
    el.innerHTML = `
    <div class="modal-card">
      <div class="modal-head"><div id="mTitle"></div><button class="close" id="mClose">✕</button></div>
      <div class="modal-body">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start">
          <img id="mImg" src="assets/watch.svg" alt="" style="width:100%"/>
          <div>
            <div id="mPrice" style="font-weight:800;font-size:20px"></div>
            <div id="mStock" class="muted" style="margin:6px 0"></div>
            <div id="mSpecs"></div>
            <div style="display:flex;gap:10px;margin-top:8px">
              <button id="mAdd" class="btn">Add to Cart</button>
              <button id="mBuy" class="btn primary">Buy Now</button>
            </div>
            <div style="margin-top:12px">
              <strong>Leave a review</strong>
              <div class="stars" id="revStars">${"★★★★★"
                .split("")
                .map((_, i) => `<span data-s="${i + 1}" class="star">☆</span>`)
                .join("")}</div>
              <textarea id="revText" class="input" rows="3" placeholder="What did you like?"></textarea>
              <button id="revSubmit" class="btn">Submit</button>
            </div>
          </div>
        </div>
        <h4 style="margin-top:12px">Reviews</h4>
        <div id="mReviews"></div>
      </div>
    </div>`;
    document.body.appendChild(el);
    $("#mClose").addEventListener("click", () => el.classList.remove("open"));
    el.addEventListener("click", (e) => {
      if (e.target === el) el.classList.remove("open");
    });
    return el;
  }
  let modal = null;

  function openDetail(id) {
    if (!modal) modal = mountModal();
    const p = products.find((x) => x.id === id);
    if (!p) return;
    $("#mTitle", modal).textContent = p.name;
    $("#mPrice", modal).textContent = money(p.price);
    $("#mStock", modal).textContent =
      p.stock === 0
        ? "Out of stock"
        : p.stock <= 3
        ? "Low stock"
        : "In stock: " + p.stock;
    $("#mSpecs", modal).innerHTML =
      '<ul style="padding-left:18px;margin:8px 0">' +
      p.specs.map((s) => `<li>${s}</li>`).join("") +
      "</ul>";
    $("#mAdd", modal).onclick = () => addToCart(p.id, 1);
    $("#mBuy", modal).onclick = () => buyNow(p.id);
    // Reviews
    function renderReviews() {
      const r = getReviews(id);
      $("#mReviews", modal).innerHTML = r.length
        ? r.map((rv) => `<p>⭐ ${rv.stars} — ${rv.text}</p>`).join("")
        : '<p class="muted">No reviews yet.</p>';
    }
    renderReviews();
    let chosen = 5;
    $("#revStars", modal).addEventListener(
      "click",
      (e) => {
        const s = e.target.getAttribute("data-s");
        if (!s) return;
        chosen = +s;
        $$("#revStars .star", modal).forEach(
          (el, i) => (el.textContent = i < chosen ? "★" : "☆")
        );
      },
      { once: true }
    );
    $("#revSubmit", modal).onclick = () => {
      const text = $("#revText", modal).value.trim();
      if (!text) return toast("Write a review first");
      addReview(id, chosen, text);
      $("#revText", modal).value = "";
      toast("Review added");
      openDetail(id);
    };
    modal.classList.add("open");
    addRecent(id);
  }

  // Add / Buy / Wish / Compare
  function addToCart(id, qty = 1) {
    const p = products.find((x) => x.id === id);
    if (!p || p.stock === 0) return;
    const c = cartItems();
    const row = c.find((x) => x.id === id);
    if (row) row.qty += qty;
    else c.push({ id, qty });
    setCart(c);
    toast(p.name + " added to cart");
  }
  function buyNow(id) {
    store.set("buynow", { id, qty: 1 });
    location.href = "checkout.html";
  }
  function toggleWish(id) {
    let w = wish();
    w = w.includes(id) ? w.filter((x) => x !== id) : [id, ...w];
    setWish(w);
    toast(w.includes(id) ? "Added to wishlist" : "Removed from wishlist");
  }
  function toggleCompare(id) {
    let cmp = compare();
    if (cmp.includes(id)) cmp = cmp.filter((x) => x !== id);
    else if (cmp.length < 3) cmp.push(id);
    setCompare(cmp);
    toast("Compare: " + cmp.length + "/3");
  }

  // Home
  const featuredGrid = $("#featuredGrid");
  if (featuredGrid) {
    const featured = [products[0], products[5], products[8]];
    featuredGrid.innerHTML = featured.map(card).join("");
  }
  const recentGrid = $("#recentGrid");
  if (recentGrid) {
    const r = store.get("recent", []);
    const list = r
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean);
    recentGrid.innerHTML = list.length
      ? list.map(card).join("")
      : '<p class="muted">No recent items.</p>';
  }

  // Collection
  const collectionGrid = $("#collectionGrid");
  if (collectionGrid) {
    collectionGrid.innerHTML = products.slice(0, 6).map(card).join("");
  }

  // Watches with filters + pagination
  const watchGrid = $("#watchGrid");
  if (watchGrid) {
    const search = $("#searchInput"),
      cat = $("#categoryFilter"),
      mv = $("#movementFilter"),
      wr = $("#wrFilter"),
      sortSel = $("#sortSelect"),
      price = $("#priceRange"),
      pout = $("#priceOut");
    const page = { cur: 1, size: 6 };
    function apply() {
      let list = products.filter((p) => p.price <= +price.value);
      const q = (search.value || "").toLowerCase();
      if (q)
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
        );
      if (cat.value) list = list.filter((p) => p.cat === cat.value);
      if (mv.value) list = list.filter((p) => p.mv === mv.value);
      if (wr.value) list = list.filter((p) => p.wr === +wr.value);
      switch (sortSel.value) {
        case "priceLow":
          list.sort((a, b) => a.price - b.price);
          break;
        case "priceHigh":
          list.sort((a, b) => b.price - a.price);
          break;
        case "rating":
          list.sort((a, b) => b.rating - a.rating);
          break;
        default:
          break;
      }
      // pagination
      const total = list.length;
      const pages = Math.max(1, Math.ceil(total / page.size));
      page.cur = Math.min(page.cur, pages);
      const start = (page.cur - 1) * page.size;
      const end = start + page.size;
      watchGrid.innerHTML = list.slice(start, end).map(card).join("");
      // pagination UI
      const pag = $("#pagination");
      pag.innerHTML = "";
      for (let i = 1; i <= pages; i++) {
        const b = document.createElement("button");
        b.className = "btn";
        b.textContent = i;
        if (i === page.cur) b.className += " primary";
        b.addEventListener("click", () => {
          page.cur = i;
          apply();
        });
        pag.appendChild(b);
      }
    }
    [search, cat, mv, wr, sortSel].forEach((el) =>
      el.addEventListener("input", () => {
        page.cur = 1;
        apply();
      })
    );
    price.addEventListener("input", () => {
      pout.textContent = "₹" + (+price.value).toLocaleString("en-IN");
      page.cur = 1;
      apply();
    });
    apply();
  }

  // Wishlist page
  const wishlistGrid = $("#wishlistGrid");
  if (wishlistGrid) {
    const w = wish();
    const list = w
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean);
    wishlistGrid.innerHTML = list.length
      ? list.map(card).join("")
      : '<p class="muted">No items yet.</p>';
  }

  // Compare page
  const compareTable = $("#compareTable");
  if (compareTable) {
    const cmp = compare()
      .map((id) => products.find((p) => p.id === id))
      .filter(Boolean);
    if (!cmp.length)
      compareTable.innerHTML =
        '<tr><td class="muted">No items selected. Go to Watches and click ⇄</td></tr>';
    else {
      compareTable.innerHTML = `
        <tr><th>Spec</th>${cmp.map((p) => `<th>${p.name}</th>`).join("")}</tr>
        <tr><td>Price</td>${cmp
          .map((p) => `<td>${money(p.price)}</td>`)
          .join("")}</tr>
        <tr><td>Category</td>${cmp
          .map((p) => `<td>${p.cat}</td>`)
          .join("")}</tr>
        <tr><td>Movement</td>${cmp.map((p) => `<td>${p.mv}</td>`).join("")}</tr>
        <tr><td>Water Resistance</td>${cmp
          .map((p) => `<td>${p.wr} ATM</td>`)
          .join("")}</tr>
        <tr><td>Rating</td>${cmp
          .map((p) => `<td>${p.rating}</td>`)
          .join("")}</tr>
        <tr><td>Stock</td>${cmp.map((p) => `<td>${p.stock}</td>`).join("")}</tr>
      `;
    }
  }

  // Global clicks (delegate)
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      addToCart(+add.dataset.add);
    }
    const det = e.target.closest("[data-detail]");
    if (det) {
      openDetail(+det.dataset.detail);
    }
    const buy = e.target.closest("[data-buy]");
    if (buy) {
      buyNow(+buy.dataset.buy);
    }
    const wh = e.target.closest("[data-wish]");
    if (wh) {
      toggleWish(+wh.dataset.wish);
    }
    const cp = e.target.closest("[data-compare]");
    if (cp) {
      toggleCompare(+cp.dataset.compare);
    }
  });

  // Cart page
  const cartTable = $("#cartTable");
  if (cartTable) {
    function renderCart() {
      const c = cartItems();
      $("#cartEmpty").style.display = c.length ? "none" : "block";
      $("#cartArea").style.display = c.length ? "block" : "none";
      if (!c.length) return;
      cartTable.innerHTML = `
        <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th><th></th></tr>
        ${c
          .map((row) => {
            const p = products.find((x) => x.id === row.id);
            const line = p.price * row.qty;
            return `<tr>
            <td>${p.name}</td>
            <td><input data-qty="${
              p.id
            }" class="input" type="number" min="1" value="${
              row.qty
            }" style="width:80px"/></td>
            <td>${money(p.price)}</td>
            <td>${money(line)}</td>
            <td><button class="btn" data-remove="${p.id}">Remove</button></td>
          </tr>`;
          })
          .join("")}
      `;
    }
    renderCart();
    document.addEventListener("input", (e) => {
      const q = e.target.closest("[data-qty]");
      if (q) {
        const id = +q.dataset.qty;
        const val = Math.max(1, parseInt(q.value || "1", 10));
        const c = cartItems();
        const row = c.find((x) => x.id === id);
        if (row) {
          row.qty = val;
          setCart(c);
          renderCart();
        }
      }
    });
    document.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-remove]");
      if (rm) {
        const id = +rm.dataset.remove;
        setCart(cartItems().filter((x) => x.id !== id));
        renderCart();
      }
    });
    $("#applyCoupon")?.addEventListener("click", () => {
      const code = ($("#coupon")?.value || "").trim().toUpperCase();
      let coupon = null;
      if (code === "SOVI10") {
        coupon = { code, off: 10, min: 0 };
      }
      if (code === "FEST20") {
        coupon = { code, off: 20, min: 25000 };
      }
      if (!coupon) {
        store.set("coupon", null);
        toast("Invalid coupon");
        return;
      }
      store.set("coupon", coupon);
      toast(`Applied ${coupon.off}% off`);
    });
  }

  // Checkout
  const summaryTable = $("#summaryTable");
  if (summaryTable) {
    const buynow = store.get("buynow", null);
    let items = [];
    if (buynow) {
      const p = products.find((x) => x.id === buynow.id);
      if (p)
        items.push({ id: p.id, name: p.name, price: p.price, qty: buynow.qty });
    } else {
      const c = cartItems();
      items = c.map((r) => {
        const p = products.find((x) => x.id === r.id);
        return { id: p.id, name: p.name, price: p.price, qty: r.qty };
      });
    }
    const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
    const coupon = store.get("coupon", null);
    const discount =
      coupon && subtotal >= coupon.min
        ? Math.round(subtotal * (coupon.off / 100))
        : 0;
    const gst = Math.round((subtotal - discount) * 0.18);
    const shipping = subtotal - discount >= 25000 ? 0 : 199;
    const codRestricted = subtotal - discount + gst + shipping > 50000;

    summaryTable.innerHTML = `
      <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
      ${items
        .map(
          (i) =>
            `<tr><td>${i.name}</td><td>${i.qty}</td><td>${money(
              i.price
            )}</td><td>${money(i.price * i.qty)}</td></tr>`
        )
        .join("")}
      <tr><td colspan="3" style="text-align:right">Subtotal</td><td>${money(
        subtotal
      )}</td></tr>
      <tr><td colspan="3" style="text-align:right">Discount</td><td>- ${money(
        discount
      )}</td></tr>
      <tr><td colspan="3" style="text-align:right">GST (18%)</td><td>${money(
        gst
      )}</td></tr>
      <tr><td colspan="3" style="text-align:right">Shipping</td><td>${
        shipping ? money(shipping) : "FREE"
      }</td></tr>
      <tr><td colspan="3" style="text-align:right;font-weight:800">Total</td><td><strong>${money(
        subtotal - discount + gst + shipping
      )}</strong></td></tr>
    `;

    // Payment fields
    const pay = $("#pay");
    const payFields = $("#payFields");
    function luhn(val) {
      const s = val.replace(/\s+/g, "");
      let sum = 0,
        dbl = false;
      for (let i = s.length - 1; i >= 0; i--) {
        let d = +s[i];
        if (dbl) {
          d *= 2;
          if (d > 9) d -= 9;
        }
        sum += d;
        dbl = !dbl;
      }
      return sum % 10 === 0;
    }
    function renderPayFields() {
      payFields.innerHTML = "";
      if (pay.value === "UPI") {
        payFields.innerHTML = `<input id="upiId" class="input" placeholder="UPI ID (name@bank)"/>`;
      } else if (pay.value === "CARD") {
        payFields.innerHTML = `<div class="form-grid">
          <div class="col-6"><input id="cardNum" class="input" placeholder="Card Number"/></div>
          <div class="col-4"><input id="cardExp" class="input" placeholder="MM/YY"/></div>
          <div class="col-4"><input id="cardCvv" class="input" placeholder="CVV"/></div>
        </div>`;
      } else if (pay.value === "COD") {
        payFields.innerHTML = codRestricted
          ? `<div class="muted">COD unavailable for orders over ₹50,000.</div>`
          : `<div class="muted">COD selected.</div>`;
      }
    }
    pay.addEventListener("change", renderPayFields);
    renderPayFields();

    $("#placeOrder")?.addEventListener("click", () => {
      const name = $("#name").value.trim(),
        phone = $("#phone").value.trim(),
        addr = $("#addr").value.trim(),
        city = $("#city").value.trim(),
        pin = $("#pin").value.trim();
      if (!name || !phone || !addr || !city || !pin) {
        toast("Please fill all details");
        return;
      }
      if (pay.value === "UPI") {
        const upi = $("#upiId").value.trim();
        if (!/^[\w.\-]{2,}@[A-Za-z]{2,}$/.test(upi)) {
          toast("Enter valid UPI ID");
          return;
        }
      } else if (pay.value === "CARD") {
        const num = $("#cardNum").value.replace(/\s+/g, "");
        const exp = $("#cardExp").value.trim();
        const cvv = $("#cardCvv").value.trim();
        if (!luhn(num)) {
          toast("Invalid card number");
          return;
        }
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) {
          toast("Invalid expiry");
          return;
        }
        if (!/^\d{3,4}$/.test(cvv)) {
          toast("Invalid CVV");
          return;
        }
      } else if (pay.value === "COD" && codRestricted) {
        toast("COD not allowed for this total");
        return;
      }

      const orderId =
        "SW" +
        Math.floor(Math.random() * 1e9)
          .toString()
          .padStart(9, "0");
      const order = {
        orderId,
        name,
        phone,
        addr,
        city,
        pin,
        pay: pay.value,
        items,
        subtotal,
        discount,
        gst,
        shipping,
        total: subtotal - discount + gst + shipping,
        ts: Date.now(),
      };
      store.set("lastOrder", order);
      const all = store.get("orders", []);
      all.unshift(order);
      store.set("orders", all);
      // stock + clear
      updateStockOnOrder(items.map((i) => ({ id: i.id, qty: i.qty })));
      store.set("cart", []);
      store.set("buynow", null);
      location.href = "order.html";
    });
  }

  // Order confirmation: QR-like + invoice
  const orderInfo = $("#orderInfo");
  if (orderInfo) {
    const o = store.get("lastOrder", null);
    if (!o) {
      orderInfo.innerHTML = "<p>No recent order.</p>";
    } else {
      orderInfo.innerHTML = `
        <p><strong>Order ID:</strong> ${o.orderId}</p>
        <p><strong>Name:</strong> ${o.name}</p>
        <p><strong>Address:</strong> ${o.addr}, ${o.city} - ${o.pin}</p>
        <p><strong>Payment:</strong> ${o.pay}</p>
        <table class="table" style="margin-top:10px">
          <tr><th>Item</th><th>Qty</th><th>Total</th></tr>
          ${o.items
            .map(
              (i) =>
                `<tr><td>${i.name}</td><td>${i.qty}</td><td>${money(
                  i.price * i.qty
                )}</td></tr>`
            )
            .join("")}
          <tr><td colspan="2" style="text-align:right">Subtotal</td><td>${money(
            o.subtotal
          )}</td></tr>
          <tr><td colspan="2" style="text-align:right">Discount</td><td>- ${money(
            o.discount
          )}</td></tr>
          <tr><td colspan="2" style="text-align:right">GST</td><td>${money(
            o.gst
          )}</td></tr>
          <tr><td colspan="2" style="text-align:right">Shipping</td><td>${
            o.shipping ? money(o.shipping) : "FREE"
          }</td></tr>
          <tr><td colspan="2" style="text-align:right"><strong>Total</strong></td><td><strong>${money(
            o.total
          )}</strong></td></tr>
        </table>
      `;
      $("#printReceipt")?.addEventListener("click", (e) => {
        e.preventDefault();
        window.print();
      });
      $("#downloadInvoice")?.addEventListener("click", (e) => {
        e.preventDefault();
        const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice ${
          o.orderId
        }</title></head>
        <body><h1>Invoice</h1><pre>${JSON.stringify(
          o,
          null,
          2
        )}</pre></body></html>`;
        const blob = new Blob([html], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Invoice_${o.orderId}.html`;
        a.click();
        URL.revokeObjectURL(url);
      });
      // QR-like
      const cv = $("#qr");
      if (cv) {
        const ctx = cv.getContext("2d");
        ctx.fillStyle = getComputedStyle(
          document.documentElement
        ).getPropertyValue("--surface");
        ctx.fillRect(0, 0, cv.width, cv.height);
        const seed = o.orderId
          .split("")
          .reduce((n, ch) => n + ch.charCodeAt(0), 0);
        function rnd() {
          let x = Math.sin(seed++) * 10000;
          return x - Math.floor(x);
        }
        for (let y = 0; y < 14; y++) {
          for (let x = 0; x < 14; x++) {
            if (rnd() > 0.5) {
              ctx.fillStyle = "#111";
              ctx.fillRect(x * 10 + 2, y * 10 + 2, 8, 8);
            }
          }
        }
      }
    }
  }

  // Orders history
  const ordersTable = $("#ordersTable");
  if (ordersTable) {
    const list = store.get("orders", []);
    ordersTable.innerHTML = list.length
      ? `
      <tr><th>Order ID</th><th>Date</th><th>Total</th><th>Payment</th></tr>
      ${list
        .map(
          (o) =>
            `<tr><td>${o.orderId}</td><td>${new Date(
              o.ts
            ).toLocaleString()}</td><td>${money(o.total)}</td><td>${
              o.pay
            }</td></tr>`
        )
        .join("")}
    `
      : '<tr><td class="muted">No past orders.</td></tr>';
  }

  // Delegation for cards
  document.addEventListener("click", (e) => {
    const target = e.target;
    if (
      target.matches(
        "[data-detail], [data-add], [data-buy], [data-wish], [data-compare]"
      )
    )
      return; // handled earlier
  });
})();
