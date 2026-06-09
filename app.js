const products = [
  { id: 1, name: "Rajčata keříková", category: "Ovoce a zelenina", unit: "500 g", price: 59, emoji: "🍅", badge: "Sezónní" },
  { id: 2, name: "Křupavá jablka Gala", category: "Ovoce a zelenina", unit: "1 kg", price: 49, emoji: "🍎", badge: "České" },
  { id: 3, name: "Farmářský kváskový chléb", category: "Pečivo", unit: "650 g", price: 79, emoji: "🥖", badge: "Bestseller" },
  { id: 4, name: "Bílé selské jogurty", category: "Mléčné", unit: "4 × 150 g", price: 68, emoji: "🥛", badge: "Novinka", badgeClass: "new" },
  { id: 5, name: "Máslový croissant", category: "Pečivo", unit: "2 ks", price: 52, emoji: "🥐" },
  { id: 6, name: "Vejce z volného chovu", category: "Mléčné", unit: "10 ks", price: 89, emoji: "🥚", badge: "Farmářské" },
  { id: 7, name: "Těstoviny tagliatelle", category: "Spíž", unit: "500 g", price: 64, emoji: "🍝" },
  { id: 8, name: "Med květový", category: "Spíž", unit: "450 g", price: 139, emoji: "🍯", badge: "České" }
];

let selectedCategory = "all";
let cart = JSON.parse(localStorage.getItem("dobroty-cart") || "{}");

const grid = document.querySelector("#productGrid");
const emptyState = document.querySelector("#emptyState");
const searchInput = document.querySelector("#searchInput");
const cartDrawer = document.querySelector(".cart-drawer");
const overlay = document.querySelector(".overlay");
const toast = document.querySelector(".toast");

function formatPrice(price) {
  return `${price.toLocaleString("cs-CZ")} Kč`;
}

function renderProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase("cs");
  const filtered = products.filter((product) => {
    const inCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesQuery = product.name.toLocaleLowerCase("cs").includes(query);
    return inCategory && matchesQuery;
  });

  grid.innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-visual">
        ${product.badge ? `<span class="product-badge ${product.badgeClass || ""}">${product.badge}</span>` : ""}
        <span class="product-emoji" role="img" aria-label="${product.name}">${product.emoji}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <span class="product-unit">${product.unit}</span>
        <div class="product-bottom">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-button" data-id="${product.id}" aria-label="Přidat ${product.name} do košíku">+</button>
        </div>
      </div>
    </article>
  `).join("");

  emptyState.style.display = filtered.length ? "none" : "block";
}

function renderCart() {
  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  const cartItems = document.querySelector(".cart-items");
  const cartEmpty = document.querySelector(".cart-empty");
  const cartFooter = document.querySelector(".cart-footer");
  let total = 0;
  let count = 0;

  cartItems.innerHTML = entries.map(([id, quantity]) => {
    const product = products.find((item) => item.id === Number(id));
    total += product.price * quantity;
    count += quantity;
    return `
      <div class="cart-item">
        <span class="cart-item-emoji">${product.emoji}</span>
        <div><h4>${product.name}</h4><p>${formatPrice(product.price)} · ${product.unit}</p></div>
        <div class="quantity">
          <button data-action="decrease" data-id="${id}" aria-label="Odebrat kus">−</button>
          <span>${quantity}</span>
          <button data-action="increase" data-id="${id}" aria-label="Přidat kus">+</button>
        </div>
      </div>
    `;
  }).join("");

  document.querySelector(".cart-count").textContent = count;
  document.querySelector(".cart-total strong").textContent = formatPrice(total);
  cartEmpty.style.display = entries.length ? "none" : "block";
  cartFooter.style.display = entries.length ? "block" : "none";
  localStorage.setItem("dobroty-cart", JSON.stringify(cart));
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  toast.classList.add("show");
  window.clearTimeout(window.toastTimer);
  window.toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1600);
}

function setCartOpen(open) {
  cartDrawer.classList.toggle("open", open);
  overlay.classList.toggle("show", open);
  cartDrawer.setAttribute("aria-hidden", String(!open));
  document.body.style.overflow = open ? "hidden" : "";
}

document.querySelector(".category-tabs").addEventListener("click", (event) => {
  const button = event.target.closest(".category-tab");
  if (!button) return;
  document.querySelectorAll(".category-tab").forEach((tab) => tab.classList.remove("active"));
  button.classList.add("active");
  selectedCategory = button.dataset.category;
  renderProducts();
});

grid.addEventListener("click", (event) => {
  const button = event.target.closest(".add-button");
  if (button) addToCart(button.dataset.id);
});

document.querySelector(".cart-items").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const id = button.dataset.id;
  cart[id] = button.dataset.action === "increase" ? (cart[id] || 0) + 1 : (cart[id] || 0) - 1;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
});

searchInput.addEventListener("input", renderProducts);
document.querySelector(".search-toggle").addEventListener("click", () => {
  document.querySelector("#produkty").scrollIntoView({ behavior: "smooth" });
  window.setTimeout(() => searchInput.focus(), 500);
});
document.querySelector(".cart-button").addEventListener("click", () => setCartOpen(true));
document.querySelector(".close-cart").addEventListener("click", () => setCartOpen(false));
overlay.addEventListener("click", () => setCartOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setCartOpen(false);
});
document.querySelector(".checkout-button").addEventListener("click", () => {
  alert("Děkujeme! Ukázková objednávka je připravena.");
});

renderProducts();
renderCart();
