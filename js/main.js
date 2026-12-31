(function () {
  const sakuraContainer = document.getElementById("sakura-container");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  function spawnPetals() {
    if (!sakuraContainer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const count = window.innerWidth < 768 ? 12 : 22;
    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement("div");
      petal.className = "sakura-petal";
      const size = Math.random() * 15 + 10;
      petal.style.width = `${size}px`;
      petal.style.height = `${size}px`;
      petal.style.left = `${Math.random() * 100}vw`;
      petal.style.animationDuration = `${Math.random() * 10 + 10}s`;
      petal.style.animationDelay = `${Math.random() * 10}s`;
      petal.style.opacity = String(Math.random() * 0.5 + 0.3);
      sakuraContainer.appendChild(petal);
    }
  }

  function setMenu(open) {
    if (!toggle || !nav) return;
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.classList.toggle("active", open);
  }

  let expandId = 0;
  function bindExpandable(root) {
    root.querySelectorAll(".job-card, .command-card").forEach((card) => {
      if (card.dataset.bound === "1") return;
      if (card.classList.contains("command-card") && !card.querySelector(".expand-body")) return;
      const title = card.querySelector(".command-name, .job-top h3");
      const body = card.querySelector(".expand-body");
      if (!title || !body) return;
      card.dataset.bound = "1";
      expandId += 1;
      body.id = "expand-body-" + expandId;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "expand-toggle";
      while (title.firstChild) button.appendChild(title.firstChild);
      title.appendChild(button);
      button.setAttribute("aria-expanded", card.classList.contains("expanded") ? "true" : "false");
      button.setAttribute("aria-controls", body.id);
      card.querySelectorAll(".expand-arrow").forEach((arrow) => arrow.setAttribute("aria-hidden", "true"));
      card.addEventListener("click", (event) => {
        if (event.target.closest("a")) return;
        const open = card.classList.toggle("expanded");
        button.setAttribute("aria-expanded", open ? "true" : "false");
      });
    });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setMenu(!nav.classList.contains("open"));
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });
    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("open")) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });
  }

  const commands = window.YUYUKO_COMMANDS || [];
  const list = document.getElementById("command-list");
  if (list && commands.length) {
    const search = document.getElementById("command-search");
    const clear = document.getElementById("command-clear");
    const filters = document.getElementById("command-filters");
    const count = document.getElementById("command-count");
    const categories = ["全部", ...new Set(commands.map((item) => item.category))];
    const hiddenByDefault = new Set(["主人"]);
    const usableCount = commands.filter((item) => !hiddenByDefault.has(item.category)).length;
    const synonyms = {
      音樂: ["音樂", "櫻花留聲機"],
      放歌: ["音樂", "櫻花留聲機"],
      music: ["音樂", "櫻花留聲機"],
      天氣: ["天氣", "weather", "notify"],
      空氣: ["空氣", "空氣品質", "air", "notify"],
      空氣品質: ["空氣", "空氣品質", "air", "notify"],
      轉帳: ["轉帳", "付錢", "pay", "轉給"],
      付錢: ["轉帳", "付錢", "pay", "轉給"],
      錢: ["錢", "金幣", "幽靈幣", "餘額", "balance"],
      金幣: ["錢", "金幣", "幽靈幣", "餘額", "balance"],
      "21點": ["21點", "blackjack"],
      blackjack: ["blackjack", "21點"],
    };
    let activeCategory = "全部";
    const requestedCategory = new URLSearchParams(window.location.search).get("category");
    if (requestedCategory && categories.includes(requestedCategory)) {
      activeCategory = requestedCategory;
    }

    const normalize = (value) => String(value || "").toLowerCase().replace(/\s+/g, "");
    const tokens = (value) =>
      String(value || "")
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean)
        .map((token) => token.replace(/\s+/g, ""));

    function haystack(item) {
      return normalize([item.name, item.category, item.audience, item.usage, item.summary].join(" "));
    }

    function tokenMatches(item, token) {
      const text = haystack(item);
      return (synonyms[token] || [token]).some((option) => text.includes(normalize(option)));
    }

    function isExactName(item, queryTokens) {
      if (queryTokens.length !== 1) return false;
      const name = normalize(item.name);
      return queryTokens[0] === name || queryTokens[0] === name.replace(/^\//, "");
    }

    function matches(item, queryTokens) {
      if (activeCategory !== "全部" && item.category !== activeCategory) return false;
      if (hiddenByDefault.has(item.category) && activeCategory === "全部") {
        return isExactName(item, queryTokens);
      }
      if (!queryTokens.length) return true;
      return queryTokens.every((token) => tokenMatches(item, token));
    }

    function renderFilters(focusCategory) {
      filters.innerHTML = "";
      categories.forEach((category) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chip";
        button.textContent = category;
        button.setAttribute("aria-pressed", category === activeCategory ? "true" : "false");
        button.addEventListener("click", (event) => {
          event.stopPropagation();
          activeCategory = category;
          renderFilters(category);
          renderCommands();
        });
        filters.appendChild(button);
      });
      if (focusCategory) {
        [...filters.querySelectorAll("button")]
          .find((button) => button.textContent === focusCategory)
          ?.focus();
      }
    }

    function renderCommands() {
      const queryTokens = tokens(search.value);
      const visible = commands.filter((item) => matches(item, queryTokens));
      list.innerHTML = "";
      clear.hidden = search.value.length === 0;
      const showingRestricted =
        activeCategory === "主人" ||
        visible.some((item) => hiddenByDefault.has(item.category));
      count.textContent = showingRestricted
        ? `顯示 ${visible.length} 個指令`
        : `顯示 ${visible.length} / ${usableCount} 個可用指令`;

      const chatQuery = queryTokens.some((token) => token === "聊天" || token === "對話");
      if (!visible.length) {
        const empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = chatQuery
          ? "聊天不需要斜線指令：直接 @幽幽子或回覆她的訊息即可。"
          : "沒有符合的指令。試試其他關鍵字，或改選「全部」。";
        list.appendChild(empty);
        return;
      }

      const grouped = activeCategory === "全部" && queryTokens.length === 0;
      const collapseGroups = grouped && window.matchMedia("(max-width: 768px)").matches;
      let lastCategory = "";
      let section = list;
      visible.forEach((item) => {
        if (grouped && item.category !== lastCategory) {
          section = document.createElement("section");
          section.className = "command-section";
          const heading = document.createElement("button");
          heading.type = "button";
          heading.className = "command-group";
          heading.textContent = item.category;
          const startCollapsed = collapseGroups;
          heading.setAttribute("aria-expanded", startCollapsed ? "false" : "true");
          if (startCollapsed) section.classList.add("is-collapsed");
          const group = section;
          heading.addEventListener("click", () => {
            const collapsed = group.classList.toggle("is-collapsed");
            heading.setAttribute("aria-expanded", collapsed ? "false" : "true");
          });
          const groupHeading = document.createElement("h2");
          groupHeading.className = "command-group-heading";
          groupHeading.appendChild(heading);
          section.appendChild(groupHeading);
          list.appendChild(section);
          lastCategory = item.category;
        }
        const card = document.createElement("article");
        card.className = "command-card glass";
        const top = document.createElement("div");
        top.className = "command-top";
        const name = document.createElement("div");
        name.className = "command-name";
        name.textContent = item.name;
        const hasUsage = normalize(item.usage) !== normalize(item.name);
        if (hasUsage) {
          const arrow = document.createElement("span");
          arrow.className = "expand-arrow";
          arrow.textContent = "▼";
          top.append(name, arrow);
        } else {
          top.append(name);
          card.classList.add("is-static");
        }
        const summary = document.createElement("p");
        summary.textContent = item.summary;
        const meta = document.createElement("div");
        meta.className = "command-meta";
        if (!grouped) {
          const category = document.createElement("span");
          category.className = "badge";
          category.textContent = item.category;
          meta.append(category);
        }
        const audience = document.createElement("span");
        audience.className = "badge";
        audience.textContent = item.audience;
        meta.append(audience);
        card.append(top, summary, meta);
        if (hasUsage) {
          const body = document.createElement("div");
          body.className = "expand-body";
          const usage = document.createElement("p");
          usage.className = "usage";
          usage.textContent = `用法：${item.usage}`;
          body.appendChild(usage);
          card.append(body);
        }
        section.appendChild(card);
      });
      bindExpandable(list);
    }

    document.querySelectorAll("[data-command]").forEach((button) => {
      button.addEventListener("click", () => {
        activeCategory = "全部";
        search.value = button.getAttribute("data-command");
        renderFilters();
        renderCommands();
        search.focus();
      });
    });

    search.addEventListener("input", renderCommands);
    clear.addEventListener("click", () => {
      search.value = "";
      renderCommands();
      search.focus();
    });
    renderFilters();
    renderCommands();
    window.matchMedia("(max-width: 768px)").addEventListener("change", renderCommands);
  }

  bindExpandable(document);
  spawnPetals();
})();
