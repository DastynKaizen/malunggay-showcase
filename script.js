const filterButtons = document.querySelectorAll(".filter-button");
const productCards = document.querySelectorAll(".product-card");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const dialog = document.querySelector(".quick-view-dialog");
const dialogImage = dialog.querySelector(".dialog-image img");
const dialogTitle = dialog.querySelector("#dialog-title");
const dialogDescription = dialog.querySelector(".dialog-description");
const dialogPrice = dialog.querySelector(".dialog-price");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const activeFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("is-active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    productCards.forEach((card) => {
      card.hidden = activeFilter !== "all" && card.dataset.category !== activeFilter;
    });
  });
});

document.querySelectorAll(".quick-view").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    const image = card.querySelector(".product-image img");

    dialogTitle.textContent = card.dataset.name;
    dialogDescription.textContent = card.dataset.description;
    dialogPrice.textContent = card.dataset.price;
    dialogImage.src = image.currentSrc || image.src;
    dialogImage.alt = image.alt;
    dialog.showModal();
    document.body.classList.add("dialog-open");
  });
});

document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  navLinks.classList.toggle("is-open", !isExpanded);
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navLinks.classList.remove("is-open");
  });
});

document.querySelectorAll("img[data-fallback]").forEach((image) => {
  const useFallback = () => {
    if (image.dataset.fallback && image.naturalWidth === 0) {
      image.src = image.dataset.fallback;
      image.removeAttribute("data-fallback");
    }
  };

  image.addEventListener("error", useFallback, { once: true });
  if (image.complete && image.naturalWidth === 0) useFallback();
});