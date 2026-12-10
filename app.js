document.addEventListener("DOMContentLoaded", () => {
  const tabs = [...document.querySelectorAll(".tab")];
  const panels = [...document.querySelectorAll(".tab-panel")];

  function activateTab(name) {
    tabs.forEach((tab) => {
      const selected = tab.dataset.tab === name;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((panel) => {
      const selected = panel.id === `panel-${name}`;
      panel.hidden = !selected;
      panel.classList.toggle("active", selected);
    });
    const active = tabs.find((tab) => tab.dataset.tab === name);
    if (active) active.focus({ preventScroll: true });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      activateTab(tabs[next].dataset.tab);
    });
  });

  document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => activateTab(button.dataset.go));
  });

  // Simulador de venta: descuento y luego IGV sobre el monto afecto.
  const amountInput = document.getElementById("purchaseAmount");
  const calculateButton = document.getElementById("calculateSale");
  const result = document.getElementById("saleResult");
  const money = (value) => `S/ ${value.toLocaleString("es-PE", {
    minimumFractionDigits: 2, maximumFractionDigits: 2
  })}`;

  function calculateSale() {
    const amount = Number(amountInput.value);
    if (!Number.isFinite(amount) || amount < 0 || amountInput.value.trim() === "") {
      result.innerHTML = '<p class="error-message">Ingresa un monto válido igual o mayor que cero.</p>';
      return;
    }
    const rate = amount >= 500 ? 0.15 : amount >= 300 ? 0.10 : 0;
    const discount = amount * rate;
    const taxable = amount - discount;
    const igv = taxable * 0.18;
    const total = taxable + igv;
    result.innerHTML = `
      <div><span>Compra original</span><strong>${money(amount)}</strong></div>
      <div><span>Descuento (${(rate * 100).toFixed(0)} %)</span><strong>− ${money(discount)}</strong></div>
      <div><span>Monto afecto</span><strong>${money(taxable)}</strong></div>
      <div><span>IGV (18 %)</span><strong>${money(igv)}</strong></div>
      <div class="receipt-total"><span>Total a pagar</span><strong>${money(total)}</strong></div>`;
  }
  calculateButton.addEventListener("click", calculateSale);
  amountInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") calculateSale();
  });

  // Filtro demostrativo para los cuatro productos mencionados en el informe.
  const filterButtons = [...document.querySelectorAll(".filter")];
  const products = [...document.querySelectorAll(".product-demo")];
  const filterMessage = document.getElementById("filterMessage");
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.toggle("active", item === button));
      let visible = 0;
      products.forEach((product) => {
        const show = filter === "todos" || product.dataset.category === filter;
        product.hidden = !show;
        if (show) visible += 1;
      });
      filterMessage.textContent = filter === "todos"
        ? "Se muestran los cuatro productos de demostración."
        : `Se muestran ${visible} productos en esta categoría.`;
    });
  });
});
