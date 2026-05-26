const storageKey = "comanda-qr-demo-v1";

const tables = Array.from({ length: 12 }, (_, index) =>
  String(index + 1).padStart(2, "0"),
);

const menuItems = [
  {
    id: "x-bacon",
    name: "Burger Zé da Lena",
    description: "Burger artesanal, cheddar, bacon, salada e molho da casa.",
    price: 28.9,
    category: "lanches",
    sector: "cozinha",
    image: "assets/gastro-burger.png",
  },
  {
    id: "x-salada",
    name: "Burger Salada",
    description: "Hamburguer, queijo, alface, tomate, milho e batata palha.",
    price: 24.9,
    category: "lanches",
    sector: "cozinha",
    image: "assets/burger.png",
  },
  {
    id: "x-tudo",
    name: "X-Tudo da Casa",
    description: "Hamburguer, queijo, bacon, ovo, presunto, salada e molho.",
    price: 34.9,
    category: "lanches",
    sector: "cozinha",
    image: "assets/gastro-burger.png",
  },
  {
    id: "smash-duplo",
    name: "Smash Duplo",
    description: "Dois burgers prensados, cheddar, cebola e molho especial.",
    price: 31.9,
    category: "lanches",
    sector: "cozinha",
    image: "assets/gastro-burger.png",
  },
  {
    id: "batata",
    name: "Porção de Batata",
    description: "Batata frita crocante com maionese verde e ketchup.",
    price: 32.0,
    category: "porcoes",
    sector: "cozinha",
    image: "assets/batata.png",
  },
  {
    id: "calabresa",
    name: "Contra Filé com Fritas",
    description: "Tiras de contra filé acebolado, fritas e molho da casa.",
    price: 54.9,
    category: "porcoes",
    sector: "cozinha",
    image: "assets/contra-file.png",
  },
  {
    id: "batata-cheddar",
    name: "Batata com Cheddar",
    description: "Batata frita, cheddar cremoso, bacon e cheiro verde.",
    price: 38.0,
    category: "porcoes",
    sector: "cozinha",
    image: "assets/batata-cheddar.png",
  },
  {
    id: "tilapia",
    name: "Isca de Tilápia",
    description: "Tilápia empanada, fritas rústicas, limão e molho tártaro.",
    price: 49.9,
    category: "porcoes",
    sector: "cozinha",
    image: "assets/tilapia.png",
  },
  {
    id: "refrigerante",
    name: "Refrigerante Lata",
    description: "Lata gelada 350 ml. O caixa separa e chama o garcom.",
    price: 7.0,
    category: "bebidas",
    sector: "caixa",
    image: "assets/refrigerante.png",
  },
  {
    id: "agua",
    name: "Agua Mineral",
    description: "Garrafa 500 ml com ou sem gas.",
    price: 5.0,
    category: "bebidas",
    sector: "caixa",
    image: "assets/refrigerante.png",
  },
  {
    id: "suco",
    name: "Suco Natural",
    description: "Copo 400 ml. Sabores disponiveis no caixa.",
    price: 9.0,
    category: "bebidas",
    sector: "caixa",
    image: "assets/refrigerante.png",
  },
  {
    id: "cerveja",
    name: "Cerveja Long Neck",
    description: "Garrafa gelada. O caixa separa e chama o garcom.",
    price: 11.0,
    category: "bebidas",
    sector: "caixa",
    image: "assets/refrigerante.png",
  },
];

const categorySections = [
  {
    key: "lanches",
    label: "Lanches",
    eyebrow: "Mais pedidos",
    description: "Burgers montados na hora no estilo Gastro Bar Zé da Lena.",
  },
  {
    key: "porcoes",
    label: "Porções",
    eyebrow: "Para dividir",
    description: "Porções quentes para dividir na mesa e enviar direto para a cozinha.",
  },
  {
    key: "bebidas",
    label: "Bebidas",
    eyebrow: "Caixa",
    description: "Bebidas entram na comanda e aparecem no painel do caixa.",
  },
];

const state = loadState();
const view = {
  role: "cliente",
  table: tableFromUrl() || "04",
  cashierTable: tableFromUrl() || "04",
  cart: {},
  note: "",
};

const app = document.querySelector("#app");
const toast = document.querySelector("#toast");

render();

function loadState() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    return { sequence: 1, orders: [], tabs: {}, closedTabs: [] };
  }

  try {
    const parsed = JSON.parse(saved);
    return {
      sequence: parsed.sequence || 1,
      orders: parsed.orders || [],
      tabs: parsed.tabs || {},
      closedTabs: parsed.closedTabs || [],
    };
  } catch {
    return { sequence: 1, orders: [], tabs: {}, closedTabs: [] };
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function tableFromUrl() {
  const mesa = new URLSearchParams(window.location.search).get("mesa");
  if (!mesa) return null;
  return String(Number(mesa)).padStart(2, "0");
}

function money(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function timeLabel(value) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function productById(id) {
  return menuItems.find((item) => item.id === id);
}

function activeTab(table) {
  return state.tabs[table] || null;
}

function ensureTab(table) {
  if (!state.tabs[table]) {
    state.tabs[table] = {
      id: `C${String(state.sequence).padStart(4, "0")}`,
      table,
      openedAt: new Date().toISOString(),
      status: "aberta",
      items: [],
    };
    state.sequence += 1;
  }
  return state.tabs[table];
}

function render() {
  app.innerHTML = `
    <section class="shell">
      ${topbar()}
      ${view.role === "cliente" ? customerView() : ""}
      ${view.role === "cozinha" ? kitchenView() : ""}
      ${view.role === "caixa" ? cashierView() : ""}
    </section>
  `;
  bindEvents();
}

function topbar() {
  return `
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark">ZL</div>
        <div>
          <h1 class="brand-title">Gastro Bar Zé da Lena</h1>
          <p class="brand-subtitle">Mesa ${view.table} / lanches, porções e bebidas</p>
        </div>
      </div>
      <nav class="role-switch" aria-label="Areas do sistema">
        ${roleButton("cliente", "Cliente")}
        ${roleButton("cozinha", "Cozinha")}
        ${roleButton("caixa", "Caixa")}
      </nav>
    </header>
  `;
}

function roleButton(role, label) {
  return `
    <button class="role-button ${view.role === role ? "is-active" : ""}" data-role="${role}">
      ${label}
    </button>
  `;
}

function customerView() {
  return `
    <div class="customer-page">
      <section class="menu-hero">
        <div class="hero-copy">
          <span class="hero-eyebrow">Mesa ${view.table}</span>
          <h2>Gastro Bar Zé da Lena</h2>
          <p>Lanches, porções e bebidas em uma única comanda. A cozinha recebe a comida e o caixa recebe as bebidas.</p>
          <div class="hero-actions">
            <button class="primary-button" data-scroll-category="lanches">Ver lanches</button>
            <button class="secondary-button" data-scroll-category="bebidas">Ver bebidas</button>
          </div>
        </div>
        <div class="hero-food">
          <img src="assets/gastro-burger.png" alt="Burger do Gastro Bar Zé da Lena" fetchpriority="high" decoding="async" />
        </div>
        <div class="hero-ticket">
          ${qrTile(view.table)}
          <div>
            <strong>QR da mesa</strong>
            <span>Pedido vinculado a comanda atual</span>
          </div>
        </div>
      </section>

      <div class="table-strip">
        <div class="table-card compact">
          <div>
            <strong>Mesa ${view.table}</strong>
            <span>Simule outro QR escolhendo uma mesa</span>
          </div>
        </div>
        <div class="table-switch" aria-label="Mesas">
          ${tables.map((table) => tableButton(table, view.table, "table")).join("")}
        </div>
      </div>

      <div class="layout customer-layout">
        <main class="main-column menu-sections">
          ${categorySections.map((section) => categoryCarousel(section)).join("")}
        </main>
        <aside class="side-column">
          ${cartPanel()}
        </aside>
      </div>
    </div>
  `;
}

function categoryCarousel(section) {
  const items = menuItems.filter((item) => item.category === section.key);

  return `
    <section class="category-card" id="cat-${section.key}">
      <div class="category-head">
        <div>
          <span class="category-eyebrow">${section.eyebrow}</span>
          <h2>${section.label}</h2>
          <p>${section.description}</p>
        </div>
        <div class="carousel-controls" aria-label="Carrossel de ${section.label}">
          <button class="icon-button" title="Voltar" aria-label="Voltar" data-carousel="${section.key}" data-direction="-1">&#8249;</button>
          <button class="icon-button" title="Avancar" aria-label="Avancar" data-carousel="${section.key}" data-direction="1">&#8250;</button>
        </div>
      </div>
      <div class="carousel-track" data-track="${section.key}">
        ${items.map(menuCard).join("")}
      </div>
    </section>
  `;
}

function tableButton(table, active, dataName) {
  return `
    <button class="table-button ${table === active ? "is-active" : ""}" data-${dataName}="${table}">
      ${table}
    </button>
  `;
}

function qrTile(table) {
  const digits = Number(table);
  const active = new Set([0, 1, 3, 4, 5, 9, 11, 13, 17, 19, 20, 21, 23, 24]);
  if (digits % 2 === 0) active.add(7);
  if (digits % 3 === 0) active.add(16);
  if (digits % 5 === 0) active.add(12);

  return `
    <div class="qr-tile" aria-label="QR da mesa ${table}">
      ${Array.from({ length: 25 }, (_, index) => `<i style="${active.has(index) ? "" : "opacity:0"}"></i>`).join("")}
    </div>
  `;
}

function menuCard(item) {
  const sectorLabel = item.sector === "cozinha" ? "Cozinha" : "Caixa";
  const badgeClass = item.sector === "cozinha" ? "kitchen" : "cash";
  return `
    <article class="item-card">
      <img class="item-photo" src="${item.image}" alt="${item.name}" loading="lazy" decoding="async" />
      <div class="item-body">
        <div class="item-head">
          <h2 class="item-title">${item.name}</h2>
          <span class="price">${money(item.price)}</span>
        </div>
        <p class="item-desc">${item.description}</p>
        <div class="row-top">
          <span class="badge ${badgeClass}">${sectorLabel}</span>
          <button class="primary-button" data-add="${item.id}">Adicionar</button>
        </div>
      </div>
    </article>
  `;
}

function cartPanel() {
  const entries = Object.entries(view.cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ item: productById(id), qty }));
  const total = entries.reduce((sum, row) => sum + row.item.price * row.qty, 0);

  return `
    <section class="cart-panel">
      <h2 class="panel-title">
        Carrinho
        <span class="badge">${entries.length} itens</span>
      </h2>
      <div class="cart-list">
        ${
          entries.length
            ? entries.map(cartRow).join("")
            : `<div class="empty-state">Escolha os itens da mesa ${view.table}</div>`
        }
      </div>
      <textarea class="note-field" data-note placeholder="Observacao do pedido">${view.note}</textarea>
      <div class="total-row">
        <span>Total do pedido</span>
        <span>${money(total)}</span>
      </div>
      <button class="primary-button" data-submit-order>Enviar pedido</button>
    </section>
  `;
}

function cartRow({ item, qty }) {
  return `
    <div class="cart-row">
      <div class="row-top">
        <div>
          <div class="row-name">${item.name}</div>
          <div class="row-meta">${money(item.price)} · ${item.sector === "cozinha" ? "cozinha" : "caixa"}</div>
        </div>
        <div class="qty-control" aria-label="Quantidade de ${item.name}">
          <button data-cart-minus="${item.id}">-</button>
          <span>${qty}</span>
          <button data-cart-plus="${item.id}">+</button>
        </div>
      </div>
    </div>
  `;
}

function kitchenView() {
  const foodOrders = state.orders.filter((order) =>
    order.items.some((item) => item.sector === "cozinha"),
  );

  return `
    <div class="ops-layout">
      <main class="ops-board">
        <div class="section-head">
          <h2>Pedidos da cozinha</h2>
          <button class="secondary-button" data-reset-demo>Limpar demo</button>
        </div>
        ${
          foodOrders.length
            ? foodOrders.map(kitchenTicket).join("")
            : `<div class="empty-state">Nenhum pedido na cozinha</div>`
        }
      </main>
      <aside class="ops-board">
        <div class="section-head">
          <h3>Fila</h3>
          <span class="badge kitchen">${foodOrders.length} pedidos</span>
        </div>
        ${kitchenStats(foodOrders)}
      </aside>
    </div>
  `;
}

function kitchenTicket(order) {
  const items = order.items.filter((item) => item.sector === "cozinha");
  return `
    <article class="ticket-card">
      <div class="ticket-header">
        <div>
          <h3 class="ticket-id">Mesa ${order.table} · ${order.id}</h3>
          <div class="ticket-time">${timeLabel(order.createdAt)}</div>
        </div>
        <span class="status-pill ${statusClass(order.foodStatus)}">${statusLabel(order.foodStatus)}</span>
      </div>
      <div class="ticket-list">
        ${items
          .map(
            (item) => `
              <div class="ticket-row">
                <div class="row-top">
                  <span class="row-name">${item.qty}x ${item.name}</span>
                  <span class="row-meta">${money(item.price * item.qty)}</span>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>
      ${order.note ? `<p class="ticket-note">${order.note}</p>` : ""}
      <div class="row-actions">
        <button class="status-button is-progress" data-food-status="${order.id}:preparo">Em preparo</button>
        <button class="status-button is-ready" data-food-status="${order.id}:pronto">Pronto</button>
        <button class="secondary-button" data-print="${order.id}:cozinha">Imprimir</button>
      </div>
    </article>
  `;
}

function kitchenStats(orders) {
  const counts = orders.reduce(
    (acc, order) => {
      acc[order.foodStatus || "novo"] += 1;
      return acc;
    },
    { novo: 0, preparo: 0, pronto: 0 },
  );

  return `
    <section class="cash-card">
      <div class="row-top"><span>Novos</span><strong>${counts.novo}</strong></div>
      <div class="row-top"><span>Em preparo</span><strong>${counts.preparo}</strong></div>
      <div class="row-top"><span>Prontos</span><strong>${counts.pronto}</strong></div>
    </section>
  `;
}

function cashierView() {
  const beverageOrders = state.orders.filter((order) =>
    order.items.some((item) => item.sector === "caixa"),
  );
  const tab = activeTab(view.cashierTable);

  return `
    <div class="cash-grid">
      <main class="ops-board">
        <div class="section-head">
          <h2>Bebidas no caixa</h2>
          <button class="secondary-button" data-reset-demo>Limpar demo</button>
        </div>
        ${
          beverageOrders.length
            ? beverageOrders.map(beverageTicket).join("")
            : `<div class="empty-state">Nenhuma bebida pendente no caixa</div>`
        }
      </main>
      <aside class="cash-summary">
        <section class="scan-panel">
          <div class="section-head">
            <h3>Fechar comanda</h3>
            ${qrTile(view.cashierTable)}
          </div>
          <div class="table-switch" aria-label="QR escaneado">
            ${tables.map((table) => tableButton(table, view.cashierTable, "cashier-table")).join("")}
          </div>
        </section>
        ${tab ? tabSummary(tab) : `<div class="empty-state">Mesa ${view.cashierTable} sem comanda aberta</div>`}
        ${historyPanel()}
      </aside>
    </div>
  `;
}

function beverageTicket(order) {
  const items = order.items.filter((item) => item.sector === "caixa");
  return `
    <article class="cash-card">
      <div class="ticket-header">
        <div>
          <h3 class="ticket-id">Mesa ${order.table} · ${order.id}</h3>
          <div class="ticket-time">${timeLabel(order.createdAt)}</div>
        </div>
        <span class="status-pill ${statusClass(order.cashStatus)}">${statusLabel(order.cashStatus)}</span>
      </div>
      <div class="cash-list">
        ${items
          .map(
            (item) => `
              <div class="cash-row">
                <div class="row-top">
                  <span class="row-name">${item.qty}x ${item.name}</span>
                  <span class="row-meta">${money(item.price * item.qty)}</span>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>
      <div class="row-actions">
        <button class="status-button is-ready" data-cash-status="${order.id}:entregue">Marcar entregue</button>
        <button class="secondary-button" data-print="${order.id}:caixa">Imprimir</button>
      </div>
    </article>
  `;
}

function tabSummary(tab) {
  const subtotal = tab.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const service = Number((subtotal * 0.1).toFixed(2));
  const total = subtotal + service;

  return `
    <section class="cash-card">
      <div class="section-head">
        <h3>Mesa ${tab.table}</h3>
        <span class="status-pill">${tab.id}</span>
      </div>
      <div class="cash-list">
        ${tab.items
          .map(
            (item) => `
              <div class="cash-row">
                <div class="row-top">
                  <div>
                    <div class="row-name">${item.qty}x ${item.name}</div>
                    <div class="row-meta">${item.sector === "cozinha" ? "cozinha" : "caixa"}</div>
                  </div>
                  <strong>${money(item.price * item.qty)}</strong>
                </div>
              </div>
            `,
          )
          .join("")}
      </div>
      <div class="total-row"><span>Subtotal</span><span>${money(subtotal)}</span></div>
      <div class="total-row"><span>Servico 10%</span><span>${money(service)}</span></div>
      <div class="total-row"><span>Total</span><span>${money(total)}</span></div>
      <div class="payment-buttons">
        <button class="danger-button" data-close-tab="${tab.table}:Dinheiro">Dinheiro</button>
        <button class="danger-button" data-close-tab="${tab.table}:Cartao">Cartao</button>
        <button class="danger-button" data-close-tab="${tab.table}:Pix">Pix</button>
      </div>
      <button class="secondary-button" data-print-tab="${tab.table}">Pre-conta</button>
    </section>
  `;
}

function historyPanel() {
  return `
    <section class="cash-card">
      <div class="section-head">
        <h3>Historico</h3>
        <span class="badge">${state.closedTabs.length}</span>
      </div>
      <div class="history-list">
        ${
          state.closedTabs.length
            ? state.closedTabs
                .slice(0, 4)
                .map(
                  (tab) => `
                    <div class="history-row">
                      <strong>Mesa ${tab.table} · ${money(tab.total)}</strong>
                      <span>${tab.paymentMethod} · ${timeLabel(tab.closedAt)}</span>
                    </div>
                  `,
                )
                .join("")
            : `<div class="empty-state">Nenhuma comanda fechada</div>`
        }
      </div>
    </section>
  `;
}

function statusClass(status) {
  return (
    {
      novo: "new",
      preparo: "progress",
      pronto: "ready",
      pendente: "new",
      entregue: "delivered",
      fechada: "closed",
    }[status] || "new"
  );
}

function statusLabel(status) {
  return (
    {
      novo: "Novo",
      preparo: "Em preparo",
      pronto: "Pronto",
      pendente: "Pendente",
      entregue: "Entregue",
      fechada: "Fechada",
    }[status] || "Novo"
  );
}

function bindEvents() {
  document.querySelectorAll("[data-role]").forEach((button) => {
    button.addEventListener("click", () => {
      view.role = button.dataset.role;
      render();
    });
  });

  document.querySelectorAll("[data-table]").forEach((button) => {
    button.addEventListener("click", () => {
      view.table = button.dataset.table;
      view.cashierTable = button.dataset.table;
      render();
    });
  });

  document.querySelectorAll("[data-cashier-table]").forEach((button) => {
    button.addEventListener("click", () => {
      view.cashierTable = button.dataset.cashierTable;
      render();
    });
  });

  document.querySelectorAll("[data-scroll-category]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.querySelector(`#cat-${button.dataset.scrollCategory}`);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.querySelectorAll("[data-carousel]").forEach((button) => {
    button.addEventListener("click", () => {
      const track = document.querySelector(`[data-track="${button.dataset.carousel}"]`);
      if (!track) return;
      const direction = Number(button.dataset.direction || 1);
      track.scrollBy({
        left: direction * Math.min(track.clientWidth * 0.86, 520),
        behavior: "smooth",
      });
    });
  });

  document.querySelectorAll("[data-add]").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.add, 1);
    });
  });

  document.querySelectorAll("[data-cart-plus]").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.cartPlus, 1);
    });
  });

  document.querySelectorAll("[data-cart-minus]").forEach((button) => {
    button.addEventListener("click", () => {
      addToCart(button.dataset.cartMinus, -1);
    });
  });

  const note = document.querySelector("[data-note]");
  if (note) {
    note.addEventListener("input", () => {
      view.note = note.value;
    });
  }

  const submit = document.querySelector("[data-submit-order]");
  if (submit) {
    submit.addEventListener("click", submitOrder);
  }

  document.querySelectorAll("[data-food-status]").forEach((button) => {
    button.addEventListener("click", () => {
      const [orderId, status] = button.dataset.foodStatus.split(":");
      updateOrderStatus(orderId, "foodStatus", status);
    });
  });

  document.querySelectorAll("[data-cash-status]").forEach((button) => {
    button.addEventListener("click", () => {
      const [orderId, status] = button.dataset.cashStatus.split(":");
      updateOrderStatus(orderId, "cashStatus", status);
    });
  });

  document.querySelectorAll("[data-print]").forEach((button) => {
    button.addEventListener("click", () => {
      const [orderId, sector] = button.dataset.print.split(":");
      printOrder(orderId, sector);
    });
  });

  document.querySelectorAll("[data-print-tab]").forEach((button) => {
    button.addEventListener("click", () => printTab(button.dataset.printTab));
  });

  document.querySelectorAll("[data-close-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      const [table, paymentMethod] = button.dataset.closeTab.split(":");
      closeTab(table, paymentMethod);
    });
  });

  document.querySelectorAll("[data-reset-demo]").forEach((button) => {
    button.addEventListener("click", resetDemo);
  });
}

function addToCart(id, delta) {
  view.cart[id] = Math.max(0, (view.cart[id] || 0) + delta);
  if (view.cart[id] === 0) delete view.cart[id];
  render();
}

function submitOrder() {
  const rows = Object.entries(view.cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = productById(id);
      return { ...item, qty };
    });

  if (!rows.length) {
    showToast("Adicione pelo menos um item.");
    return;
  }

  const tab = ensureTab(view.table);
  const order = {
    id: `P${String(state.sequence).padStart(4, "0")}`,
    table: view.table,
    tabId: tab.id,
    createdAt: new Date().toISOString(),
    note: view.note.trim(),
    foodStatus: rows.some((item) => item.sector === "cozinha") ? "novo" : null,
    cashStatus: rows.some((item) => item.sector === "caixa") ? "pendente" : null,
    items: rows,
  };

  state.sequence += 1;
  state.orders.unshift(order);
  rows.forEach((item) => {
    tab.items.push({
      lineId: `${order.id}-${item.id}-${tab.items.length + 1}`,
      orderId: order.id,
      id: item.id,
      name: item.name,
      qty: item.qty,
      price: item.price,
      sector: item.sector,
    });
  });

  view.cart = {};
  view.note = "";
  saveState();
  showToast("Pedido enviado. Cozinha e caixa receberam suas partes.");
  render();
}

function updateOrderStatus(orderId, key, status) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) return;
  order[key] = status;
  saveState();
  showToast("Status atualizado.");
  render();
}

function closeTab(table, paymentMethod) {
  const tab = state.tabs[table];
  if (!tab) return;

  const subtotal = tab.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = Number((subtotal * 1.1).toFixed(2));
  state.closedTabs.unshift({
    ...tab,
    status: "fechada",
    closedAt: new Date().toISOString(),
    paymentMethod,
    total,
  });
  delete state.tabs[table];
  state.orders = state.orders.filter((order) => order.table !== table || order.tabId !== tab.id);
  saveState();
  showToast(`Mesa ${table} fechada em ${paymentMethod}.`);
  render();
}

function resetDemo() {
  state.sequence = 1;
  state.orders = [];
  state.tabs = {};
  state.closedTabs = [];
  view.cart = {};
  view.note = "";
  saveState();
  showToast("Demo limpa.");
  render();
}

function printOrder(orderId, sector) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) return;
  const items = order.items.filter((item) =>
    sector === "cozinha" ? item.sector === "cozinha" : item.sector === "caixa",
  );
  const title = sector === "cozinha" ? "COZINHA" : "CAIXA";
  openPrintWindow(`
    <h1>${title}</h1>
    <p>Mesa ${order.table} - Pedido ${order.id}</p>
    <p>${timeLabel(order.createdAt)}</p>
    <hr />
    ${items.map((item) => `<p>${item.qty}x ${item.name}</p>`).join("")}
    ${order.note ? `<hr /><p>Obs: ${order.note}</p>` : ""}
  `);
}

function printTab(table) {
  const tab = state.tabs[table];
  if (!tab) return;
  const subtotal = tab.items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const service = Number((subtotal * 0.1).toFixed(2));
  const total = subtotal + service;

  openPrintWindow(`
    <h1>PRE-CONTA</h1>
    <p>Mesa ${tab.table} - ${tab.id}</p>
    <hr />
    ${tab.items
      .map((item) => `<p>${item.qty}x ${item.name}<br />${money(item.price * item.qty)}</p>`)
      .join("")}
    <hr />
    <p>Subtotal: ${money(subtotal)}</p>
    <p>Servico 10%: ${money(service)}</p>
    <h2>Total: ${money(total)}</h2>
  `);
}

function openPrintWindow(content) {
  const page = window.open("", "_blank", "width=420,height=640");
  if (!page) {
    showToast("O navegador bloqueou a janela de impressao.");
    return;
  }

  page.document.write(`
    <!doctype html>
    <html lang="pt-BR">
      <head>
        <title>Impressao</title>
        <style>
          body { width: 280px; margin: 0; padding: 12px; font: 14px "Courier New", monospace; color: #000; }
          h1, h2, p { margin: 0 0 8px; }
          h1 { font-size: 18px; text-align: center; }
          h2 { font-size: 16px; }
          hr { border: 0; border-top: 1px dashed #000; margin: 10px 0; }
        </style>
      </head>
      <body>${content}</body>
    </html>
  `);
  page.document.close();
  page.focus();
  page.print();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}
