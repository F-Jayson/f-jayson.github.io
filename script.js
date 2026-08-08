(function () {
  const root = document.documentElement;
  const toggle = document.querySelector("#theme-toggle");
  const search = document.querySelector("#site-search");
  const filters = Array.from(document.querySelectorAll(".filter-button"));
  const cards = Array.from(document.querySelectorAll(".directory-card"));
  const count = document.querySelector("#result-count");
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
      toggle.setAttribute("aria-label", "切换浅色模式");
      toggle.setAttribute("title", "切换浅色模式");
      toggle.innerHTML = '<i data-lucide="sun" aria-hidden="true"></i>';
      themeColor.setAttribute("content", "#121918");
    } else {
      delete root.dataset.theme;
      toggle.setAttribute("aria-label", "切换深色模式");
      toggle.setAttribute("title", "切换深色模式");
      toggle.innerHTML = '<i data-lucide="moon" aria-hidden="true"></i>';
      themeColor.setAttribute("content", "#f6f7f4");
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
    const query = search.value.trim().toLocaleLowerCase("zh-CN");
    let matches = 0;

    cards.forEach((card) => {
      const categoryMatches = activeFilter === "all" || card.dataset.category === activeFilter;
      const searchableText = `${card.textContent} ${card.dataset.search}`.toLocaleLowerCase("zh-CN");
      const searchMatches = !query || searchableText.includes(query);
      const visible = categoryMatches && searchMatches;

      card.hidden = !visible;
      if (visible) {
        matches += 1;
      }
    });

    count.textContent = `${matches} 个入口`;
    empty.hidden = matches !== 0;
  }

  toggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    window.localStorage.setItem(storageKey, nextTheme);
    setTheme(nextTheme);
  });

  filters.forEach((filter) => {
    filter.addEventListener("click", () => {
      activeFilter = filter.dataset.filter;
      filters.forEach((item) => {
        const isActive = item === filter;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });
      updateDirectory();
    });
  });

  search.addEventListener("input", updateDirectory);

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && document.activeElement !== search) {
      event.preventDefault();
      search.focus();
    }
  });

  renderIcons();
  setTheme(getPreferredTheme());
  updateDirectory();
})();
