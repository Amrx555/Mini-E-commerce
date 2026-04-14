const products = [
  { id:1,  name:"iPhone 14",    price:1000, cat:"Phones",      emoji:"📱", rating:4.8, reviews:312, isNew:false },
  { id:2,  name:"Samsung S23",  price:900,  cat:"Phones",      emoji:"📲", rating:4.7, reviews:245, isNew:false },
  { id:3,  name:"AirPods Pro",  price:250,  cat:"Audio",       emoji:"🎧", rating:4.9, reviews:890, isNew:false },
  { id:4,  name:"Keyboard",     price:50,   cat:"Accessories", emoji:"⌨️", rating:4.3, reviews:128, isNew:false },
  { id:5,  name:"Mouse",        price:30,   cat:"Accessories", emoji:"🖱️", rating:4.4, reviews:97,  isNew:false },
  { id:6,  name:"MacBook Air",  price:1200, cat:"Laptops",     emoji:"💻", rating:4.9, reviews:670, isNew:true  },
  { id:7,  name:"iPad Pro",     price:800,  cat:"Tablets",     emoji:"📓", rating:4.7, reviews:415, isNew:false },
  { id:8,  name:"Smart Watch",  price:350,  cat:"Wearables",   emoji:"⌚", rating:4.6, reviews:310, isNew:true  },
  { id:9,  name:"USB-C Hub",    price:45,   cat:"Accessories", emoji:"🔌", rating:4.2, reviews:62,  isNew:false },
  { id:10, name:"4K Monitor",   price:450,  cat:"Displays",    emoji:"🖥️", rating:4.8, reviews:198, isNew:true  },
];

const CATEGORIES = ["All", ...new Set(products.map(p => p.cat))];
let activeCategory = "All";
let wishlist = JSON.parse(localStorage.getItem("wishlist_luxe")) || [];
let cart     = JSON.parse(localStorage.getItem("cart_luxe"))     || [];

/* ── STARS ── */
function stars(r) {
  const full = Math.floor(r), half = r % 1 >= .5 ? 1 : 0, empty = 5 - full - half;
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(empty);
}

/* ── FILTERS ── */
function renderFilters() {
  document.getElementById("filters").innerHTML = CATEGORIES.map(c =>
    `<button class="filter-btn ${activeCategory === c ? "active" : ""}"
      onclick="setCategory('${c}')">${c}</button>`
  ).join("");
}

function setCategory(c) {
  activeCategory = c;
  renderFilters();
  renderProducts();
}

/* ── PRODUCTS ── */
function renderProducts() {
  const q    = document.getElementById("search").value.toLowerCase().trim();
  const sort = document.getElementById("sortSelect").value;

  let list = products.filter(p =>
    (activeCategory === "All" || p.cat === activeCategory) &&
    (p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q))
  );

  if (sort === "price-asc")  list.sort((a,b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a,b) => b.price - a.price);
  if (sort === "rating")     list.sort((a,b) => b.rating - a.rating);

  document.getElementById("productCount").textContent =
    list.length + " item" + (list.length !== 1 ? "s" : "");

  const container = document.getElementById("products");

  if (!list.length) {
    container.innerHTML = `
      <div class="empty">
        <div class="empty-icon">🔍</div>
        <p>No products found. Try a different search.</p>
      </div>`;
    return;
  }

  container.innerHTML = list.map((p, i) => {
    const wished = wishlist.includes(p.id);
    return `
      <div class="card" style="animation-delay:${i * .04}s">
        <div class="card-emoji">
          ${p.emoji}
          ${p.isNew ? '<span class="badge-new">New</span>' : ""}
          <button class="wish-btn ${wished ? "active" : ""}"
            onclick="toggleWish(${p.id})">${wished ? "❤️" : "🤍"}</button>
        </div>
        <div class="card-body">
          <div class="card-cat">${p.cat}</div>
          <div class="card-name">${p.name}</div>
          <div class="card-stars">
            ${stars(p.rating)}
            <span style="color:var(--muted);font-size:.72rem">(${p.reviews})</span>
          </div>
          <div class="card-footer">
            <div class="card-price">$${p.price}</div>
            <button class="add-btn" onclick="addToCart(${p.id})">+ Add</button>
          </div>
        </div>
      </div>`;
  }).join("");
}

/* ── WISHLIST ── */
function toggleWish(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(w => w !== id);
    toast("Removed from wishlist", "warn");
  } else {
    wishlist.push(id);
    toast("Added to wishlist ❤️");
  }
  localStorage.setItem("wishlist_luxe", JSON.stringify(wishlist));
  document.getElementById("wishlistCount").textContent = "🤍 " + wishlist.length;
  renderProducts();
}

/* ── CART ── */
function addToCart(id) {
  const p  = products.find(x => x.id === id);
  const ex = cart.find(c => c.id === id);
  if (ex) ex.qty++;
  else cart.push({ ...p, qty: 1 });
  saveCart();
  updateCartUI();
  toast(`${p.emoji} ${p.name} added to cart`);
}

function changeQty(id, delta) {
  const item = cart.find(c => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
  saveCart();
  updateCartUI();
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  saveCart();
  updateCartUI();
}

function clearCart() {
  if (!cart.length) return;
  cart = [];
  saveCart();
  updateCartUI();
  toast("Cart cleared", "warn");
}

function saveCart() {
  localStorage.setItem("cart_luxe", JSON.stringify(cart));
}

/* ── CART UI ── */
function updateCartUI() {
  const totalItems = cart.reduce((s, c) => s + c.qty, 0);
  const subtotal   = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const shipping   = subtotal > 0 && subtotal < 100 ? 9.99 : 0;
  const grand      = subtotal + shipping;

  document.getElementById("cartCount").textContent  = totalItems;
  document.getElementById("subtotal").textContent   = "$" + subtotal.toFixed(2);
  document.getElementById("shipping").textContent   = shipping > 0 ? "$" + shipping.toFixed(2) : "Free";
  document.getElementById("total").textContent      = "$" + grand.toFixed(2);
  document.getElementById("checkoutBtn").disabled   = cart.length === 0;

  const el = document.getElementById("cartItems");

  if (!cart.length) {
    el.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <p>Your cart is empty.<br/>Add some products!</p>
      </div>`;
    return;
  }

  el.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="ci-emoji">${item.emoji}</div>
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-price">$${(item.price * item.qty).toFixed(2)}</div>
      </div>
      <div class="qty-ctrl">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, +1)">+</button>
      </div>
      <button class="ci-del" onclick="removeFromCart(${item.id})">🗑</button>
    </div>`).join("");
}

/* ── CART PANEL ── */
function openCart() {
  document.getElementById("cartPanel").classList.add("open");
  document.getElementById("cartOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeCart() {
  document.getElementById("cartPanel").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("open");
  document.body.style.overflow = "";
}

/* ── CHECKOUT ── */
function checkout() {
  toast("🎉 Order placed! Thank you for shopping at LUXE.");
  cart = [];
  saveCart();
  updateCartUI();
  closeCart();
}

/* ── TOAST ── */
function toast(msg, type = "") {
  const el = document.createElement("div");
  el.className = "toast" + (type ? " " + type : "");
  el.textContent = msg;
  document.getElementById("toast-container").appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

/* ── INIT ── */
renderFilters();
renderProducts();
updateCartUI();
document.getElementById("wishlistCount").textContent = "🤍 " + wishlist.length;