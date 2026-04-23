// js/app.js

// Плавная прокрутка по якорям
document.addEventListener("click", (e) => {
  const a = e.target.closest("a.js-scroll");
  if (!a) return;

  const href = a.getAttribute("href");
  if (!href || !href.startsWith("#")) return;

  const el = document.querySelector(href);
  if (!el) return;

  e.preventDefault();
  el.scrollIntoView({ behavior: "smooth", block: "start" });
});

const ADMIN_AUTH_KEY = "simplecl_admin_auth_v1";
const ADMIN_PASSWORD = "admin123";

document.addEventListener("DOMContentLoaded", async () => {
  // --- модалка входа админа (если есть на странице) ---
  const openBtn = document.getElementById("openAdmin");
  const modal = document.getElementById("adminModal");
  const closeBtn = document.getElementById("closeAdmin");
  const loginBtn = document.getElementById("loginAdmin");
  const passInput = document.getElementById("adminPass");

  function openModal() {
    modal.classList.add("active");
    passInput.value = "";
    passInput.focus();
  }
  function closeModal() {
    modal.classList.remove("active");
  }

  if (openBtn && modal && closeBtn && loginBtn && passInput) {
    openBtn.addEventListener("click", openModal);
    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

    loginBtn.addEventListener("click", () => {
      if (passInput.value === ADMIN_PASSWORD) {
        localStorage.setItem(ADMIN_AUTH_KEY, "1");
        window.location.href = "./admin.html";
      } else {
        alert("Неверный пароль");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("active")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "Enter") loginBtn.click();
    });
  }

  // --- рендер главной из каталога ---
  const womenWrap = document.getElementById("homeWomenCards");
  const menWrap = document.getElementById("homeMenCards");
  const saleWrap = document.getElementById("homeSaleCards");

  if (!womenWrap && !menWrap && !saleWrap) return;

  const data = await CatalogAPI.load();
  const products = Array.isArray(data.products) ? data.products : [];

  function cardHTML(p, link) {
    const img = (p.images && p.images[0]) ? p.images[0] : "";
    const old = p.oldPrice ? `<s>${p.oldPrice} ₽</s>` : "";
    return `
      <article class="card">
        <div class="card__img" style="background-image:url('${img}')"></div>
        <div class="card__body">
          <div class="card__title">${p.title || "Товар"}</div>
          <div class="card__text">${p.description || ""}</div>
          <div class="price">${old} <strong>${p.price || 0} ₽</strong></div>
          <a class="btn btn--ghost" href="${link}">Перейти</a>
        </div>
      </article>
    `;
  }

  function renderTop(list, wrap, link) {
    if (!wrap) return;
    if (!list.length) {
      wrap.innerHTML = `<p class="card__text">Пока нет товаров — добавь их в админке.</p>`;
      return;
    }
    wrap.innerHTML = list.slice(0, 3).map(p => cardHTML(p, link)).join("");
  }

  renderTop(products.filter(p => p.gender === "women"), womenWrap, "./women.html");
  renderTop(products.filter(p => p.gender === "men"), menWrap, "./men.html");
  renderTop(products.filter(p => p.isSale === true), saleWrap, "./sale.html");
});