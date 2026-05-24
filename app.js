const products = [
  {
    id: "kanom-chan",
    name: "ขนมชั้นใบเตย",
    category: "thai",
    price: 55,
    image: "./assets/kanom-chan.svg",
    description: "เนื้อนุ่ม หอมใบเตยแท้ แพ็ก 6 ชิ้นพอดีทาน"
  },
  {
    id: "mango-sticky",
    name: "ข้าวเหนียวมะม่วง",
    category: "thai",
    price: 89,
    image: "./assets/mango-sticky.svg",
    description: "มะม่วงสุกหวาน ข้าวเหนียวมูนกะทิสด"
  },
  {
    id: "thai-tea-cake",
    name: "เค้กชาไทย",
    category: "bakery",
    price: 75,
    image: "./assets/thai-tea-cake.svg",
    description: "เค้กนุ่มครีมชาไทย หวานกำลังดี"
  },
  {
    id: "coconut-tart",
    name: "ทาร์ตมะพร้าว",
    category: "bakery",
    price: 69,
    image: "./assets/coconut-tart.svg",
    description: "แป้งทาร์ตกรอบ ไส้มะพร้าวอ่อนเต็มคำ"
  },
  {
    id: "butterfly-pea",
    name: "อัญชันมะนาว",
    category: "drink",
    price: 45,
    image: "./assets/butterfly-pea.svg",
    description: "สดชื่น เปรี้ยวหวาน หอมอัญชัน"
  },
  {
    id: "milk-tea",
    name: "นมสดบราวน์ชูการ์",
    category: "drink",
    price: 59,
    image: "./assets/milk-tea.svg",
    description: "นมสดหอมมัน ซอสบราวน์ชูการ์เคี่ยวเอง"
  }
];

const cart = new Map();
let currentFilter = "all";

const productGrid = document.querySelector("[data-products]");
const cartLists = [
  document.querySelector("[data-cart-list]"),
  document.querySelector("[data-cart-list-drawer]")
];
const cartCount = document.querySelector("[data-cart-count]");
const subtotalEl = document.querySelector("[data-subtotal]");
const deliveryEl = document.querySelector("[data-delivery]");
const totalEl = document.querySelector("[data-total]");
const drawer = document.querySelector("[data-cart-drawer]");
const form = document.querySelector("[data-order-form]");
const statusEl = document.querySelector("[data-form-status]");

function money(value) {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0
  }).format(value);
}

function renderProducts() {
  const visibleProducts = products.filter((product) => {
    return currentFilter === "all" || product.category === currentFilter;
  });

  productGrid.innerHTML = visibleProducts.map((product) => {
    const qty = cart.get(product.id)?.qty || 0;

    return `
      <article class="product-card">
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" />
        </div>
        <div class="product-body">
          <div class="product-title">
            <h3>${product.name}</h3>
            <span class="price">${money(product.price)}</span>
          </div>
          <p>${product.description}</p>
          <div class="add-row">
            <div class="qty" aria-label="จำนวน ${product.name}">
              <button type="button" data-decrease="${product.id}" aria-label="ลดจำนวน ${product.name}">−</button>
              <span>${qty}</span>
              <button type="button" data-increase="${product.id}" aria-label="เพิ่มจำนวน ${product.name}">+</button>
            </div>
            <button class="button primary" type="button" data-add="${product.id}">เพิ่ม</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderCart() {
  const items = Array.from(cart.values());
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = subtotal >= 250 || subtotal === 0 ? 0 : 35;
  const count = items.reduce((sum, item) => sum + item.qty, 0);

  cartCount.textContent = count;
  subtotalEl.textContent = money(subtotal);
  deliveryEl.textContent = money(delivery);
  totalEl.textContent = money(subtotal + delivery);

  const html = items.length
    ? items.map((item) => `
        <article class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <h3>${item.name}</h3>
            <p>${item.qty} × ${money(item.price)}</p>
          </div>
          <button class="remove" type="button" data-remove="${item.id}" aria-label="ลบ ${item.name}">ลบ</button>
        </article>
      `).join("")
    : `<p class="empty-cart">ยังไม่มีสินค้าในตะกร้า</p>`;

  cartLists.forEach((list) => {
    list.innerHTML = html;
  });
}

function changeQty(id, amount) {
  const product = products.find((item) => item.id === id);
  const current = cart.get(id)?.qty || 0;
  const next = Math.max(0, current + amount);

  if (!next) {
    cart.delete(id);
  } else {
    cart.set(id, { ...product, qty: next });
  }

  renderProducts();
  renderCart();
}

document.addEventListener("click", (event) => {
  const target = event.target;
  const actionTarget = target.closest("[data-add], [data-increase], [data-decrease], [data-remove], [data-open-cart], [data-close-cart], [data-filter]");

  if (!actionTarget) return;

  const addId = actionTarget.dataset.add;
  const increaseId = actionTarget.dataset.increase;
  const decreaseId = actionTarget.dataset.decrease;
  const removeId = actionTarget.dataset.remove;

  if (addId) changeQty(addId, 1);
  if (increaseId) changeQty(increaseId, 1);
  if (decreaseId) changeQty(decreaseId, -1);
  if (removeId) changeQty(removeId, -999);

  if (actionTarget.matches("[data-open-cart]")) {
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }

  if (actionTarget.matches("[data-close-cart]")) {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }

  if (actionTarget.matches("[data-filter]")) {
    currentFilter = actionTarget.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((button) => {
      button.classList.toggle("active", button.dataset.filter === currentFilter);
    });
    renderProducts();
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!cart.size) {
    statusEl.textContent = "กรุณาเลือกขนมก่อนส่งคำสั่งซื้อ";
    return;
  }

  const data = new FormData(form);
  const orderNo = `KW${Date.now().toString().slice(-6)}`;
  const name = data.get("name");

  statusEl.textContent = `รับคำสั่งซื้อ ${orderNo} แล้ว ขอบคุณคุณ${name} ร้านจะติดต่อกลับเพื่อยืนยันเวลา`;
  cart.clear();
  form.reset();
  renderProducts();
  renderCart();
});

renderProducts();
renderCart();
