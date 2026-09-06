(function () {
  const root = document.documentElement;
  const toggle = document.querySelector("#theme-toggle");
  const search = document.querySelector("#site-search");
  const filters = Array.from(document.querySelectorAll(".filter-button"));
  const cards = Array.from(document.querySelectorAll(".nav-item"));
  const empty = document.querySelector("#empty-state");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const storageKey = "fjayson-nav-theme";
  let activeFilter = "all";

  function renderIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function setTheme(theme) {
    if (theme === "dark") {
      root.dataset.theme = "dark";
      if (toggle) {
        toggle.setAttribute("aria-label", "切换浅色模式");
        toggle.innerHTML = '<i data-lucide="sun"></i>';
      }
      if (themeColor) themeColor.setAttribute("content", "#111111");
    } else {
      delete root.dataset.theme;
      if (toggle) {
        toggle.setAttribute("aria-label", "切换深色模式");
        toggle.innerHTML = '<i data-lucide="moon"></i>';
      }
      if (themeColor) themeColor.setAttribute("content", "#ffffff");
    }
    renderIcons();
  }

  function getPreferredTheme() {
    const savedTheme = window.localStorage.getItem(storageKey);
    if (savedTheme === "dark" || savedTheme === "light") {
      return savedTheme;
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function updateDirectory() {
    const query = (search ? search.value.trim().toLowerCase() : "");
    let matches = 0;

    cards.forEach((card) => {
      const category = card.getAttribute("data-category") || "";
      const categoryMatches = activeFilter === "all" || category === activeFilter;
      
      const searchData = card.getAttribute("data-search") || "";
      const textData = card.textContent || "";
      const searchableText = `${textData} ${searchData}`.toLowerCase();
      
      const searchMatches = !query || searchableText.includes(query);
      const visible = categoryMatches && searchMatches;

      card.style.display = visible ? "flex" : "none";
      if (visible) matches += 1;
    });

    if (empty) {
      empty.hidden = matches !== 0;
      empty.style.display = matches === 0 ? "block" : "none";
    }
  }

  toggle?.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    window.localStorage.setItem(storageKey, nextTheme);
    setTheme(nextTheme);
  });

  filters.forEach((filter) => {
    filter.addEventListener("click", () => {
      activeFilter = filter.dataset.filter || "all";
      filters.forEach((item) => {
        const isActive = item === filter;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });
      updateDirectory();
    });
  });

  search?.addEventListener("input", updateDirectory);

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && search && document.activeElement !== search) {
      event.preventDefault();
      search.focus();
    }
  });

  renderIcons();
  setTheme(getPreferredTheme());
  updateDirectory();
})();