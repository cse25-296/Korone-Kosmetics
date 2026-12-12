const bagButton = document.querySelector(".bag-button");
const bagPanel = document.querySelector("#bagPanel");
const bagBackdrop = document.querySelector(".bag-backdrop");
const bagCount = document.querySelector(".bag-count");
const bagPanelCount = document.querySelector(".bag-panel-count");
const bagItems = document.querySelector(".bag-items");
const bagSubtotal = document.querySelector(".bag-subtotal strong");
const whatsappOrderLink = document.querySelector(".whatsapp-order");
const bag = new Map();
const businessWhatsAppUrl = "https://wa.me/26778680396";
const products = {
  duo: {
    name: "The Scalp Reset Duo",
    detail: "Deep Cleansing Hair Mask + Scalp Spray",
    price: 250,
    image: "assets/mask-spray-lakeside.jpeg"
  }
};

function updateBag() {
  const quantity = Array.from(bag.values()).reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Array.from(bag.values()).reduce((sum, item) => sum + item.quantity * item.price, 0);
  bagCount.textContent = String(quantity);
  bagCount.setAttribute("aria-label", `${quantity} ${quantity === 1 ? "item" : "items"}`);
  bagPanelCount.textContent = `(${quantity})`;
  bagSubtotal.textContent = `Pula ${subtotal}`;
  const orderLines = Array.from(bag.entries()).map(([id, item]) => {
    return `${item.quantity} × ${products[id].name} — Pula ${item.quantity * item.price}`;
  });
  const message = `Hi Korone Kosmetics! I'd like to order:\n${orderLines.join("\n")}\nItems subtotal: Pula ${subtotal}\nPlease confirm availability, delivery or collection, any delivery fee, and payment method.`;
  whatsappOrderLink.href = quantity > 0
    ? `${businessWhatsAppUrl}?text=${encodeURIComponent(message)}`
    : businessWhatsAppUrl;
  whatsappOrderLink.setAttribute("aria-disabled", String(quantity === 0));
  whatsappOrderLink.tabIndex = quantity === 0 ? -1 : 0;

  if (quantity === 0) {
    bagItems.innerHTML = '<p class="bag-empty">Your bag is waiting for a little wash-day love.</p>';
    return;
  }

  bagItems.innerHTML = Array.from(bag.entries()).map(([id, item]) => {
    const product = products[id];
    return `
      <article class="bag-item">
        <img src="${product.image}" alt="">
        <div>
          <h3>${product.name}</h3>
          <p>${product.detail}</p>
          <div class="bag-quantity" aria-label="Quantity">
            <button type="button" data-quantity="${id}" data-change="-1" aria-label="Remove one ${product.name}">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="${id}" data-change="1" aria-label="Add one ${product.name}">+</button>
          </div>
        </div>
        <strong>Pula ${product.price * item.quantity}</strong>
      </article>`;
  }).join("");
}

function setBagOpen(open) {
  bagPanel.classList.toggle("is-open", open);
  bagPanel.setAttribute("aria-hidden", String(!open));
  bagBackdrop.hidden = !open;
  bagButton.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("bag-open", open);
  bagPanel.inert = !open;
  if (open) bagPanel.querySelector(".bag-close").focus();
  else bagButton.focus();
}

document.querySelectorAll("[data-add-to-bag]").forEach((button) => {
  button.addEventListener("click", () => {
    const id = button.dataset.addToBag;
    const current = bag.get(id);
    bag.set(id, { quantity: current ? current.quantity + 1 : 1, price: products[id].price });
    updateBag();
    setBagOpen(true);
  });
});

bagItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity]");
  if (!button) return;
  const id = button.dataset.quantity;
  const change = Number(button.dataset.change);
  const current = bag.get(id);
  if (!current) return;
  const quantity = current.quantity + change;
  if (quantity < 1) bag.delete(id);
  else bag.set(id, { ...current, quantity });
  updateBag();
});

bagButton.addEventListener("click", () => setBagOpen(true));
document.querySelector(".bag-close").addEventListener("click", () => setBagOpen(false));
bagBackdrop.addEventListener("click", () => setBagOpen(false));
whatsappOrderLink.addEventListener("click", (event) => {
  if (whatsappOrderLink.getAttribute("aria-disabled") === "true") event.preventDefault();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Tab" && bagPanel.classList.contains("is-open")) {
    const focusable = Array.from(bagPanel.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    } else if (!bagPanel.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  }
  if (event.key === "Escape" && bagPanel.classList.contains("is-open")) setBagOpen(false);
});

updateBag();
