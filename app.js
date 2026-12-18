(() => {
  "use strict";
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const compactQuery = window.matchMedia("(max-width: 760px), (max-height: 540px) and (orientation: landscape)");
  const themeToggle = document.querySelector(".theme-toggle");
  const themeLabel = document.querySelector(".theme-label");
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const themeReveal = document.querySelector(".theme-reveal");
  const toast = document.querySelector(".toast");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector(".mobile-nav");
  const navLinks = [...document.querySelectorAll("[data-scroll]")];
  const filters = [...document.querySelectorAll("[data-filter]")];
  const gallery = document.querySelector("#work-grid");
  const galleryStage = document.querySelector(".gallery-stage");
  const pageNumbers = document.querySelector("#page-numbers");
  const pageButtons = [...document.querySelectorAll("[data-page-action]")];
  const workCount = document.querySelector(".work-count");
  let activeFilter = "all";
  let currentPage = 1;
  let switchTimer = 0;
  let toastTimer = 0;
  let themeTransitioning = false;
  let contentSizingReady = false;
  let contentSizeResizeTimer = 0;

  const localization = window.PORTFOLIO_I18N;
  const supportedLocales = localization?.locales || ["zh-CN", "en", "ja", "zh-TW"];
  const localeStorageKey = "portfolio-locale";
  let currentLocale = "zh-CN";
  try {
    const savedLocale = localStorage.getItem(localeStorageKey);
    if (supportedLocales.includes(savedLocale)) currentLocale = savedLocale;
  } catch (_) {}

  function uiText(key, fallback = "") {
    return localization?.ui?.[currentLocale]?.[key] ?? localization?.ui?.["zh-CN"]?.[key] ?? fallback;
  }

  const works = [
    { image: "assets/hero-cosmic.jpg", title: "STARGAZERS", short: "构成插画", filter: "illustration", category: "构成插画 / COMPOSITION", year: "2026", description: "群星、行星与两位旅人共享同一片夜空。作品说明为可替换示例，后续可继续补充创作背景与项目信息。" },
    { image: "assets/work-morning-glory.jpg", title: "MORNING GLORY", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "2026", description: "以蓝紫色牵牛花包裹角色与情绪，在安静的晨光里保留一点梦幻感。" },
    { image: "assets/work-deep-tide.jpg", title: "DEEP TIDE", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "2026", description: "潜入深海的角色、鲨鱼与流动光线构成一幅带有叙事感的海洋画面。" },
    { image: "assets/work-silent-storm.jpg", title: "SILENT STORM", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "2025", description: "白龙与持伞角色在静默的风暴中相遇，画面以克制色调强调空间和尺度。" },
    { image: "assets/work-starlit-swans.jpg", title: "STARLIT SWANS", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "2025", description: "白天鹅与抱膝角色共享一处安静角落，以柔软光线组织微妙的陪伴感。" },
    { image: "assets/work-camellia.jpg", title: "山茶", short: "构成插画", filter: "illustration", category: "构成插画 / COMPOSITION", year: "", description: "山茶与人物交织出静谧的一瞬，花与姿态构成画面主体。" },
    { image: "assets/work-pine-stone.jpg", title: "松石共长春", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "", description: "松、石与人物共处同一画面，以清雅笔意写长久的意象。" },
    { image: "assets/work-fish-play.jpg", title: "鱼嘻", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "", description: "游鱼与人物的嬉游瞬间，水面与姿态相映成趣。" },
    { image: "assets/work-snowfield.jpg", title: "雪地", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "", description: "雪原中的场景插画，以留白与冷色营造安静的氛围。" },
    { image: "assets/work-winter-tail.png", title: "冬天的尾巴", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "", description: "冬末的波纹与人物，捕捉季节将尽时的一抹余韵。" },
    { image: "assets/work-emptiness.jpg", title: "本来无一物", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "", description: "以禅意留白组织的画面，人物与空景之间保持呼吸。" },
    { image: "assets/work-heatwave.jpg", title: "热浪", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "", description: "热浪与人物构成盛夏场景，色彩更偏灼热与流动。" },
    { image: "assets/work-mirror.jpg", title: "镜花水月", short: "构成插画", filter: "illustration", category: "构成插画 / COMPOSITION", year: "", description: "镜、花、水、月的意象组合，虚实之间的一场幻境。" },
    { image: "assets/work-fox-wedding.jpg", title: "狐嫁", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "", description: "狐嫁与人物构成的东方幻想叙事，细节与氛围并重。" },
    { image: "assets/work-glass-heart.jpg", title: "琉璃心", short: "构成插画", filter: "illustration", category: "构成插画 / COMPOSITION", year: "", description: "琉璃质感与人物结合，以通透色彩表达内在情绪。" },
    { image: "assets/work-ophelia.jpg", title: "水中的奥菲利亚", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "", description: "沉入水中的奥菲利亚主题，水波与发丝缠绕成画。" },
    { image: "assets/work-crush.jpg", title: "倾轧", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "", description: "人物之间的张力与压迫感，以构图与色彩传递情绪。" },
    { image: "assets/work-tobirama.jpg", title: "扉间", short: "场景插画", filter: "scene", category: "场景插画 / SCENE", year: "", description: "以角色「扉间」为主题的插画，动作与气质为主要刻画点。" }
  ];
  const baseWorks = works.map(work => ({ ...work }));

  function buildWorkCards() {
    const grid = document.querySelector("#work-grid");
    if (!grid) return;
    grid.innerHTML = "";
    works.forEach((work, index) => {
      const article = document.createElement("article");
      article.className = "work-card";
      article.dataset.id = String(index);
      article.dataset.category = work.filter;
      article.setAttribute("role", "listitem");

      const trigger = document.createElement("button");
      trigger.className = "work-trigger";
      trigger.type = "button";
      trigger.setAttribute("aria-label", `查看作品 ${work.title}`);

      const media = document.createElement("span");
      media.className = "work-media";

      const image = document.createElement("img");
      image.src = work.image;
      image.alt = `${work.title} 作品`;
      image.loading = "lazy";

      const hover = document.createElement("span");
      hover.className = "work-hover-title";
      const hoverTitle = document.createElement("span");
      hoverTitle.className = "work-card-title";
      hoverTitle.textContent = work.title;
      const hoverArrow = document.createElement("i");
      hoverArrow.setAttribute("aria-hidden", "true");
      hoverArrow.textContent = "↗";
      hover.append(hoverTitle, " ", hoverArrow);

      media.append(image, hover);

      const caption = document.createElement("span");
      caption.className = "work-caption";
      const captionLeft = document.createElement("span");
      const captionTitle = document.createElement("strong");
      captionTitle.className = "work-card-title";
      captionTitle.textContent = work.title;
      const captionShort = document.createElement("small");
      captionShort.className = "work-card-short";
      captionShort.textContent = work.short;
      captionLeft.append(captionTitle, captionShort);
      const captionYear = document.createElement("span");
      captionYear.className = "work-card-year";
      captionYear.textContent = work.year || "—";
      caption.append(captionLeft, captionYear);

      trigger.append(media, caption);
      article.appendChild(trigger);
      grid.appendChild(article);
    });
  }

  buildWorkCards();
  const cards = [...document.querySelectorAll(".work-card")];

  function setTheme(theme, persist = true) {
    const isDark = theme === "dark";
    root.dataset.theme = isDark ? "dark" : "light";
    themeToggle?.setAttribute("aria-pressed", String(isDark));
    themeToggle?.setAttribute("aria-label", isDark ? uiText("themeToLight", "切换到浅色模式") : uiText("themeToDark", "切换到深色模式"));
    if (themeLabel) themeLabel.textContent = isDark ? uiText("themeDark", "深色") : uiText("themeLight", "浅色");
    if (metaTheme) metaTheme.setAttribute("content", isDark ? "#121215" : "#f8f7f3");
    if (persist) {
      try { localStorage.setItem("portfolio-theme", isDark ? "dark" : "light"); } catch (_) {}
    }
  }

  function showToast(message, duration = 1900) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), duration);
  }

  function getThemeMotion() {
    try {
      const saved = localStorage.getItem("portfolio-theme-motion");
      if (saved === "ripple") localStorage.setItem("portfolio-theme-motion", "veil");
      return ["veil", "wash"].includes(saved) ? saved : "veil";
    } catch (_) {
      return "veil";
    }
  }

  function setThemeMotion(mode, persist = true) {
    const nextMode = ["veil", "wash"].includes(mode) ? mode : "veil";
    document.querySelectorAll("[data-theme-motion-choice]").forEach(button => {
      button.setAttribute("aria-checked", String(button.dataset.themeMotionChoice === nextMode));
    });
    if (persist) {
      try { localStorage.setItem("portfolio-theme-motion", nextMode); } catch (_) {}
    }
    return nextMode;
  }

  async function switchTheme(origin) {
    if (themeTransitioning) return;
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    if (reduceMotion.matches) {
      setTheme(nextTheme);
      return;
    }

    const mode = getThemeMotion();
    const rect = origin?.getBoundingClientRect?.();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const radius = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 24);

    // 「剑狮·圆形光幕揭幕」优先使用浏览器原生 View Transition，
    // 旧主题保持可见，新主题从按钮中心向最远角平滑揭开。
    if (mode === "veil" && typeof document.startViewTransition === "function") {
      themeTransitioning = true;
      root.classList.add("is-theme-transitioning");
      root.style.setProperty("--theme-origin-x", `${x}px`);
      root.style.setProperty("--theme-origin-y", `${y}px`);
      try {
        const transition = document.startViewTransition(() => setTheme(nextTheme));
        await transition.ready;
        const animation = document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 840, easing: "cubic-bezier(.32,.72,0,1)", pseudoElement: "::view-transition-new(root)" }
        );
        await animation.finished;
        await transition.finished;
      } catch (_) {
        setTheme(nextTheme);
      } finally {
        root.style.removeProperty("--theme-origin-x");
        root.style.removeProperty("--theme-origin-y");
        root.classList.remove("is-theme-transitioning");
        themeTransitioning = false;
      }
      return;
    }

    if (!themeReveal || typeof themeReveal.animate !== "function") {
      setTheme(nextTheme);
      return;
    }

    themeTransitioning = true;
    const tint = nextTheme === "dark" ? "rgba(18,18,21,.72)" : "rgba(248,247,243,.78)";
    const duration = mode === "wash" ? 960 : 900;
    let themeTimer = 0;
    let switched = false;

    themeReveal.dataset.themeTarget = nextTheme;
    themeReveal.dataset.mode = mode;
    themeReveal.style.setProperty("--reveal-x", `${x}px`);
    themeReveal.style.setProperty("--reveal-y", `${y}px`);
    themeReveal.style.setProperty("--reveal-tint", tint);
    root.classList.add("is-theme-transitioning");

    const frames = mode === "wash"
      ? [
          { opacity: 0, transform: "translate3d(0, 9%, 0) scaleY(.82)" },
          { opacity: .82, offset: .46, transform: "translate3d(0, 2%, 0) scaleY(1)" },
          { opacity: 0, transform: "translate3d(0, -2%, 0) scaleY(1.04)" }
        ]
      : [
          { opacity: 0, clipPath: `circle(0px at ${x}px ${y}px)` },
          { opacity: .9, offset: .48, clipPath: `circle(${Math.round(radius * .64)}px at ${x}px ${y}px)` },
          { opacity: .88, offset: .74, clipPath: `circle(${radius}px at ${x}px ${y}px)` },
          { opacity: 0, clipPath: `circle(${radius}px at ${x}px ${y}px)` }
        ];

    try {
      const transition = themeReveal.animate(frames, {
        duration,
        easing: "cubic-bezier(.22,1,.36,1)",
        fill: "forwards"
      });
      themeTimer = window.setTimeout(() => {
        setTheme(nextTheme);
        switched = true;
      }, Math.round(duration * .46));
      await transition.finished;
      window.clearTimeout(themeTimer);
      if (!switched) setTheme(nextTheme);
    } catch (_) {
      window.clearTimeout(themeTimer);
      setTheme(nextTheme);
    } finally {
      themeReveal.getAnimations().forEach(animation => animation.cancel());
      themeReveal.style.removeProperty("--reveal-x");
      themeReveal.style.removeProperty("--reveal-y");
      themeReveal.style.removeProperty("--reveal-tint");
      delete themeReveal.dataset.themeTarget;
      delete themeReveal.dataset.mode;
      root.classList.remove("is-theme-transitioning");
      themeTransitioning = false;
    }
  }

  setTheme(root.dataset.theme === "dark" ? "dark" : "light", false);
  setThemeMotion(getThemeMotion(), false);
  themeToggle?.addEventListener("click", event => switchTheme(event.currentTarget));
  document.querySelectorAll("[data-theme-motion-choice]").forEach(button => button.addEventListener("click", () => {
    const mode = setThemeMotion(button.dataset.themeMotionChoice);
    const labels = { veil: "剑狮·圆形光幕揭幕", wash: "底部雾面渐入" };
    showToast(`已选择：${labels[mode]}`);
  }));

  // Appearance settings are separate from content so typography can be tuned quickly.
  const appearanceDefaults = {
    tracking: .045,
    uiScale: 1,
    uiFont: 1,
    shadowOpacity: 0,
    shadowX: 0,
    shadowY: 1,
    shadowBlur: 2,
    shadowColor: "auto"
  };
  const clampSetting = (value, fallback, min, max) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
  };
  let appearance = { ...appearanceDefaults };
  try {
    const savedAppearance = JSON.parse(localStorage.getItem("portfolio-appearance") || "null");
    if (Number.isFinite(Number(savedAppearance?.uiScale))) {
      appearance.uiScale = clampSetting(savedAppearance.uiScale, appearanceDefaults.uiScale, .88, 1.25);
    } else if (savedAppearance?.uiSize === "small") {
      appearance.uiScale = .94;
    } else if (savedAppearance?.uiSize === "large") {
      appearance.uiScale = 1.075;
    }
    appearance.uiFont = clampSetting(savedAppearance?.uiFont, appearanceDefaults.uiFont, .85, 1.4);
    appearance.tracking = clampSetting(savedAppearance?.tracking, appearanceDefaults.tracking, .02, .12);
    appearance.shadowOpacity = clampSetting(savedAppearance?.shadowOpacity, appearanceDefaults.shadowOpacity, 0, .7);
    appearance.shadowX = clampSetting(savedAppearance?.shadowX, appearanceDefaults.shadowX, -8, 8);
    appearance.shadowY = clampSetting(savedAppearance?.shadowY, appearanceDefaults.shadowY, -8, 8);
    appearance.shadowBlur = clampSetting(savedAppearance?.shadowBlur, appearanceDefaults.shadowBlur, 0, 18);
    if (["auto", "ink", "light", "accent"].includes(savedAppearance?.shadowColor)) appearance.shadowColor = savedAppearance.shadowColor;
  } catch (_) {}

  const trackingInput = document.querySelector("#appearance-tracking");
  const trackingValue = document.querySelector("#appearance-tracking-value");
  const uiScaleInput = document.querySelector("#ui-scale");
  const uiScaleValue = document.querySelector("#ui-scale-value");
  const uiFontInput = document.querySelector("#ui-font-size");
  const uiFontValue = document.querySelector("#ui-font-size-value");
  const shadowOpacityInput = document.querySelector("#shadow-opacity");
  const shadowXInput = document.querySelector("#shadow-x");
  const shadowYInput = document.querySelector("#shadow-y");
  const shadowBlurInput = document.querySelector("#shadow-blur");

  function applyAppearance(next = appearance, persist = false) {
    appearance = {
      tracking: Math.min(.12, Math.max(.02, Number(next.tracking) || appearanceDefaults.tracking)),
      uiScale: clampSetting(next.uiScale, appearanceDefaults.uiScale, .88, 1.25),
      uiFont: clampSetting(next.uiFont, appearanceDefaults.uiFont, .85, 1.4),
      shadowOpacity: clampSetting(next.shadowOpacity, appearanceDefaults.shadowOpacity, 0, .7),
      shadowX: clampSetting(next.shadowX, appearanceDefaults.shadowX, -8, 8),
      shadowY: clampSetting(next.shadowY, appearanceDefaults.shadowY, -8, 8),
      shadowBlur: clampSetting(next.shadowBlur, appearanceDefaults.shadowBlur, 0, 18),
      shadowColor: ["auto", "ink", "light", "accent"].includes(next.shadowColor) ? next.shadowColor : appearanceDefaults.shadowColor
    };
    root.dataset.font = "sans";
    root.removeAttribute("data-ui-size");
    root.style.setProperty("--ui-scale", String(appearance.uiScale));
    root.style.setProperty("--text-scale", String(appearance.uiFont));
    root.style.setProperty("--user-tracking", `${appearance.tracking}em`);
    root.style.setProperty("--text-shadow-opacity", String(appearance.shadowOpacity));
    root.style.setProperty("--text-shadow-x", `${appearance.shadowX}px`);
    root.style.setProperty("--text-shadow-y", `${appearance.shadowY}px`);
    root.style.setProperty("--text-shadow-blur", `${appearance.shadowBlur}px`);
    root.dataset.textShadowColor = appearance.shadowColor;
    document.querySelectorAll("[data-shadow-color]").forEach(button => button.setAttribute("aria-checked", String(button.dataset.shadowColor === appearance.shadowColor)));
    if (trackingInput) trackingInput.value = String(appearance.tracking);
    if (trackingValue) trackingValue.textContent = (appearance.tracking * 100).toFixed(1);
    if (uiScaleInput) uiScaleInput.value = String(appearance.uiScale);
    if (uiScaleValue) uiScaleValue.textContent = `${Math.round(appearance.uiScale * 100)}%`;
    if (uiFontInput) uiFontInput.value = String(appearance.uiFont);
    if (uiFontValue) uiFontValue.textContent = `${Math.round(appearance.uiFont * 100)}%`;
    if (shadowOpacityInput) shadowOpacityInput.value = String(appearance.shadowOpacity);
    if (shadowXInput) shadowXInput.value = String(appearance.shadowX);
    if (shadowYInput) shadowYInput.value = String(appearance.shadowY);
    if (shadowBlurInput) shadowBlurInput.value = String(appearance.shadowBlur);
    const shadowOpacityValue = document.querySelector("#shadow-opacity-value");
    const shadowXValue = document.querySelector("#shadow-x-value");
    const shadowYValue = document.querySelector("#shadow-y-value");
    const shadowBlurValue = document.querySelector("#shadow-blur-value");
    if (shadowOpacityValue) shadowOpacityValue.textContent = `${Math.round(appearance.shadowOpacity * 100)}%`;
    if (shadowXValue) shadowXValue.textContent = `${appearance.shadowX} px`;
    if (shadowYValue) shadowYValue.textContent = `${appearance.shadowY} px`;
    if (shadowBlurValue) shadowBlurValue.textContent = `${appearance.shadowBlur} px`;
    if (persist) {
      try { localStorage.setItem("portfolio-appearance", JSON.stringify(appearance)); } catch (_) {}
    }
    if (contentSizingReady) applyContentSizes();
  }

  applyAppearance(appearance, false);
  uiScaleInput?.addEventListener("input", () => {
    applyAppearance({ ...appearance, uiScale: Number(uiScaleInput.value) }, true);
  });
  uiFontInput?.addEventListener("input", () => {
    applyAppearance({ ...appearance, uiFont: Number(uiFontInput.value) }, true);
  });
  document.querySelector("#interface-reset")?.addEventListener("click", () => {
    applyAppearance({ ...appearance, uiScale: appearanceDefaults.uiScale, uiFont: appearanceDefaults.uiFont }, true);
    showToast("界面大小与字体已恢复默认");
  });
  trackingInput?.addEventListener("input", () => {
    applyAppearance({ ...appearance, tracking: Number(trackingInput.value) }, true);
  });
  shadowOpacityInput?.addEventListener("input", () => {
    applyAppearance({ ...appearance, shadowOpacity: Number(shadowOpacityInput.value) }, true);
  });
  shadowXInput?.addEventListener("input", () => {
    applyAppearance({ ...appearance, shadowX: Number(shadowXInput.value) }, true);
  });
  shadowYInput?.addEventListener("input", () => {
    applyAppearance({ ...appearance, shadowY: Number(shadowYInput.value) }, true);
  });
  shadowBlurInput?.addEventListener("input", () => {
    applyAppearance({ ...appearance, shadowBlur: Number(shadowBlurInput.value) }, true);
  });
  document.querySelectorAll("[data-shadow-color]").forEach(button => button.addEventListener("click", () => {
    applyAppearance({ ...appearance, shadowColor: button.dataset.shadowColor }, true);
  }));

  // Content typography is adjusted per module so a large heading never forces every paragraph to grow.
  const typeScopes = ["hero-name", "hero-copy", "works-heading", "works-copy", "work-card", "commission-heading", "commission-cards", "about-journal", "nav-footer"];
  const typeDefaults = Object.fromEntries(typeScopes.map(scope => [scope, { size: 1, font: "inherit" }]));
  const typeFontStacks = {
    sans: '"Portfolio Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif',
    serif: '"Portfolio Noto Serif SC", "Songti SC", serif',
    yahei: '"Microsoft YaHei", "PingFang SC", sans-serif'
  };
  let typeGroups = JSON.parse(JSON.stringify(typeDefaults));
  try {
    const savedTypeGroups = JSON.parse(localStorage.getItem("portfolio-type-groups") || "null");
    typeScopes.forEach(scope => {
      const saved = savedTypeGroups?.[scope];
      if (!saved || typeof saved !== "object") return;
      typeGroups[scope].size = clampSetting(saved.size, 1, .72, 1.35);
      if (["inherit", "sans", "serif", "yahei"].includes(saved.font)) typeGroups[scope].font = saved.font;
    });
  } catch (_) {}

  function syncTypeControls() {
    typeScopes.forEach(scope => {
      const sizeInput = document.querySelector(`[data-type-size="${scope}"]`);
      const fontSelect = document.querySelector(`[data-type-font="${scope}"]`);
      const output = document.querySelector(`[data-type-output="${scope}"]`);
      const item = typeGroups[scope];
      if (sizeInput) sizeInput.value = String(item.size);
      if (fontSelect) fontSelect.value = item.font;
      if (output) output.textContent = `${Math.round(item.size * 100)}%`;
    });
  }

  function applyTypeGroups(next = typeGroups, persist = false) {
    typeGroups = { ...typeGroups };
    typeScopes.forEach(scope => {
      const item = next[scope] || typeDefaults[scope];
      const size = clampSetting(item.size, 1, .72, 1.35);
      const font = ["inherit", "sans", "serif", "yahei"].includes(item.font) ? item.font : "inherit";
      typeGroups[scope] = { size, font };
      root.style.setProperty(`--type-${scope}-scale`, String(size));
      if (typeFontStacks[font]) root.style.setProperty(`--type-${scope}-font`, typeFontStacks[font]);
      else root.style.removeProperty(`--type-${scope}-font`);
    });
    syncTypeControls();
    if (persist) {
      try { localStorage.setItem("portfolio-type-groups", JSON.stringify(typeGroups)); } catch (_) {}
    }
    if (contentSizingReady) applyContentSizes();
  }

  applyTypeGroups(typeGroups, false);
  document.querySelectorAll("[data-type-size]").forEach(input => input.addEventListener("input", () => {
    const scope = input.dataset.typeSize;
    applyTypeGroups({ ...typeGroups, [scope]: { ...typeGroups[scope], size: Number(input.value) } }, true);
  }));
  document.querySelectorAll("[data-type-font]").forEach(select => select.addEventListener("change", () => {
    const scope = select.dataset.typeFont;
    applyTypeGroups({ ...typeGroups, [scope]: { ...typeGroups[scope], font: select.value } }, true);
  }));
  document.querySelector("#type-reset")?.addEventListener("click", () => {
    applyTypeGroups(JSON.parse(JSON.stringify(typeDefaults)), true);
    showToast("内容文字已恢复默认");
  });

  // Editor pages share one sheet, but keep content and appearance visually separate.
  const settingsTabs = [...document.querySelectorAll("[data-editor-tab]")];
  const settingsPages = [...document.querySelectorAll("[data-editor-page]")];
  const settingsBody = document.querySelector(".settings-body");

  function setEditorPage(pageName, animate = true) {
    const nextPage = settingsPages.find(page => page.dataset.editorPage === pageName);
    if (!nextPage) return;
    settingsTabs.forEach(tab => {
      const active = tab.dataset.editorTab === pageName;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = settingsPages.find(page => page.dataset.editorPage === tab.dataset.editorTab);
      if (panel && !panel.id) panel.id = `editor-page-${tab.dataset.editorTab}`;
      if (panel && !tab.id) tab.id = `editor-tab-${tab.dataset.editorTab}`;
      if (panel) panel.setAttribute("aria-labelledby", tab.id);
    });
    settingsPages.forEach(page => {
      const active = page === nextPage;
      page.hidden = !active;
      page.setAttribute("aria-hidden", String(!active));
      page.classList.toggle("is-active", active);
      page.classList.remove("is-entering");
    });
    if (settingsBody) settingsBody.scrollTop = 0;
    if (animate && !reduceMotion.matches) {
      requestAnimationFrame(() => nextPage.classList.add("is-entering"));
    }
  }

  settingsTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setEditorPage(tab.dataset.editorTab));
    tab.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + settingsTabs.length) % settingsTabs.length;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % settingsTabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = settingsTabs.length - 1;
      settingsTabs[nextIndex].focus();
      setEditorPage(settingsTabs[nextIndex].dataset.editorTab);
    });
  });
  setEditorPage("content", false);

  // Editable profile content, kept intentionally local to this browser.
  const profileTrigger = document.querySelector(".profile-edit-trigger");
  const profileEditor = document.querySelector("#profile-editor");
  const profileForm = document.querySelector("#profile-form");
  const profileReset = document.querySelector("#profile-reset");
  const profileExportRelease = document.querySelector("#profile-export-release");
  const profileSaveNote = document.querySelector("#profile-save-note");
  const profileNodes = [...document.querySelectorAll("[data-profile]")];
  const copyButton = document.querySelector(".copy-button");
  const mailLink = document.querySelector(".mail-link");
  const defaultEmail = mailLink?.textContent.trim() || "hello@your-email.com";
  const chineseProfileDefaults = {};
  profileNodes.forEach(node => {
    if (!(node.dataset.profile in chineseProfileDefaults)) chineseProfileDefaults[node.dataset.profile] = node.textContent.trim();
  });
  const socialLinkKeys = ["linkX", "linkPixiv", "linkBilibili", "linkWeibo", "linkInstagram", "linkYoutube", "linkOtherLabel", "linkOtherUrl"];
  socialLinkKeys.forEach(key => { chineseProfileDefaults[key] = ""; });
  baseWorks.forEach((work, index) => {
    const number = index + 1;
    chineseProfileDefaults[`work${number}Title`] = work.title;
    chineseProfileDefaults[`work${number}Short`] = work.short;
    chineseProfileDefaults[`work${number}Year`] = work.year;
    chineseProfileDefaults[`work${number}Category`] = work.category;
    chineseProfileDefaults[`work${number}Filter`] = work.filter;
    chineseProfileDefaults[`work${number}Description`] = work.description;
  });
  const defaultProfile = chineseProfileDefaults;
  const profileStorageKey = locale => locale === "zh-CN" ? "portfolio-profile" : `portfolio-profile-${locale}`;
  const legacyFooterCopies = new Set([
    "© 2026 OWlLin。本站展示约稿作品；作者保留其依约享有的权利，委托方及第三方既有素材归原权利人。未经许可请勿转载、商用或用于 AI 训练。",
    "© 2026 OWlLin. Commissioned works shown here; the artist retains the rights agreed to be retained, and client-supplied or third-party pre-existing material remains with its respective rights holders. Do not repost, use commercially or train AI without permission.",
    "© 2026 OWlLin。本サイトは受注作品を掲載しています。作者は契約上留保される権利を有し、依頼者提供素材および第三者の既存素材に係る権利は各権利者に帰属します。許諾なく転載、商業利用、AI 学習を行うことはお断りします。",
    "© 2026 OWlLin。本站展示委託作品；作者保留其依約享有的權利，委託方及第三方既有素材歸原權利人所有。未經許可請勿轉載、商用或用於 AI 訓練。",
    "© 2026 OWlLin. All artwork belongs to the original creator.",
    "© 2026 OWlLin. すべての作品の著作権は作者に帰属します。",
    "© 2026 OWlLin. 所有作品著作權均屬於原作者。",
    "© 2026 OWlLin. Commercial commissions shown here; rights belong to their respective holders. Do not repost or reuse without authorisation.",
    "© 2026 OWlLin。掲載作品は商業委託作品です。権利は各権利者に帰属し、無断転載・再利用はご遠慮ください。",
    "© 2026 OWlLin。本站展示商業委託作品，相關權利歸各權利人；未經授權請勿轉載或重用。",
    "© 2026 OWlLin。本站展示商业委托作品，相关权利归各权利人；未经授权请勿转载或复用。",
    "© 2026 OWlLin。本站展示的插画、角色设计、构图、文字与视觉素材，除另有注明外均为 OWlLin 原创作品；相关著作权及其他权益归作者所有。",
    "© 2026 OWlLin。本站展示的插畫、角色設計、構圖、文字與視覺素材，除另有註明外均為 OWlLin 原創作品；相關著作權及其他權益歸作者所有。"
  ].map(copy => copy.trim()));
  const sharedInterfaceCopyStorageKey = "portfolio-shared-interface-copy";
  const sharedInterfaceCopyKeys = ["editorHeaderTitle", "musicHeaderTitle"];
  const legacyWorkFilters = [
    "scene", "illustration", "illustration", "scene", "illustration", "illustration",
    "scene", "illustration", "scene", "scene", "illustration", "illustration",
    "illustration", "illustration", "illustration", "illustration", "illustration", "illustration"
  ];
  const legacyWorkLabels = {
    "zh-CN": { illustration: "插画", scene: "场景" },
    en: { illustration: "Illustration", scene: "Scene" },
    ja: { illustration: "イラスト", scene: "シーン" },
    "zh-TW": { illustration: "插畫", scene: "場景" }
  };
  const legacyWorkCategoryWords = { illustration: "ILLUSTRATION", scene: "SCENE" };

  function migrateLegacyWorkClassification(locale, saved, nextProfile, defaults) {
    if (!saved || typeof saved !== "object") return false;
    const labels = legacyWorkLabels[locale] || legacyWorkLabels["zh-CN"];
    let changed = false;
    baseWorks.forEach((_, index) => {
      const number = index + 1;
      const legacyFilter = legacyWorkFilters[index];
      const legacyShort = labels[legacyFilter];
      const legacyCategory = `${legacyShort} / ${legacyWorkCategoryWords[legacyFilter]}`;
      const filterKey = `work${number}Filter`;
      const shortKey = `work${number}Short`;
      const categoryKey = `work${number}Category`;
      if (saved[filterKey] === legacyFilter && defaults[filterKey] !== legacyFilter) {
        saved[filterKey] = defaults[filterKey];
        nextProfile[filterKey] = defaults[filterKey];
        changed = true;
      }
      if (saved[shortKey] === legacyShort && defaults[shortKey] !== legacyShort) {
        saved[shortKey] = defaults[shortKey];
        nextProfile[shortKey] = defaults[shortKey];
        changed = true;
      }
      if (saved[categoryKey] === legacyCategory && defaults[categoryKey] !== legacyCategory) {
        saved[categoryKey] = defaults[categoryKey];
        nextProfile[categoryKey] = defaults[categoryKey];
        changed = true;
      }
    });
    return changed;
  }

  function readSharedInterfaceCopy() {
    try {
      const saved = JSON.parse(localStorage.getItem(sharedInterfaceCopyStorageKey) || "null");
      if (!saved || typeof saved !== "object") return {};
      return Object.fromEntries(sharedInterfaceCopyKeys
        .filter(key => typeof saved[key] === "string" && saved[key].trim())
        .map(key => [key, saved[key].trim()]));
    } catch (_) {
      return {};
    }
  }

  function persistSharedInterfaceCopy(source) {
    try {
      const sharedCopy = Object.fromEntries(sharedInterfaceCopyKeys
        .filter(key => typeof source?.[key] === "string" && source[key].trim())
        .map(key => [key, source[key].trim()]));
      if (Object.keys(sharedCopy).length) localStorage.setItem(sharedInterfaceCopyStorageKey, JSON.stringify(sharedCopy));
      else localStorage.removeItem(sharedInterfaceCopyStorageKey);
    } catch (_) {}
  }

  function profileDefaultsForLocale(locale) {
    const defaults = { ...defaultProfile, email: defaultEmail };
    if (locale === "zh-CN") return defaults;
    const translatedProfile = localization?.profiles?.[locale];
    if (translatedProfile && typeof translatedProfile === "object") Object.assign(defaults, translatedProfile);
    const translatedWorks = localization?.works?.[locale];
    baseWorks.forEach((work, index) => {
      const number = index + 1;
      const translated = translatedWorks?.[index];
      if (!Array.isArray(translated)) return;
      const [title, short, description] = translated;
      if (typeof title === "string") defaults[`work${number}Title`] = title;
      if (typeof short === "string") defaults[`work${number}Short`] = short;
      if (typeof description === "string") defaults[`work${number}Description`] = description;
      const categoryWord = work.filter === "scene" ? "SCENE" : "COMPOSITION";
      defaults[`work${number}Category`] = `${short || work.short} / ${categoryWord}`;
    });
    return defaults;
  }

  function readStoredProfile(locale) {
    try {
      const saved = JSON.parse(localStorage.getItem(profileStorageKey(locale)) || "null");
      return saved && typeof saved === "object" ? saved : null;
    } catch (_) {
      return null;
    }
  }

  let activeProfileDefaults = profileDefaultsForLocale(currentLocale);
  let profile = { ...activeProfileDefaults };
  let profileCloseTimer = 0;

  function currentProfileIdentity() {
    return {
      logo: profile.logo || defaultProfile.logo || "OWlLin",
      name: profile.name || defaultProfile.name || "OWlLin",
      email: profile.email || defaultEmail
    };
  }

  function loadProfile(locale = currentLocale, identity = {}) {
    activeProfileDefaults = profileDefaultsForLocale(locale);
    const saved = readStoredProfile(locale);
    const nextProfile = { ...activeProfileDefaults };
    Object.keys(activeProfileDefaults).forEach(key => {
      if (typeof saved?.[key] === "string") nextProfile[key] = saved[key];
    });
    let savedProfileNeedsUpdate = migrateLegacyWorkClassification(locale, saved, nextProfile, activeProfileDefaults);
    ["logo", "name", "email"].forEach(key => {
      const candidate = identity[key];
      if (typeof candidate === "string" && candidate.trim()) nextProfile[key] = candidate.trim();
    });
    const sharedInterfaceCopy = readSharedInterfaceCopy();
    sharedInterfaceCopyKeys.forEach(key => {
      if (sharedInterfaceCopy[key]) nextProfile[key] = sharedInterfaceCopy[key];
    });
    const savedFooter = typeof saved?.footer === "string" ? saved.footer.trim() : "";
    if (legacyFooterCopies.has(savedFooter)) {
      nextProfile.footer = activeProfileDefaults.footer;
      saved.footer = nextProfile.footer;
      savedProfileNeedsUpdate = true;
    }
    if (savedProfileNeedsUpdate) {
      try {
        localStorage.setItem(profileStorageKey(locale), JSON.stringify(saved));
      } catch (_) {}
    }
    if (!nextProfile.email) nextProfile.email = defaultEmail;
    profile = nextProfile;
  }

  function makeWorkField(labelText, name, options = {}) {
    const { type = "text", maxlength = 80, wide = false, rows = 0 } = options;
    const label = document.createElement("label");
    label.className = wide ? "field field-wide" : "field";
    const span = document.createElement("span");
    span.textContent = labelText;
    label.appendChild(span);
    let control;
    if (rows > 0) {
      control = document.createElement("textarea");
      control.rows = rows;
    } else {
      control = document.createElement("input");
      control.type = type;
    }
    control.name = name;
    if (maxlength) control.maxLength = String(maxlength);
    label.appendChild(control);
    return label;
  }

  function buildWorkEditFields() {
    const container = document.querySelector("#work-edit-fields");
    if (!container) return;
    container.innerHTML = "";
    works.forEach((work, index) => {
      const number = index + 1;
      const label = String(number).padStart(2, "0");
      const heading = document.createElement("h4");
      heading.className = "work-edit-heading";
      heading.textContent = `作品 ${label} · ${activeProfileDefaults[`work${number}Title`] || work.title}`;
      container.appendChild(heading);

      container.appendChild(makeWorkField("标题", `work${number}Title`, { maxlength: 80 }));
      container.appendChild(makeWorkField("短分类", `work${number}Short`, { maxlength: 24 }));
      container.appendChild(makeWorkField("年份", `work${number}Year`, { maxlength: 12 }));
      container.appendChild(makeWorkField("灯箱分类", `work${number}Category`, { maxlength: 60 }));

      const filterField = document.createElement("label");
      filterField.className = "field";
      const filterSpan = document.createElement("span");
      filterSpan.textContent = "筛选分类";
      filterField.appendChild(filterSpan);
      const filterSelect = document.createElement("select");
      filterSelect.name = `work${number}Filter`;
      const optionIllustration = document.createElement("option");
      optionIllustration.value = "illustration";
      optionIllustration.textContent = "构成插画";
      const optionScene = document.createElement("option");
      optionScene.value = "scene";
      optionScene.textContent = "场景插画";
      filterSelect.append(optionIllustration, optionScene);
      filterField.appendChild(filterSelect);
      container.appendChild(filterField);

      container.appendChild(makeWorkField("创作说明", `work${number}Description`, { wide: true, rows: 3, maxlength: 380 }));
    });
    upgradeContentFields(container);
  }

  const contentSizeStorageKey = "portfolio-content-sizes";
  const clampContentSize = value => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(1.35, Math.max(.72, number)) : 1;
  };
  let contentSizes = {};
  try {
    const savedSizes = JSON.parse(localStorage.getItem(contentSizeStorageKey) || "{}");
    if (savedSizes && typeof savedSizes === "object") {
      Object.entries(savedSizes).forEach(([key, value]) => { contentSizes[key] = clampContentSize(value); });
    }
  } catch (_) {}

  function persistContentSizes() {
    try { localStorage.setItem(contentSizeStorageKey, JSON.stringify(contentSizes)); } catch (_) {}
  }

  function scaleNodeFont(node, key) {
    if (!(node instanceof HTMLElement)) return;
    node.style.fontSize = "";
    const factor = contentSizes[key] ?? 1;
    if (Math.abs(factor - 1) < .001) return;
    const baseSize = parseFloat(getComputedStyle(node).fontSize);
    if (Number.isFinite(baseSize) && baseSize > 0) node.style.fontSize = `${baseSize * factor}px`;
  }

  function applyContentSizes() {
    document.querySelectorAll("[data-profile]").forEach(node => scaleNodeFont(node, node.dataset.profile));
    document.querySelectorAll("[data-placeholder-profile]").forEach(node => {
      scaleNodeFont(node, node.dataset.placeholderProfile);
    });
    document.querySelectorAll(".work-card").forEach(card => {
      const number = Number(card.dataset.id) + 1;
      card.querySelectorAll(".work-card-title").forEach(node => scaleNodeFont(node, `work${number}Title`));
      card.querySelectorAll(".work-card-short").forEach(node => scaleNodeFont(node, `work${number}Short`));
      card.querySelectorAll(".work-card-year").forEach(node => scaleNodeFont(node, `work${number}Year`));
    });
    const lightboxTitleNode = document.querySelector("#lightbox-title");
    const lightboxCategoryNode = document.querySelector("#lightbox-category");
    const lightboxDescriptionNode = document.querySelector("#lightbox-description");
    const lightboxYearNode = document.querySelector("#lightbox-year");
    const workKey = lightboxTitleNode?.dataset.workKey;
    if (workKey) {
      scaleNodeFont(lightboxTitleNode, `${workKey}Title`);
      scaleNodeFont(lightboxCategoryNode, `${workKey}Category`);
      scaleNodeFont(lightboxDescriptionNode, `${workKey}Description`);
      scaleNodeFont(lightboxYearNode, `${workKey}Year`);
    }
  }

  function syncContentSizeControls(scope = document) {
    scope.querySelectorAll("[data-content-size-key]").forEach(input => {
      const key = input.dataset.contentSizeKey;
      const value = contentSizes[key] ?? 1;
      input.value = String(value);
      const output = input.closest(".content-size-control")?.querySelector("output");
      if (output) output.textContent = `${Math.round(value * 100)}%`;
    });
  }

  const contentVisibilityStorageKey = "portfolio-content-visibility";
  const contentVisibility = {};
  try {
    const savedVisibility = JSON.parse(localStorage.getItem(contentVisibilityStorageKey) || "{}");
    if (savedVisibility && typeof savedVisibility === "object") {
      Object.entries(savedVisibility).forEach(([key, value]) => { contentVisibility[key] = value !== false; });
    }
  } catch (_) {}

  function persistContentVisibility() {
    try { localStorage.setItem(contentVisibilityStorageKey, JSON.stringify(contentVisibility)); } catch (_) {}
  }

  function isContentHidden(key) {
    return contentVisibility[key] === false;
  }

  function applyContentVisibility() {
    document.querySelectorAll("[data-profile]").forEach(node => {
      const key = node.dataset.profile;
      const hidden = isContentHidden(key);
      node.hidden = hidden;
    });
    document.querySelectorAll("[data-placeholder-profile]").forEach(node => {
      const key = node.dataset.placeholderProfile;
      node.placeholder = isContentHidden(key) ? "" : (profile[key] ?? activeProfileDefaults[key] ?? "");
    });
    document.querySelectorAll(".work-card").forEach(card => {
      const number = Number(card.dataset.id) + 1;
      card.querySelectorAll(".work-card-title").forEach(node => { node.hidden = isContentHidden(`work${number}Title`); });
      card.querySelectorAll(".work-card-short").forEach(node => { node.hidden = isContentHidden(`work${number}Short`); });
      card.querySelectorAll(".work-card-year").forEach(node => { node.hidden = isContentHidden(`work${number}Year`); });
    });
  }

  function syncContentVisibilityControls(scope = document) {
    scope.querySelectorAll("[data-content-visibility-key]").forEach(input => {
      input.checked = !isContentHidden(input.dataset.contentVisibilityKey);
      const field = input.closest(".content-field");
      if (field) field.classList.toggle("is-content-hidden", !input.checked);
    });
  }

  function upgradeContentFields(scope = document) {
    if (!scope) return;
    scope.querySelectorAll(".field").forEach(field => {
      if (field.classList.contains("content-field")) return;
      const control = field.querySelector(":scope > input[name], :scope > textarea[name], :scope > select[name]");
      if (!control) return;
      const label = [...field.children].find(child => child.tagName === "SPAN");
      if (!label) return;
      const key = control.name;
      const plainLabel = label.textContent.trim();
      field.classList.add("content-field");
      label.className = "content-field-label";

      const head = document.createElement("span");
      head.className = "content-field-head";
      const tools = document.createElement("span");
      tools.className = "content-field-tools";
      const sizeControl = document.createElement("span");
      sizeControl.className = "content-size-control";
      const range = document.createElement("input");
      range.type = "range";
      range.min = ".72";
      range.max = "1.35";
      range.step = ".01";
      range.value = String(contentSizes[key] ?? 1);
      range.dataset.contentSizeKey = key;
      range.setAttribute("aria-label", `${plainLabel}字号`);
      const output = document.createElement("output");
      output.textContent = `${Math.round((contentSizes[key] ?? 1) * 100)}%`;
      sizeControl.append(range, output);

      const visibility = document.createElement("label");
      visibility.className = "content-visibility";
      visibility.title = "在主页显示或隐藏这段文字";
      const visibilityInput = document.createElement("input");
      visibilityInput.type = "checkbox";
      visibilityInput.checked = !isContentHidden(key);
      visibilityInput.dataset.contentVisibilityKey = key;
      visibilityInput.setAttribute("aria-label", `${plainLabel}显示开关`);
      const visibilityTrack = document.createElement("span");
      visibilityTrack.className = "content-visibility-track";
      visibility.append(visibilityInput, visibilityTrack);

      tools.append(sizeControl, visibility);
      head.append(label, tools);
      field.insertBefore(head, control);

      range.addEventListener("pointerdown", event => event.stopPropagation());
      range.addEventListener("click", event => event.stopPropagation());
      range.addEventListener("input", () => {
        contentSizes[key] = clampContentSize(range.value);
        output.textContent = `${Math.round(contentSizes[key] * 100)}%`;
        applyContentSizes();
        persistContentSizes();
      });

      visibility.addEventListener("pointerdown", event => event.stopPropagation());
      visibility.addEventListener("click", event => event.stopPropagation());
      visibilityInput.addEventListener("change", () => {
        contentVisibility[key] = visibilityInput.checked;
        field.classList.toggle("is-content-hidden", !visibilityInput.checked);
        applyContentVisibility();
        persistContentVisibility();
      });
    });
    syncContentSizeControls(scope);
    syncContentVisibilityControls(scope);
  }

  window.addEventListener("resize", () => {
    window.clearTimeout(contentSizeResizeTimer);
    contentSizeResizeTimer = window.setTimeout(applyContentSizes, 120);
  }, { passive: true });

  // Logo editor: pick an art style, upload a custom mark, then stretch or lock it.
  const logoStorageKey = "portfolio-logo-settings";
  const logoDefaults = { mode: "signature", customSrc: "", scale: 1, stretchX: 1, stretchY: 1, offsetY: 0, lock: true };
  const logoArtSources = {
    signature: "assets/owl-lin-signature.png",
    mark: "assets/OWlLin-mark.svg",
    text: "assets/OWlLin-wordmark.svg"
  };
  const logoLineArt = { signature: true, text: false, mark: false, upload: false };
  const logoClamp = (value, min, max) => {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : min;
  };
  let logoSettings = { ...logoDefaults };
  try {
    const savedLogo = JSON.parse(localStorage.getItem(logoStorageKey) || "null");
    if (savedLogo && typeof savedLogo === "object") logoSettings = { ...logoDefaults, ...savedLogo };
  } catch (_) {}
  const logoScaleInput = document.querySelector("#logo-scale");
  const logoStretchXInput = document.querySelector("#logo-stretch-x");
  const logoStretchYInput = document.querySelector("#logo-stretch-y");
  const logoOffsetInput = document.querySelector("#logo-offset-y");
  const logoLockToggle = document.querySelector("#logo-lock-toggle");
  const logoUpload = document.querySelector("#logo-upload");
  const logoUploadPreview = document.querySelector("#logo-upload-preview");

  function effectiveLogoMode() {
    return logoSettings.mode === "upload" && !logoSettings.customSrc ? "signature" : logoSettings.mode;
  }

  function persistLogoSettings() {
    try {
      localStorage.setItem(logoStorageKey, JSON.stringify(logoSettings));
      return true;
    } catch (_) {
      return false;
    }
  }

  function syncLogoControls() {
    const mode = effectiveLogoMode();
    document.querySelectorAll("[data-logo-mode]").forEach(option => {
      const active = option.dataset.logoMode === mode;
      option.classList.toggle("is-active", active);
      const role = option.getAttribute("role");
      if (role === "radio") option.setAttribute("aria-checked", String(active));
      else option.setAttribute("aria-pressed", String(active));
    });
    const rows = [
      [logoScaleInput, "#logo-scale-value", logoSettings.scale, value => `${Math.round(value * 100)}%`],
      [logoStretchXInput, "#logo-stretch-x-value", logoSettings.stretchX, value => `${Math.round(value * 100)}%`],
      [logoStretchYInput, "#logo-stretch-y-value", logoSettings.stretchY, value => `${Math.round(value * 100)}%`],
      [logoOffsetInput, "#logo-offset-y-value", logoSettings.offsetY, value => `${Math.round(value)} px`]
    ];
    rows.forEach(([input, labelSelector, value, format]) => {
      if (input) input.value = String(value);
      const label = document.querySelector(labelSelector);
      if (label) label.textContent = format(value);
    });
    if (logoLockToggle) logoLockToggle.setAttribute("aria-pressed", String(logoSettings.lock));
  }

  function applyLogoSettings(options = {}) {
    const { animate = false } = options;
    const mode = effectiveLogoMode();
    const art = logoLineArt[mode] ? "line" : "color";
    const src = mode === "upload" ? logoSettings.customSrc : logoArtSources[mode];
    const visuals = [document.querySelector(".hero-header .logo-visual"), document.querySelector(".logo-signature-footer")].filter(Boolean);
    visuals.forEach(visual => {
      visual.style.setProperty("--logo-scale", String(logoSettings.scale));
      visual.style.setProperty("--logo-stretch-x", String(logoSettings.stretchX));
      visual.style.setProperty("--logo-stretch-y", String(logoSettings.stretchY));
      visual.style.setProperty("--logo-offset-y", `${logoSettings.offsetY}px`);
      visual.setAttribute("data-logo-art", art);
      visual.classList.toggle("logo-animate", animate && !reduceMotion.matches);
      const img = visual.querySelector("img");
      if (img && src && img.getAttribute("src") !== src) img.setAttribute("src", src);
    });
    syncLogoControls();
  }

  logoScaleInput?.addEventListener("input", () => {
    logoSettings.scale = logoClamp(logoScaleInput.value, .5, 2.6);
    applyLogoSettings();
    persistLogoSettings();
  });
  logoStretchXInput?.addEventListener("input", () => {
    logoSettings.stretchX = logoClamp(logoStretchXInput.value, .5, 2.2);
    if (logoSettings.lock) logoSettings.stretchY = logoSettings.stretchX;
    applyLogoSettings();
    persistLogoSettings();
  });
  logoStretchYInput?.addEventListener("input", () => {
    logoSettings.stretchY = logoClamp(logoStretchYInput.value, .5, 2.2);
    if (logoSettings.lock) logoSettings.stretchX = logoSettings.stretchY;
    applyLogoSettings();
    persistLogoSettings();
  });
  logoOffsetInput?.addEventListener("input", () => {
    logoSettings.offsetY = logoClamp(logoOffsetInput.value, -14, 14);
    applyLogoSettings();
    persistLogoSettings();
  });
  logoLockToggle?.addEventListener("click", () => {
    logoSettings.lock = !logoSettings.lock;
    if (logoSettings.lock) logoSettings.stretchY = logoSettings.stretchX;
    applyLogoSettings();
    persistLogoSettings();
  });
  document.querySelectorAll("[data-logo-mode]").forEach(option => {
    option.addEventListener("click", () => {
      const mode = option.dataset.logoMode;
      if (mode === "upload" && !logoSettings.customSrc) return;
      logoSettings.mode = mode;
      applyLogoSettings({ animate: true });
      persistLogoSettings();
    });
  });
  logoUpload?.addEventListener("change", () => {
    const file = logoUpload.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const src = String(reader.result || "");
      if (!src) return;
      logoSettings.customSrc = src;
      logoSettings.mode = "upload";
      if (logoUploadPreview) logoUploadPreview.src = src;
      applyLogoSettings({ animate: true });
      if (persistLogoSettings()) showToast("Logo 已更新");
      else showToast("Logo 图片较大，仅本次打开期间可用");
    });
    reader.readAsDataURL(file);
  });
  document.querySelector("#logo-reset")?.addEventListener("click", () => {
    logoSettings = { ...logoDefaults };
    if (logoUploadPreview) logoUploadPreview.src = logoArtSources.signature;
    applyLogoSettings({ animate: true });
    persistLogoSettings();
    showToast("Logo 已恢复默认");
  });
  try {
    const savedLogoVisual = JSON.parse(localStorage.getItem(logoStorageKey) || "null");
    if (savedLogoVisual?.mode === "upload" && savedLogoVisual.customSrc && logoUploadPreview) logoUploadPreview.src = savedLogoVisual.customSrc;
  } catch (_) {}
  applyLogoSettings();

  // The centre hero signature has its own storage so changing it never alters
  // the compact header/footer mark. Data URLs keep uploaded GIFs animated.
  const heroLogoStorageKey = "portfolio-hero-logo-settings";
  const heroLogoDefaults = {
    src: "assets/owl-lin-signature.png",
    scale: 1,
    stretchX: 1,
    stretchY: 1,
    offsetY: 0,
    lock: true,
    invert: true
  };
  const heroLogoImage = document.querySelector("#hero-logo-image");
  const heroLogoShell = heroLogoImage?.closest(".hero-logo");
  const heroLogoUpload = document.querySelector("#hero-logo-upload");
  const heroLogoUploadPreview = document.querySelector("#hero-logo-upload-preview");
  const heroLogoScaleInput = document.querySelector("#hero-logo-scale");
  const heroLogoStretchXInput = document.querySelector("#hero-logo-stretch-x");
  const heroLogoStretchYInput = document.querySelector("#hero-logo-stretch-y");
  const heroLogoOffsetInput = document.querySelector("#hero-logo-offset-y");
  const heroLogoLockToggle = document.querySelector("#hero-logo-lock-toggle");
  const heroLogoInvertToggle = document.querySelector("#hero-logo-invert-toggle");
  let heroLogoSettings = { ...heroLogoDefaults };

  try {
    const savedHeroLogo = JSON.parse(localStorage.getItem(heroLogoStorageKey) || "null");
    if (savedHeroLogo && typeof savedHeroLogo === "object") {
      heroLogoSettings = { ...heroLogoDefaults, ...savedHeroLogo };
      heroLogoSettings.scale = logoClamp(heroLogoSettings.scale, .4, 2.4);
      heroLogoSettings.stretchX = logoClamp(heroLogoSettings.stretchX, .45, 2.2);
      heroLogoSettings.stretchY = logoClamp(heroLogoSettings.stretchY, .45, 2.2);
      heroLogoSettings.offsetY = logoClamp(heroLogoSettings.offsetY, -36, 36);
      heroLogoSettings.lock = heroLogoSettings.lock !== false;
      heroLogoSettings.invert = heroLogoSettings.invert !== false;
      if (typeof heroLogoSettings.src !== "string" || !heroLogoSettings.src) heroLogoSettings.src = heroLogoDefaults.src;
    }
  } catch (_) {}

  function persistHeroLogoSettings() {
    try {
      localStorage.setItem(heroLogoStorageKey, JSON.stringify(heroLogoSettings));
      return true;
    } catch (_) {
      return false;
    }
  }

  function syncHeroLogoControls() {
    const rows = [
      [heroLogoScaleInput, "#hero-logo-scale-value", heroLogoSettings.scale, value => `${Math.round(value * 100)}%`],
      [heroLogoStretchXInput, "#hero-logo-stretch-x-value", heroLogoSettings.stretchX, value => `${Math.round(value * 100)}%`],
      [heroLogoStretchYInput, "#hero-logo-stretch-y-value", heroLogoSettings.stretchY, value => `${Math.round(value * 100)}%`],
      [heroLogoOffsetInput, "#hero-logo-offset-y-value", heroLogoSettings.offsetY, value => `${Math.round(value)} px`]
    ];
    rows.forEach(([input, labelSelector, value, format]) => {
      if (input) input.value = String(value);
      const label = document.querySelector(labelSelector);
      if (label) label.textContent = format(value);
    });
    heroLogoLockToggle?.setAttribute("aria-pressed", String(heroLogoSettings.lock));
    heroLogoInvertToggle?.setAttribute("aria-pressed", String(heroLogoSettings.invert));
  }

  function applyHeroLogoSettings(options = {}) {
    const { animate = false } = options;
    const src = heroLogoSettings.src || heroLogoDefaults.src;
    if (heroLogoImage && heroLogoImage.getAttribute("src") !== src) heroLogoImage.setAttribute("src", src);
    if (heroLogoUploadPreview && heroLogoUploadPreview.getAttribute("src") !== src) heroLogoUploadPreview.setAttribute("src", src);
    heroLogoShell?.style.setProperty("--hero-logo-scale", String(heroLogoSettings.scale));
    heroLogoShell?.style.setProperty("--hero-logo-stretch-x", String(heroLogoSettings.stretchX));
    heroLogoShell?.style.setProperty("--hero-logo-stretch-y", String(heroLogoSettings.stretchY));
    heroLogoShell?.style.setProperty("--hero-logo-offset-y", `${heroLogoSettings.offsetY}px`);
    heroLogoShell?.classList.toggle("is-inverted", heroLogoSettings.invert);
    if (heroLogoShell) heroLogoShell.classList.toggle("logo-animate", animate && !reduceMotion.matches);
    if (heroLogoUploadPreview) {
      heroLogoUploadPreview.style.transform = `translateY(${heroLogoSettings.offsetY}px) scale(${heroLogoSettings.scale * heroLogoSettings.stretchX}, ${heroLogoSettings.scale * heroLogoSettings.stretchY})`;
      heroLogoUploadPreview.style.filter = heroLogoSettings.invert ? "invert(1) brightness(1.22)" : "";
    }
    syncHeroLogoControls();
  }

  function updateHeroLogo(options = {}) {
    const { animate = false, persist = true, toast = "" } = options;
    applyHeroLogoSettings({ animate });
    if (persist) {
      const saved = persistHeroLogoSettings();
      if (!saved && toast) showToast("Logo 图片较大，仅本次打开期间可用");
      else if (toast) showToast(toast);
    }
  }

  heroLogoScaleInput?.addEventListener("input", () => {
    heroLogoSettings.scale = logoClamp(heroLogoScaleInput.value, .4, 2.4);
    updateHeroLogo();
  });
  heroLogoStretchXInput?.addEventListener("input", () => {
    heroLogoSettings.stretchX = logoClamp(heroLogoStretchXInput.value, .45, 2.2);
    if (heroLogoSettings.lock) heroLogoSettings.stretchY = heroLogoSettings.stretchX;
    updateHeroLogo();
  });
  heroLogoStretchYInput?.addEventListener("input", () => {
    heroLogoSettings.stretchY = logoClamp(heroLogoStretchYInput.value, .45, 2.2);
    if (heroLogoSettings.lock) heroLogoSettings.stretchX = heroLogoSettings.stretchY;
    updateHeroLogo();
  });
  heroLogoOffsetInput?.addEventListener("input", () => {
    heroLogoSettings.offsetY = logoClamp(heroLogoOffsetInput.value, -36, 36);
    updateHeroLogo();
  });
  heroLogoLockToggle?.addEventListener("click", () => {
    heroLogoSettings.lock = !heroLogoSettings.lock;
    if (heroLogoSettings.lock) heroLogoSettings.stretchY = heroLogoSettings.stretchX;
    updateHeroLogo({ animate: true });
  });
  heroLogoInvertToggle?.addEventListener("click", () => {
    heroLogoSettings.invert = !heroLogoSettings.invert;
    updateHeroLogo({ animate: true });
  });
  heroLogoUpload?.addEventListener("change", () => {
    const file = heroLogoUpload.files?.[0];
    if (!file) return;
    const allowedType = ["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type);
    const allowedName = /\.(jpe?g|png|gif|webp)$/i.test(file.name);
    if (!allowedType && !allowedName) {
      showToast("请选择 JPG、PNG、GIF 或 WebP 图片");
      heroLogoUpload.value = "";
      return;
    }
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const src = String(reader.result || "");
      if (!src) return;
      heroLogoSettings.src = src;
      updateHeroLogo({ animate: true, toast: "中央 Logo 已更新" });
      heroLogoUpload.value = "";
    });
    reader.readAsDataURL(file);
  });
  document.querySelector("#hero-logo-reset")?.addEventListener("click", () => {
    heroLogoSettings = { ...heroLogoDefaults };
    updateHeroLogo({ animate: true, toast: "中央 Logo 已恢复默认" });
  });

  applyHeroLogoSettings();

  function renderWorks() {
    works.forEach((work, index) => {
      const number = index + 1;
      const title = profile[`work${number}Title`] ?? activeProfileDefaults[`work${number}Title`] ?? baseWorks[index].title;
      const short = profile[`work${number}Short`] ?? activeProfileDefaults[`work${number}Short`] ?? baseWorks[index].short;
      const year = profile[`work${number}Year`] ?? activeProfileDefaults[`work${number}Year`] ?? baseWorks[index].year;
      const category = profile[`work${number}Category`] ?? activeProfileDefaults[`work${number}Category`] ?? baseWorks[index].category;
      const filter = profile[`work${number}Filter`] || activeProfileDefaults[`work${number}Filter`] || baseWorks[index].filter;
      work.title = title;
      work.short = short;
      work.year = year;
      work.category = category;
      work.filter = filter;
      work.description = profile[`work${number}Description`] ?? activeProfileDefaults[`work${number}Description`] ?? baseWorks[index].description;

      const card = document.querySelector(`.work-card[data-id="${index}"]`);
      if (!card) return;
      card.dataset.category = filter;
      card.querySelectorAll(".work-card-title").forEach(node => { node.textContent = title; });
      const shortNode = card.querySelector(".work-card-short");
      if (shortNode) shortNode.textContent = short;
      const yearNode = card.querySelector(".work-card-year");
      if (yearNode) yearNode.textContent = year || "—";
      card.querySelector(".work-trigger")?.setAttribute("aria-label", `${uiText("openWork", "查看作品")} ${title}`);
    });
    if (typeof commitPage === "function") commitPage();
  }

  function normalizeSocialUrl(value) {
    const raw = String(value || "").trim();
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw)) return raw;
    if (/^\/\//.test(raw)) return `https:${raw}`;
    if (/^[\w-]+(\.[\w-]+)+([/?#].*)?$/i.test(raw)) return `https://${raw}`;
    return "";
  }

  function applySocialLinkHref(anchor, url) {
    if (!anchor) return;
    const safe = normalizeSocialUrl(url);
    if (safe) {
      anchor.setAttribute("href", safe);
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noopener noreferrer");
      anchor.removeAttribute("data-scroll");
      anchor.classList.add("is-external");
    } else {
      anchor.setAttribute("href", "#contact");
      anchor.setAttribute("data-scroll", "");
      anchor.removeAttribute("target");
      anchor.removeAttribute("rel");
      anchor.classList.remove("is-external");
    }
  }

  function renderSocialLinks() {
    applySocialLinkHref(document.querySelector('.social-links a[data-profile="socialX"]'), profile.linkX);
    applySocialLinkHref(document.querySelector('.social-links a[data-profile="socialPixiv"]'), profile.linkPixiv);
    applySocialLinkHref(document.querySelector('.social-links a[data-profile="socialBilibili"]'), profile.linkBilibili);
    applySocialLinkHref(document.querySelector('.site-footer a[data-profile="footerX"]'), profile.linkX);
    applySocialLinkHref(document.querySelector('.site-footer a[data-profile="footerPixiv"]'), profile.linkPixiv);
    applySocialLinkHref(document.querySelector('.site-footer a[data-profile="footerBilibili"]'), profile.linkBilibili);

    const extras = [
      { label: profile.linkWeibo, text: "WEIBO" },
      { label: profile.linkInstagram, text: "INSTAGRAM" },
      { label: profile.linkYoutube, text: "YOUTUBE" },
      { label: profile.linkOtherUrl, text: (profile.linkOtherLabel || "").trim() || "LINK" }
    ].filter(item => normalizeSocialUrl(item.label));

    const heroRow = document.querySelector(".social-links");
    if (heroRow) {
      heroRow.querySelectorAll("[data-social-extra]").forEach(node => node.remove());
      extras.forEach(item => {
        const separator = document.createElement("span");
        separator.dataset.socialExtra = "sep";
        separator.textContent = "/";
        const anchor = document.createElement("a");
        anchor.dataset.socialExtra = "link";
        anchor.textContent = item.text;
        anchor.setAttribute("target", "_blank");
        anchor.setAttribute("rel", "noopener noreferrer");
        anchor.href = normalizeSocialUrl(item.label);
        heroRow.append(separator, anchor);
      });
    }

    const footerRow = document.querySelector(".site-footer a[data-profile=\"footerTop\"]")?.parentElement;
    if (footerRow) {
      footerRow.querySelectorAll("[data-social-extra]").forEach(node => node.remove());
      const topLink = footerRow.querySelector('[data-profile="footerTop"]');
      extras.forEach(item => {
        const anchor = document.createElement("a");
        anchor.dataset.socialExtra = "link";
        anchor.textContent = item.text;
        anchor.setAttribute("target", "_blank");
        anchor.setAttribute("rel", "noopener noreferrer");
        anchor.href = normalizeSocialUrl(item.label);
        footerRow.insertBefore(anchor, topLink || null);
      });
    }
  }

  function renderProfile() {
    profileNodes.forEach(node => {
      const key = node.dataset.profile;
      node.textContent = profile[key] ?? activeProfileDefaults[key] ?? "";
    });
    document.querySelectorAll("[data-placeholder-profile]").forEach(node => {
      const key = node.dataset.placeholderProfile;
      node.placeholder = profile[key] ?? activeProfileDefaults[key] ?? "";
    });
    renderSocialLinks();
    renderWorks();
    if (mailLink) {
      mailLink.textContent = profile.email;
      mailLink.href = `mailto:${profile.email}`;
    }
    if (copyButton) copyButton.dataset.email = profile.email;
    document.title = `${profile.name || "OWlLin"} — Illustration Portfolio`;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", `${profile.name || "OWlLin"} 的插画作品集。${profile.intro || ""}`.trim());
    applyContentSizes();
    applyContentVisibility();
  }

  function populateProfileForm(source = profile) {
    if (!profileForm) return;
    Object.entries(activeProfileDefaults).forEach(([key, fallback]) => {
      const field = profileForm.elements.namedItem(key);
      if (field) field.value = source[key] ?? fallback;
    });
    const emailField = profileForm.elements.namedItem("email");
    if (emailField) emailField.value = source.email || defaultEmail;
  }

  // Editing is enabled only in the local build when opened from this computer.
  // The public GitHub Pages build removes the local UI and sets data-author-build="public".
  const authorModeUnlocked = root.dataset.author === "true";

  function openProfileEditor() {
    if (!profileEditor || authorModeUnlocked !== true) return;
    window.clearTimeout(profileCloseTimer);
    setMenu(false);
    populateProfileForm();
    syncTypeControls();
    syncContentSizeControls();
    profileEditor.classList.remove("is-closing");
    profileTrigger?.setAttribute("aria-expanded", "true");
    if (typeof profileEditor.showModal === "function") profileEditor.showModal();
    else profileEditor.setAttribute("open", "");
    document.body.style.overflow = "hidden";
    if (profileSaveNote) profileSaveNote.textContent = "仅保存在本机浏览器";
    window.setTimeout(() => profileForm?.elements.namedItem("name")?.focus(), 80);
  }

  function closeProfileEditor(restoreFocus = true) {
    if (!profileEditor?.open || profileEditor.classList.contains("is-closing")) return;
    profileTrigger?.setAttribute("aria-expanded", "false");
    const finish = () => {
      profileEditor.close();
      if (restoreFocus) profileTrigger?.focus();
    };
    if (reduceMotion.matches) { finish(); return; }
    profileEditor.classList.add("is-closing");
    profileCloseTimer = window.setTimeout(finish, 390);
  }

  const initialChineseProfile = readStoredProfile("zh-CN") || {};
  buildWorkEditFields();
  upgradeContentFields(document.querySelector("#editor-page-content"));
  const contentTypeGroup = document.querySelector("#editor-page-content .content-type-group");
  const appearanceEditorPage = document.querySelector("#editor-page-appearance");
  if (contentTypeGroup && appearanceEditorPage) {
    appearanceEditorPage.querySelector(".appearance-note")?.after(contentTypeGroup);
  }
  contentSizingReady = true;
  loadProfile(currentLocale, initialChineseProfile);
  renderProfile();
  profileTrigger?.addEventListener("click", openProfileEditor);
  document.querySelectorAll('[data-settings-close="profile"]').forEach(button => button.addEventListener("click", () => closeProfileEditor()));
  profileEditor?.addEventListener("cancel", event => { event.preventDefault(); closeProfileEditor(); });
  profileEditor?.addEventListener("click", event => { if (event.target === profileEditor) closeProfileEditor(); });
  profileEditor?.addEventListener("close", () => {
    profileEditor.classList.remove("is-closing");
    document.body.style.overflow = "";
  });
  profileReset?.addEventListener("click", () => {
    try { localStorage.removeItem(sharedInterfaceCopyStorageKey); } catch (_) {}
    populateProfileForm({ ...activeProfileDefaults, email: activeProfileDefaults.email || defaultEmail });
    contentSizes = {};
    syncContentSizeControls();
    applyContentSizes();
    persistContentSizes();
    if (profileSaveNote) profileSaveNote.textContent = "默认内容已填入，保存后生效";
  });
  const publishStorageKeys = [
    "portfolio-profile",
    "portfolio-profile-en",
    "portfolio-profile-ja",
    "portfolio-profile-zh-TW",
    "portfolio-shared-interface-copy",
    "portfolio-type-groups",
    "portfolio-content-sizes",
    "portfolio-content-visibility",
    "portfolio-logo-settings",
    "portfolio-hero-logo-settings",
    "portfolio-hero",
    "portfolio-appearance",
    "portfolio-theme-motion"
  ];
  function exportPublishConfig() {
    const storage = {};
    publishStorageKeys.forEach(key => {
      try {
        const value = localStorage.getItem(key);
        if (typeof value === "string") storage[key] = value;
      } catch (_) {}
    });
    const version = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const serialized = JSON.stringify({ version, storage }, null, 2).replace(/</g, "\\u003c");
    const source = `/* Published author settings. Generated by the local portfolio editor. */\nwindow.PORTFOLIO_PUBLISH_CONFIG = ${serialized};\n`;
    const blob = new Blob([source], { type: "text/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "site-config.js";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    const sizeKb = Math.max(1, Math.round(blob.size / 1024));
    const message = `已导出 site-config.js（${sizeKb} KB）；覆盖公开版同名文件后再上传`;
    if (profileSaveNote) profileSaveNote.textContent = message;
    showToast("已导出发布配置");
  }
  profileExportRelease?.addEventListener("click", exportPublishConfig);
  profileForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (!profileForm.reportValidity()) return;
    const data = new FormData(profileForm);
    Object.keys(activeProfileDefaults).forEach(key => {
      profile[key] = String(data.get(key) ?? "").trim();
    });
    profile.email = String(data.get("email") ?? "").trim() || defaultEmail;
    persistSharedInterfaceCopy(profile);
    try {
      localStorage.setItem(profileStorageKey(currentLocale), JSON.stringify(profile));
      localStorage.setItem("portfolio-type-groups", JSON.stringify(typeGroups));
      if (profileSaveNote) profileSaveNote.textContent = "已保存，正在应用到页面";
      renderProfile();
      showToast(uiText("profileSaved", "主页信息已保存"));
      window.setTimeout(() => closeProfileEditor(), 120);
    } catch (_) {
      if (profileSaveNote) profileSaveNote.textContent = "浏览器存储空间不足，本次修改未能保存";
      showToast("保存失败，请检查浏览器存储设置");
    }
  });

  // Local audio storage uses IndexedDB because audio files do not belong in localStorage.
  const musicTrigger = document.querySelector(".music-trigger");
  const musicPicker = document.querySelector("#music-picker");
  const musicInput = document.querySelector("#music-local-input");
  const musicTrackName = document.querySelector("#music-track-name");
  const musicTrackMeta = document.querySelector("#music-track-meta");
  const musicPlayButton = document.querySelector("#music-play");
  const musicProgress = document.querySelector("#music-progress");
  const musicCurrentTime = document.querySelector("#music-current-time");
  const musicDuration = document.querySelector("#music-duration");
  const musicVolume = document.querySelector("#music-volume");
  const musicVolumeValue = document.querySelector("#music-volume-value");
  const musicPrevious = document.querySelector("#music-prev");
  const musicNext = document.querySelector("#music-next");
  const musicPlaylistElement = document.querySelector("#music-playlist");
  const musicTrackCount = document.querySelector("#music-track-count");
  const musicRemove = document.querySelector("#music-remove");
  const musicExportPublic = document.querySelector("#music-export-public");
  const musicMessage = document.querySelector("#music-picker-message");
  const musicStatus = document.querySelector(".music-status");
  const musicDisc = document.querySelector(".music-disc");
  const backgroundAudio = document.querySelector("#background-audio");
  const MAX_TRACKS = 10;
  let musicCloseTimer = 0;
  let musicObjectUrl = "";
  let currentMusic = null;
  let musicTracks = [];
  let isSeekingMusic = false;
  let musicUserPaused = false;
  let musicGestureRetryArmed = false;
  let musicGestureRetrying = false;
  let preferredTrackId = "";
  try { preferredTrackId = localStorage.getItem("portfolio-music-current") || ""; } catch (_) {}
  if (backgroundAudio) backgroundAudio.loop = false;

  function openMusicDatabase() {
    return new Promise((resolve, reject) => {
      if (!("indexedDB" in window)) { reject(new Error("IndexedDB unavailable")); return; }
      const request = indexedDB.open("portfolio-local-media", 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains("tracks")) request.result.createObjectStore("tracks", { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Unable to open media database"));
    });
  }

  async function readStoredMusic() {
    const db = await openMusicDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("tracks", "readonly");
      const request = transaction.objectStore("tracks").getAll();
      request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
      request.onerror = () => reject(request.error);
      transaction.oncomplete = () => db.close();
    });
  }

  async function storeMusic(record) {
    const db = await openMusicDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("tracks", "readwrite");
      transaction.objectStore("tracks").put(record);
      transaction.oncomplete = () => { db.close(); resolve(); };
      transaction.onerror = () => { db.close(); reject(transaction.error); };
    });
  }

  async function deleteStoredMusic(id) {
    const db = await openMusicDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("tracks", "readwrite");
      transaction.objectStore("tracks").delete(id);
      transaction.oncomplete = () => { db.close(); resolve(); };
      transaction.onerror = () => { db.close(); reject(transaction.error); };
    });
  }

  function createTrackId() {
    if (window.crypto?.randomUUID) return `track-${window.crypto.randomUUID()}`;
    return `track-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function setRangeFill(input, percent) {
    if (!input) return;
    input.style.setProperty("--range-progress", `${Math.min(100, Math.max(0, percent))}%`);
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  function inferAudioMime(value) {
    const extension = String(value || "").split(/[?#]/)[0].split(".").pop().toLowerCase();
    return {
      mp3: "audio/mpeg", wav: "audio/wav", m4a: "audio/mp4", mp4: "audio/mp4",
      aac: "audio/aac", ogg: "audio/ogg", oga: "audio/ogg", webm: "audio/webm", flac: "audio/flac"
    }[extension] || "audio/mpeg";
  }

  function trackTypeLabel(track) {
    const mime = String(track?.type || "").split(";")[0].trim().toLowerCase();
    return {
      "audio/mpeg": "MP3", "audio/mp3": "MP3", "audio/wav": "WAV", "audio/x-wav": "WAV",
      "audio/mp4": "M4A", "audio/x-m4a": "M4A", "audio/aac": "AAC", "audio/ogg": "OGG",
      "audio/webm": "WEBM", "audio/flac": "FLAC"
    }[mime] || mime.replace("audio/", "").toUpperCase() || "AUDIO";
  }

  function formatTrackSize(bytes) {
    const size = Number(bytes) || 0;
    if (size >= 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  function fileNameFromPath(path) {
    const clean = String(path || "").split(/[?#]/)[0];
    const name = clean.split("/").pop() || "";
    try { return decodeURIComponent(name); } catch (_) { return name; }
  }

  function normalizePublicAudioSrc(value) {
    const raw = String(value || "").trim();
    if (!raw) return "";
    try {
      const resolved = new URL(raw, document.baseURI);
      if (!["http:", "https:", "file:"].includes(resolved.protocol)) return "";
      if (window.location.protocol === "file:" && resolved.protocol !== "file:") return "";
      if (window.location.protocol !== "file:" && resolved.origin !== window.location.origin) return "";
      return resolved.href;
    } catch (_) {
      return "";
    }
  }

  function normalizePublicPlaylist() {
    const rawTracks = window.PORTFOLIO_PUBLIC_PLAYLIST?.tracks;
    if (!Array.isArray(rawTracks)) return [];
    const seen = new Set();
    const normalized = [];
    rawTracks.forEach((item, index) => {
      if (!item || typeof item !== "object" || normalized.length >= MAX_TRACKS) return;
      const src = normalizePublicAudioSrc(item.src);
      if (!src) return;
      let id = typeof item.id === "string" && item.id.trim() ? item.id.trim() : `public-track-${index + 1}`;
      if (seen.has(id)) id = `${id}-${index + 1}`;
      seen.add(id);
      const fileStem = fileNameFromPath(src).replace(/\.[^.]+$/, "");
      const name = typeof item.name === "string" && item.name.trim() ? item.name.trim() : (fileStem || `公开音乐 ${normalized.length + 1}`);
      const type = typeof item.type === "string" && item.type.trim() ? item.type.trim() : inferAudioMime(src);
      normalized.push({
        id,
        name,
        type,
        src,
        path: typeof item.src === "string" ? item.src.trim() : src,
        isPublic: true,
        publicOrder: normalized.length
      });
    });
    return normalized;
  }

  function disarmMusicGestureRetry() {
    if (!musicGestureRetryArmed) return;
    musicGestureRetryArmed = false;
    ["pointerdown", "touchstart", "keydown"].forEach(type => document.removeEventListener(type, retryMusicOnFirstGesture, true));
  }

  async function retryMusicOnFirstGesture() {
    if (musicGestureRetrying || musicUserPaused || !backgroundAudio?.src) return;
    musicGestureRetrying = true;
    try {
      await backgroundAudio.play();
      disarmMusicGestureRetry();
    } catch (_) {
      updateMusicButton();
    } finally {
      musicGestureRetrying = false;
    }
  }

  function armMusicGestureRetry() {
    if (musicGestureRetryArmed) return;
    musicGestureRetryArmed = true;
    ["pointerdown", "touchstart", "keydown"].forEach(type => {
      document.addEventListener(type, retryMusicOnFirstGesture, { capture: true, passive: type !== "keydown" });
    });
  }

  async function attemptAutoMusic() {
    if (!backgroundAudio?.src || musicUserPaused) return false;
    if (!backgroundAudio.paused) {
      disarmMusicGestureRetry();
      return true;
    }
    try {
      await backgroundAudio.play();
      disarmMusicGestureRetry();
      updateMusicButton();
      return true;
    } catch (_) {
      armMusicGestureRetry();
      updateMusicButton();
      return false;
    }
  }

  function updateMusicButton() {
    if (!musicPlayButton || !backgroundAudio) return;
    const playing = !backgroundAudio.paused && !backgroundAudio.ended;
    musicPlayButton.querySelector("span").textContent = playing ? "Ⅱ" : "▶";
    musicPlayButton.setAttribute("aria-label", playing ? "暂停背景音乐" : "播放背景音乐");
    musicPlayButton.disabled = !backgroundAudio.src;
    if (musicPrevious) musicPrevious.disabled = musicTracks.length < 2;
    if (musicNext) musicNext.disabled = musicTracks.length < 2;
    musicStatus?.classList.toggle("is-playing", playing);
    musicDisc?.classList.toggle("is-spinning", playing);
  }

  function setTrackMetadata(record) {
    currentMusic = record || null;
    const loaded = Boolean(record?.blob || record?.src);
    if (musicTrackName) musicTrackName.textContent = loaded ? record.name : "尚未导入音乐";
    if (musicTrackMeta) {
      if (!loaded) {
        musicTrackMeta.textContent = "导入本地音频试听，或把音频写入公开歌单供访客循环播放。";
      } else if (record.isPublic) {
        musicTrackMeta.textContent = `公开歌单 · ${trackTypeLabel(record)} · 访客可听 · 自动顺序循环`;
      } else {
        musicTrackMeta.textContent = `本机导入 · ${trackTypeLabel(record)} · ${formatTrackSize(record.blob?.size)} · 仅保存在当前浏览器`;
      }
    }
    musicStatus?.classList.toggle("is-loaded", loaded);
    if (musicRemove) musicRemove.disabled = !loaded || Boolean(record?.isPublic);
    if (musicProgress) musicProgress.disabled = !loaded;
    if (musicTrackCount) musicTrackCount.textContent = String(musicTracks.length);
    updateMusicButton();
  }

  function setBackgroundMusic(record) {
    if (!backgroundAudio) return;
    backgroundAudio.pause();
    if (musicObjectUrl) {
      URL.revokeObjectURL(musicObjectUrl);
      musicObjectUrl = "";
    }
    backgroundAudio.removeAttribute("src");
    let source = "";
    if (record?.blob) {
      musicObjectUrl = URL.createObjectURL(record.blob);
      source = musicObjectUrl;
    } else if (record?.src) {
      source = record.src;
    }
    if (source) {
      backgroundAudio.src = source;
      backgroundAudio.load();
    }
    if (musicProgress) musicProgress.value = "0";
    if (musicCurrentTime) musicCurrentTime.textContent = "00:00";
    if (musicDuration) musicDuration.textContent = "00:00";
    setRangeFill(musicProgress, 0);
    setTrackMetadata(record);
    renderMusicPlaylist();
  }

  function renderMusicPlaylist() {
    if (!musicPlaylistElement) return;
    musicPlaylistElement.replaceChildren();
    if (musicTrackCount) musicTrackCount.textContent = String(musicTracks.length);
    if (!musicTracks.length) {
      const empty = document.createElement("p");
      empty.className = "music-playlist-empty";
      empty.textContent = "还没有歌曲，点击上方“导入音乐”添加本机试听，或写入 assets/music/playlist.js 发布给访客。";
      musicPlaylistElement.append(empty);
      updateMusicButton();
      return;
    }
    musicTracks.forEach((track, index) => {
      const row = document.createElement("div");
      row.className = "music-track-row";
      row.classList.toggle("is-public", Boolean(track.isPublic));
      row.dataset.trackId = track.id;
      row.classList.toggle("is-current", track.id === currentMusic?.id);

      const select = document.createElement("button");
      select.className = "music-track-select";
      select.type = "button";
      select.dataset.trackId = track.id;
      select.setAttribute("aria-label", `播放 ${track.name}`);
      const number = document.createElement("span");
      number.className = "music-track-index";
      number.textContent = String(index + 1).padStart(2, "0");
      const copy = document.createElement("span");
      copy.className = "music-track-title";
      const title = document.createElement("strong");
      title.textContent = track.name;
      const meta = document.createElement("small");
      meta.textContent = track.isPublic
        ? `${trackTypeLabel(track)} · 公开循环`
        : `${trackTypeLabel(track)} · ${formatTrackSize(track.blob?.size)}`;
      copy.append(title, meta);
      const indicator = document.createElement("i");
      indicator.setAttribute("aria-hidden", "true");
      indicator.textContent = track.id === currentMusic?.id ? "●" : "▶";
      select.append(number, copy, indicator);

      if (track.isPublic) {
        const badge = document.createElement("span");
        badge.className = "music-track-badge";
        badge.textContent = "公开";
        row.append(select, badge);
      } else {
        const remove = document.createElement("button");
        remove.className = "music-track-delete";
        remove.type = "button";
        remove.dataset.trackId = track.id;
        remove.setAttribute("aria-label", `删除 ${track.name}`);
        remove.textContent = "×";
        row.append(select, remove);
      }
      musicPlaylistElement.append(row);
    });
  }

  async function selectMusicTrack(id, play = true) {
    const record = musicTracks.find(track => track.id === id);
    if (!record) return;
    setBackgroundMusic(record);
    try { localStorage.setItem("portfolio-music-current", record.id); } catch (_) {}
    if (play) {
      musicUserPaused = false;
      await startMusic();
    }
  }

  async function moveMusicTrack(direction, play = true) {
    if (!musicTracks.length) return;
    const currentIndex = Math.max(0, musicTracks.findIndex(track => track.id === currentMusic?.id));
    const nextIndex = (currentIndex + direction + musicTracks.length) % musicTracks.length;
    await selectMusicTrack(musicTracks[nextIndex].id, play);
  }

  async function removeMusicTrack(id) {
    const removeIndex = musicTracks.findIndex(track => track.id === id);
    if (removeIndex < 0) return;
    if (musicTracks[removeIndex].isPublic) return;
    const removingCurrent = currentMusic?.id === id;
    if (removingCurrent) backgroundAudio?.pause();
    musicTracks.splice(removeIndex, 1);
    try { await deleteStoredMusic(id); } catch (_) {}
    if (removingCurrent) {
      currentMusic = null;
      const replacement = musicTracks[Math.min(removeIndex, musicTracks.length - 1)];
      if (replacement) setBackgroundMusic(replacement);
      else {
        setBackgroundMusic(null);
        try { localStorage.removeItem("portfolio-music-current"); } catch (_) {}
      }
    } else {
      renderMusicPlaylist();
    }
    if (musicMessage) musicMessage.textContent = `已移除 1 首曲目，歌单中还有 ${musicTracks.length} 首。`;
  }

  function seekMusicFromProgress() {
    if (!backgroundAudio || !musicProgress || !Number.isFinite(backgroundAudio.duration) || backgroundAudio.duration <= 0) return;
    const percent = Number(musicProgress.value) || 0;
    backgroundAudio.currentTime = (percent / 100) * backgroundAudio.duration;
    if (musicCurrentTime) musicCurrentTime.textContent = formatTime(backgroundAudio.currentTime);
    setRangeFill(musicProgress, percent);
  }

  async function startMusic() {
    if (!backgroundAudio?.src) return;
    musicUserPaused = false;
    try {
      await backgroundAudio.play();
      disarmMusicGestureRetry();
      if (musicMessage) musicMessage.textContent = currentMusic?.isPublic
        ? "正在播放公开歌单；播放结束后会自动切到下一首并循环。"
        : "正在播放背景音乐；播放结束后会自动切到下一首并循环。";
    } catch (error) {
      if (error?.name === "AbortError") return;
      armMusicGestureRetry();
      if (musicMessage) musicMessage.textContent = "浏览器拦截了播放，请再次点击播放按钮。";
    }
    updateMusicButton();
  }

  function openMusicPicker() {
    if (!musicPicker || authorModeUnlocked !== true) return;
    window.clearTimeout(musicCloseTimer);
    setMenu(false);
    musicPicker.classList.remove("is-closing");
    musicTrigger?.setAttribute("aria-expanded", "true");
    if (typeof musicPicker.showModal === "function") musicPicker.showModal();
    else musicPicker.setAttribute("open", "");
    document.body.style.overflow = "hidden";
    window.setTimeout(() => musicPlayButton?.focus(), 70);
  }

  function closeMusicPicker(restoreFocus = true) {
    if (!musicPicker?.open || musicPicker.classList.contains("is-closing")) return;
    musicTrigger?.setAttribute("aria-expanded", "false");
    const finish = () => {
      musicPicker.close();
      if (restoreFocus) musicTrigger?.focus();
    };
    if (reduceMotion.matches) { finish(); return; }
    musicPicker.classList.add("is-closing");
    musicCloseTimer = window.setTimeout(finish, 390);
  }

  musicTrigger?.addEventListener("click", openMusicPicker);
  document.querySelectorAll('[data-settings-close="music"]').forEach(button => button.addEventListener("click", () => closeMusicPicker()));
  musicPicker?.addEventListener("cancel", event => { event.preventDefault(); closeMusicPicker(); });
  musicPicker?.addEventListener("click", event => { if (event.target === musicPicker) closeMusicPicker(); });
  musicPicker?.addEventListener("close", () => {
    musicPicker.classList.remove("is-closing");
    document.body.style.overflow = "";
  });
  musicPlayButton?.addEventListener("click", () => {
    if (!backgroundAudio?.src) return;
    if (backgroundAudio.paused) {
      musicUserPaused = false;
      startMusic();
    } else {
      musicUserPaused = true;
      backgroundAudio.pause();
      disarmMusicGestureRetry();
    }
  });
  musicPrevious?.addEventListener("click", () => moveMusicTrack(-1));
  musicNext?.addEventListener("click", () => moveMusicTrack(1));
  musicPlaylistElement?.addEventListener("click", event => {
    const deleteButton = event.target.closest(".music-track-delete");
    if (deleteButton) {
      removeMusicTrack(deleteButton.dataset.trackId);
      return;
    }
    const selectButton = event.target.closest(".music-track-select");
    if (selectButton) selectMusicTrack(selectButton.dataset.trackId, true);
  });
  musicInput?.addEventListener("change", async () => {
    const files = [...(musicInput.files || [])].filter(file => !file.type || file.type.startsWith("audio/"));
    if (!files.length) {
      if (musicMessage) musicMessage.textContent = "请选择浏览器支持的音频文件。";
      return;
    }
    const available = Math.max(0, MAX_TRACKS - musicTracks.length);
    const accepted = files.slice(0, available);
    const importedRecords = [];
    let persistenceFailed = false;
    for (const [index, file] of accepted.entries()) {
      const record = {
        id: createTrackId(),
        name: file.name.replace(/\.[^.]+$/, "") || `本地音乐 ${musicTracks.length + 1}`,
        fileName: file.name,
        type: file.type || "audio/mpeg",
        blob: file,
        savedAt: Date.now() + index
      };
      musicTracks.push(record);
      importedRecords.push(record);
      try { await storeMusic(record); } catch (_) { persistenceFailed = true; }
    }
    sortAndRenderTracks();
    if (importedRecords.length) await selectMusicTrack(importedRecords[0].id, true);
    if (files.length > accepted.length) {
      if (musicMessage) musicMessage.textContent = `歌单最多 10 首，本次已导入 ${accepted.length} 首，超出的 ${files.length - accepted.length} 首未加入。`;
      showToast("歌单已达到 10 首上限");
    } else if (persistenceFailed) {
      if (musicMessage) musicMessage.textContent = "歌曲可在本次浏览期间播放，但浏览器未能长期保存全部文件。";
      showToast("已加入歌单，部分文件无法长期保存");
    } else {
      if (musicMessage) musicMessage.textContent = `已导入 ${accepted.length} 首歌曲，歌单共 ${musicTracks.length} 首。`;
      showToast(`已导入 ${accepted.length} 首音乐`);
    }
    musicInput.value = "";
  });
  musicVolume?.addEventListener("input", () => {
    if (!backgroundAudio) return;
    const value = Number(musicVolume.value) || 0;
    backgroundAudio.volume = value / 100;
    if (musicVolumeValue) musicVolumeValue.textContent = String(value);
    setRangeFill(musicVolume, value);
    try { localStorage.setItem("portfolio-music-volume", String(value)); } catch (_) {}
  });
  musicProgress?.addEventListener("pointerdown", () => { isSeekingMusic = true; });
  musicProgress?.addEventListener("input", seekMusicFromProgress);
  musicProgress?.addEventListener("change", () => { seekMusicFromProgress(); isSeekingMusic = false; });
  musicProgress?.addEventListener("pointerup", () => { isSeekingMusic = false; });
  musicProgress?.addEventListener("pointercancel", () => { isSeekingMusic = false; });
  musicRemove?.addEventListener("click", async () => {
    if (!currentMusic || currentMusic.isPublic) return;
    await removeMusicTrack(currentMusic.id);
    showToast("当前曲目已移除");
  });
  musicExportPublic?.addEventListener("click", () => {
    const source = buildPublicPlaylistSource();
    const blob = new Blob([source], { type: "text/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "playlist.js";
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (musicMessage) {
      musicMessage.textContent = musicTracks.length
        ? "已导出 playlist.js。请把对应音频放进 assets/music/，保持清单中的文件名一致后重新上传网站。"
        : "已导出空的 playlist.js 模板；把音频放进 assets/music/ 并填写曲目即可。";
    }
    showToast("已导出公开歌单 playlist.js");
  });
  backgroundAudio?.addEventListener("play", updateMusicButton);
  backgroundAudio?.addEventListener("pause", updateMusicButton);
  backgroundAudio?.addEventListener("ended", () => moveMusicTrack(1, true));
  backgroundAudio?.addEventListener("loadedmetadata", () => {
    if (musicDuration) musicDuration.textContent = formatTime(backgroundAudio.duration);
    if (musicProgress) musicProgress.disabled = !Number.isFinite(backgroundAudio.duration);
  });
  backgroundAudio?.addEventListener("timeupdate", () => {
    if (isSeekingMusic) return;
    if (musicCurrentTime) musicCurrentTime.textContent = formatTime(backgroundAudio.currentTime);
    if (musicProgress && Number.isFinite(backgroundAudio.duration) && backgroundAudio.duration > 0) {
      const percent = (backgroundAudio.currentTime / backgroundAudio.duration) * 100;
      musicProgress.value = String(percent);
      setRangeFill(musicProgress, percent);
    }
  });
  backgroundAudio?.addEventListener("error", () => {
    if (musicMessage) musicMessage.textContent = "这个音频格式无法在当前浏览器中播放，请换一个文件。";
    updateMusicButton();
  });
  let initialMusicVolume = 62;
  try {
    const savedVolumeRaw = localStorage.getItem("portfolio-music-volume");
    if (savedVolumeRaw !== null && savedVolumeRaw !== "") {
      const savedVolume = Number(savedVolumeRaw);
      if (Number.isFinite(savedVolume) && savedVolume >= 0 && savedVolume <= 100) initialMusicVolume = savedVolume;
    }
  } catch (_) {}
  if (musicVolume) musicVolume.value = String(initialMusicVolume);
  if (musicVolumeValue) musicVolumeValue.textContent = String(initialMusicVolume);
  setRangeFill(musicVolume, initialMusicVolume);
  setRangeFill(musicProgress, 0);
  if (backgroundAudio) backgroundAudio.volume = initialMusicVolume / 100;

  function sortAndRenderTracks() {
    musicTracks.sort((a, b) => {
      if (a.isPublic && b.isPublic) return (a.publicOrder ?? 0) - (b.publicOrder ?? 0);
      if (a.isPublic !== b.isPublic) return a.isPublic ? -1 : 1;
      return (a.savedAt || 0) - (b.savedAt || 0);
    });
    renderMusicPlaylist();
  }

  function extensionForAudio(type, fileName = "") {
    const fromName = String(fileName || "").match(/\.([a-z0-9]{2,5})$/i);
    if (fromName) return fromName[1].toLowerCase();
    return {
      "audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/wav": "wav", "audio/x-wav": "wav",
      "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac",
      "audio/ogg": "ogg", "audio/webm": "webm", "audio/flac": "flac"
    }[String(type || "").split(";")[0].trim().toLowerCase()] || "mp3";
  }

  function suggestedAudioFilename(track) {
    const original = String(track?.fileName || "").trim();
    const stem = String(original || track?.name || "track").replace(/\.[^.]+$/, "").replace(/[\\/:*?"<>|\s]+/g, "-").replace(/^-+|-+$/g, "") || "track";
    return `${stem}.${extensionForAudio(track?.type, original)}`;
  }

  function relativePathForPublicTrack(track) {
    const raw = String(track?.path || "").trim();
    if (raw && !/^[a-z][a-z0-9+.-]*:/i.test(raw)) return raw.replace(/^\/+/, "");
    try {
      return new URL(track.src).pathname.replace(/^\/+/, "");
    } catch (_) {
      return `assets/music/${suggestedAudioFilename(track)}`;
    }
  }

  function buildPublicPlaylistSource() {
    const lines = musicTracks.slice(0, MAX_TRACKS).map((track, index) => {
      const src = track.isPublic ? relativePathForPublicTrack(track) : `assets/music/${suggestedAudioFilename(track)}`;
      const id = track.id || `track-${String(index + 1).padStart(2, "0")}`;
      return `    { id: ${JSON.stringify(id)}, name: ${JSON.stringify(track.name || `Track ${index + 1}`)}, type: ${JSON.stringify(track.type || inferAudioMime(src))}, src: ${JSON.stringify(src)} }`;
    });
    return `window.PORTFOLIO_PUBLIC_PLAYLIST = {\n  tracks: [${lines.length ? `\n${lines.join(",\n")}\n  ` : ""}]\n};\n`;
  }

  musicTracks = normalizePublicPlaylist();
  renderMusicPlaylist();
  (async () => {
    let records = [];
    try {
      records = await readStoredMusic();
    } catch (_) {}
    const validTracks = Array.isArray(records) ? records.filter(record => record?.blob) : [];
    const localTracks = [];
    for (const [index, record] of validTracks.entries()) {
      if (record.id === "background") {
        record.id = createTrackId();
        record.savedAt = record.savedAt || Date.now() + index;
        try { await storeMusic(record); } catch (_) {}
        try { await deleteStoredMusic("background"); } catch (_) {}
      }
      if (musicTracks.length + localTracks.length < MAX_TRACKS) localTracks.push(record);
    }
    musicTracks = [...musicTracks, ...localTracks].slice(0, MAX_TRACKS);
    sortAndRenderTracks();
    if (!musicTracks.length) return;
    const initialTrack = musicTracks.find(track => track.id === preferredTrackId) || musicTracks[0];
    setBackgroundMusic(initialTrack);
    attemptAutoMusic();
  })();

  const hero = document.querySelector(".hero");
  const heroScene = document.querySelector(".hero-scene");
  const heroBase = document.querySelector(".hero-base");
  const characterImages = [...document.querySelectorAll(".character-layer img")];
  const heroFeaturedTitle = document.querySelector("#hero-featured-title");
  const heroSwitchTrigger = document.querySelector(".hero-switch-trigger");
  const heroPicker = document.querySelector("#hero-picker");
  const heroPickerClose = document.querySelector(".hero-picker-close");
  const heroPickerNote = document.querySelector(".hero-picker-note");
  const heroChoices = [...document.querySelectorAll("[data-hero-choice]")];
  const heroUpload = document.querySelector("#hero-upload");
  const heroUploadPreview = document.querySelector("#hero-upload-preview");
  const heroUploadChoice = document.querySelector(".hero-choice-upload");
  const heroPresets = {
    cosmic: { src: "assets/hero-cosmic.jpg", label: "STARGAZERS" },
    pink: { src: "assets/hero-pink-garden.jpg", label: "PINK ECHO" },
    winter: { src: "assets/work-winter-tail.png", label: "WINTER'S TAIL" }
  };
  let heroCloseTimer = 0;
  let heroSwapTimer = 0;
  let heroLoadToken = 0;

  function markActiveHero(kind) {
    heroChoices.forEach(choice => {
      const active = choice.dataset.heroChoice === kind;
      choice.classList.toggle("is-active", active);
      choice.setAttribute("aria-pressed", String(active));
    });
    heroUploadChoice?.classList.toggle("is-active", kind === "custom");
  }

  function persistHero(kind, src) {
    try {
      localStorage.setItem("portfolio-hero", JSON.stringify({ kind, src }));
      if (heroPickerNote) heroPickerNote.textContent = "当前主视觉已保存；下次打开网站时会自动恢复。";
      return true;
    } catch (_) {
      if (heroPickerNote) heroPickerNote.textContent = "图片较大，本次打开期间可正常使用，但浏览器未能长期保存。";
      return false;
    }
  }

  function setHeroVisual(kind, src, label, options = {}) {
    if (!hero || !heroBase || !src) return;
    const { persist = true, animate = true } = options;
    const token = ++heroLoadToken;
    window.clearTimeout(heroSwapTimer);
    if (animate && !reduceMotion.matches) heroScene?.classList.add("is-changing");

    const finish = () => {
      if (token !== heroLoadToken) return;
      hero.dataset.heroImage = kind;
      heroBase.classList.remove("is-loading");
      requestAnimationFrame(() => heroScene?.classList.remove("is-changing"));
    };

    heroBase.classList.add("is-loading");
    heroBase.onload = finish;
    heroBase.onerror = finish;
    heroBase.src = src;
    characterImages.forEach(image => { image.src = src; });
    if (heroFeaturedTitle) heroFeaturedTitle.textContent = label;
    markActiveHero(kind);
    if (persist) persistHero(kind, src);
    heroSwapTimer = window.setTimeout(finish, 900);
  }

  function openHeroPicker() {
    if (!heroPicker || authorModeUnlocked !== true) return;
    window.clearTimeout(heroCloseTimer);
    setMenu(false);
    heroPicker.classList.remove("is-closing");
    heroSwitchTrigger?.setAttribute("aria-expanded", "true");
    if (typeof heroPicker.showModal === "function") heroPicker.showModal();
    else heroPicker.setAttribute("open", "");
    document.body.style.overflow = "hidden";
    window.setTimeout(() => heroPickerClose?.focus(), 60);
  }

  function closeHeroPicker(restoreFocus = true) {
    if (!heroPicker?.open || heroPicker.classList.contains("is-closing")) return;
    heroSwitchTrigger?.setAttribute("aria-expanded", "false");
    if (reduceMotion.matches) {
      heroPicker.close();
      if (restoreFocus) heroSwitchTrigger?.focus();
      return;
    }
    heroPicker.classList.add("is-closing");
    heroCloseTimer = window.setTimeout(() => {
      heroPicker.close();
      if (restoreFocus) heroSwitchTrigger?.focus();
    }, 390);
  }

  heroSwitchTrigger?.addEventListener("click", openHeroPicker);
  heroPickerClose?.addEventListener("click", () => closeHeroPicker());
  heroPicker?.addEventListener("cancel", event => { event.preventDefault(); closeHeroPicker(); });
  heroPicker?.addEventListener("click", event => { if (event.target === heroPicker) closeHeroPicker(); });
  heroPicker?.addEventListener("close", () => {
    heroPicker.classList.remove("is-closing");
    document.body.style.overflow = "";
  });
  heroChoices.forEach(choice => choice.addEventListener("click", () => {
    const kind = choice.dataset.heroChoice;
    const preset = heroPresets[kind];
    if (!preset) return;
    setHeroVisual(kind, preset.src, preset.label);
    window.setTimeout(() => closeHeroPicker(), 115);
  }));

  heroUpload?.addEventListener("change", () => {
    const file = heroUpload.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      const src = String(reader.result || "");
      if (!src) return;
      if (heroUploadPreview) heroUploadPreview.src = src;
      setHeroVisual("custom", src, "YOUR ARTWORK");
      window.setTimeout(() => closeHeroPicker(), 170);
    });
    reader.readAsDataURL(file);
  });

  try {
    const savedHero = JSON.parse(localStorage.getItem("portfolio-hero") || "null");
    if (savedHero && ["cosmic", "pink", "winter", "custom"].includes(savedHero.kind) && typeof savedHero.src === "string") {
      const label = savedHero.kind === "custom" ? "YOUR ARTWORK" : heroPresets[savedHero.kind]?.label || "STARGAZERS";
      if (savedHero.kind !== "cosmic") setHeroVisual(savedHero.kind, savedHero.src, label, { persist: false, animate: false });
      if (savedHero.kind === "custom" && heroUploadPreview) heroUploadPreview.src = savedHero.src;
    }
  } catch (_) {}

  function setMenu(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    const label = menuToggle.querySelector(".sr-only");
    if (label) label.textContent = open ? "关闭菜单" : "打开菜单";
    mobileNav.classList.toggle("is-open", open);
  }
  menuToggle?.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
  navLinks.forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menuToggle.focus();
    }
  });

  function getPageSize() { return compactQuery.matches ? 3 : 4; }
  function getFilteredCards() { return activeFilter === "all" ? cards : cards.filter(card => card.dataset.category === activeFilter); }
  function getPageCount() { return Math.max(1, Math.ceil(getFilteredCards().length / getPageSize())); }

  function buildPageButtons() {
    if (!pageNumbers) return;
    pageNumbers.innerHTML = "";
    for (let page = 1; page <= getPageCount(); page += 1) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "page-number";
      button.dataset.pageNumber = String(page);
      button.textContent = String(page);
      button.setAttribute("aria-label", `第 ${page} 页`);
      button.setAttribute("aria-current", page === currentPage ? "page" : "false");
      button.addEventListener("click", () => goToPage(page));
      pageNumbers.appendChild(button);
    }
  }

  function commitPage() {
    const filtered = getFilteredCards();
    const size = getPageSize();
    const pageCount = getPageCount();
    currentPage = Math.min(Math.max(1, currentPage), pageCount);
    const start = (currentPage - 1) * size;
    const visibleCards = filtered.slice(start, start + size);
    cards.forEach(card => {
      card.classList.add("is-hidden");
      card.classList.remove("is-entering");
    });
    visibleCards.forEach((card, index) => {
      card.classList.remove("is-hidden");
      card.style.animationDelay = `${index * 55}ms`;
      requestAnimationFrame(() => card.classList.add("is-entering"));
    });
    buildPageButtons();
    pageButtons.forEach(button => {
      const isPrev = button.dataset.pageAction === "prev";
      button.disabled = isPrev ? currentPage <= 1 : currentPage >= pageCount;
    });
    if (workCount) workCount.textContent = `${String(filtered.length).padStart(2, "0")} WORKS`;
    galleryStage?.classList.remove("is-switching");
  }

  function goToPage(page, animate = true, force = false) {
    const nextPage = Math.min(Math.max(1, page), getPageCount());
    if (!force && nextPage === currentPage && galleryStage && !galleryStage.classList.contains("is-switching")) {
      buildPageButtons();
      return;
    }
    window.clearTimeout(switchTimer);
    currentPage = nextPage;
    if (!animate || reduceMotion.matches || !galleryStage) { commitPage(); return; }
    galleryStage.classList.add("is-switching");
    switchTimer = window.setTimeout(commitPage, 170);
  }

  filters.forEach(button => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter || "all";
      filters.forEach(item => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      currentPage = 1;
      goToPage(1, true, true);
    });
  });
  pageButtons.forEach(button => {
    button.addEventListener("click", () => goToPage(currentPage + (button.dataset.pageAction === "next" ? 1 : -1)));
  });
  compactQuery.addEventListener?.("change", () => { currentPage = 1; commitPage(); });
  commitPage();

  const lightbox = document.querySelector("#lightbox");
  const lightboxImage = document.querySelector("#lightbox-image");
  const lightboxTitle = document.querySelector("#lightbox-title");
  const lightboxCategory = document.querySelector("#lightbox-category");
  const lightboxDescription = document.querySelector("#lightbox-description");
  const lightboxYear = document.querySelector("#lightbox-year");
  const lightboxCount = document.querySelector(".lightbox-count");
  let currentWork = 0;
  let closeTimer = 0;

  function showWork(index) {
    currentWork = (index + works.length) % works.length;
    const work = works[currentWork];
    if (lightboxImage) { lightboxImage.src = work.image; lightboxImage.alt = `${work.title} 高清作品预览`; }
    if (lightboxTitle) lightboxTitle.textContent = work.title;
    if (lightboxCategory) lightboxCategory.textContent = work.category;
    if (lightboxDescription) lightboxDescription.textContent = work.description;
    if (lightboxYear) lightboxYear.textContent = work.year || "—";
    if (lightboxCount) lightboxCount.textContent = `${String(currentWork + 1).padStart(2, "0")} / ${String(works.length).padStart(2, "0")}`;
    const workKey = `work${currentWork + 1}`;
    [lightboxTitle, lightboxCategory, lightboxDescription, lightboxYear].forEach(node => {
      if (node) node.dataset.workKey = workKey;
    });
    applyContentSizes();
    if (lightboxImage) {
      lightboxImage.style.animation = "none";
      requestAnimationFrame(() => { lightboxImage.style.animation = ""; });
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    window.clearTimeout(closeTimer);
    lightbox.classList.remove("is-closing");
    showWork(index);
    if (typeof lightbox.showModal === "function") lightbox.showModal();
    else lightbox.setAttribute("open", "");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox?.open || lightbox.classList.contains("is-closing")) return;
    if (reduceMotion.matches) { lightbox.close(); return; }
    lightbox.classList.add("is-closing");
    closeTimer = window.setTimeout(() => lightbox.close(), 360);
  }

  cards.forEach(card => card.querySelector(".work-trigger")?.addEventListener("click", () => openLightbox(Number(card.dataset.id))));
  document.querySelector(".lightbox-close")?.addEventListener("click", closeLightbox);
  document.querySelector(".lightbox-arrow.prev")?.addEventListener("click", () => showWork(currentWork - 1));
  document.querySelector(".lightbox-arrow.next")?.addEventListener("click", () => showWork(currentWork + 1));
  lightbox?.addEventListener("cancel", event => { event.preventDefault(); closeLightbox(); });
  lightbox?.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
  lightbox?.addEventListener("close", () => {
    lightbox.classList.remove("is-closing");
    document.body.style.overflow = "";
  });
  lightbox?.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") showWork(currentWork - 1);
    if (event.key === "ArrowRight") showWork(currentWork + 1);
  });

  const languageSwitch = document.querySelector(".language-switch");
  const languageTrigger = document.querySelector(".language-trigger");
  const languageMenu = document.querySelector("#language-menu");
  const languageButtons = [...document.querySelectorAll("[data-locale]")];
  const langCurrent = document.querySelector(".lang-current");

  function setLanguageMenu(open, focusFirst = false) {
    if (!languageMenu || !languageTrigger) return;
    languageMenu.classList.toggle("is-open", open);
    languageTrigger.setAttribute("aria-expanded", String(open));
    if (open && focusFirst) requestAnimationFrame(() => languageButtons[0]?.focus());
  }

  function localizeInterface() {
    const setText = (selector, text) => {
      const node = document.querySelector(selector);
      if (node && text) node.textContent = text;
    };
    const setLabel = (node, text) => {
      if (node && text) node.setAttribute("aria-label", text);
    };
    const closeMenuLabel = currentLocale === "en" ? "Close menu" : currentLocale === "ja" ? "メニューを閉じる" : currentLocale === "zh-TW" ? "關閉選單" : "关闭菜单";
    const mainNavLabel = currentLocale === "en" ? "Main navigation" : currentLocale === "ja" ? "メインナビゲーション" : currentLocale === "zh-TW" ? "主要導覽" : "主导航";
    const mobileNavLabel = currentLocale === "en" ? "Mobile navigation" : currentLocale === "ja" ? "モバイルナビゲーション" : currentLocale === "zh-TW" ? "行動版導覽" : "移动端导航";
    const aboutLabels = {
      en: ["Tools", "Practice", "Location"],
      ja: ["使用ツール", "制作分野", "所在地"],
      "zh-TW": ["常用工具", "創作方向", "所在地"],
      "zh-CN": ["常用工具", "创作方向", "所在地"]
    }[currentLocale] || [];
    document.querySelectorAll(".tool-list dt").forEach((node, index) => { if (aboutLabels[index]) node.textContent = aboutLabels[index]; });

    setText(".profile-edit-trigger .utility-label", uiText("edit", "编辑"));
    setText(".music-trigger .utility-label", uiText("music", "音乐"));
    setLabel(languageTrigger, uiText("language", "切换语言"));
    setLabel(document.querySelector(".profile-edit-trigger"), uiText("editHome", "编辑主页信息"));
    setLabel(document.querySelector(".music-trigger"), uiText("musicTitle", "背景音乐"));
    setLabel(document.querySelector(".theme-toggle"), root.dataset.theme === "dark" ? uiText("themeToLight", "切换到浅色模式") : uiText("themeToDark", "切换到深色模式"));
    setLabel(document.querySelector(".desktop-nav"), mainNavLabel);
    setLabel(document.querySelector(".mobile-nav"), mobileNavLabel);
    setLabel(menuToggle, menuToggle?.getAttribute("aria-expanded") === "true" ? closeMenuLabel : uiText("openMenu", "打开菜单"));
    setLabel(document.querySelector(".filter-bar"), uiText("filterWorks", "筛选作品分类"));
    pageButtons.forEach(button => setLabel(button, button.dataset.pageAction === "prev" ? uiText("previousPage", "上一页") : uiText("nextPage", "下一页")));
    pageNumbers?.setAttribute("aria-label", uiText("worksPage", "作品分页"));
    setLabel(document.querySelector(".lightbox-close"), uiText("closeLightbox", "关闭灯箱"));
    setLabel(document.querySelector(".lightbox-arrow.prev"), uiText("previousWork", "上一件作品"));
    setLabel(document.querySelector(".lightbox-arrow.next"), uiText("nextWork", "下一件作品"));
    setLabel(document.querySelector("#hero-picker"), uiText("changeHome", "切换主页视觉"));
    setLabel(document.querySelector(".hero-switch-trigger"), uiText("changeHome", "切换主页视觉"));
    setText("#hero-picker-title", uiText("changeHome", "切换主页视觉"));
    setText(".hero-picker-note", uiText("pickerNote", "上传内容只保存在当前浏览器中"));
    setLabel(document.querySelector(".settings-close"), uiText("closeEditor", "关闭主页信息编辑器"));
    const editorTabKeys = { content: "contentTab", logo: "logoTab", appearance: "appearanceTab", interface: "interfaceTab", social: "socialTab" };
    document.querySelectorAll("[data-editor-tab]").forEach(tab => {
      const key = editorTabKeys[tab.dataset.editorTab];
      if (key) tab.textContent = uiText(key, tab.textContent);
    });
    setText("#editor-page-logo .appearance-note span", uiText("logoTitle", "标志 Logo"));
    setText("#editor-page-logo .appearance-note p", uiText("logoIntro", "这里单独管理页头与页脚的标志。"));
    const legalCopy = localization?.legal?.[currentLocale] || localization?.legal?.["zh-CN"];
    document.querySelectorAll("[data-legal]").forEach(node => {
      const text = legalCopy?.[node.dataset.legal];
      if (typeof text === "string" && text.trim()) node.textContent = text;
    });
    const themeMode = root.dataset.theme === "dark" ? "dark" : "light";
    setTheme(themeMode, false);
  }

  function applyLocale(locale, options = {}) {
    const { persist = true, reopenMenu = false } = options;
    const nextLocale = supportedLocales.includes(locale) ? locale : "zh-CN";
    const identity = currentProfileIdentity();
    currentLocale = nextLocale;
    loadProfile(currentLocale, identity);
    root.lang = localization?.meta?.[currentLocale]?.htmlLang || currentLocale;
    document.documentElement.lang = root.lang;
    if (persist) {
      try { localStorage.setItem(localeStorageKey, currentLocale); } catch (_) {}
    }
    languageButtons.forEach(button => {
      const active = button.dataset.locale === currentLocale;
      button.setAttribute("aria-checked", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    if (langCurrent) langCurrent.textContent = localization?.meta?.[currentLocale]?.short || "中";
    localizeInterface();
    renderProfile();
    buildWorkEditFields();
    upgradeContentFields(document.querySelector("#editor-page-content"));
    populateProfileForm();
    syncContentSizeControls();
    applyContentSizes();
    commitPage();
    if (lightbox?.open) showWork(currentWork);
    if (reopenMenu) setLanguageMenu(false);
  }

  languageTrigger?.addEventListener("click", event => {
    event.stopPropagation();
    const open = languageTrigger.getAttribute("aria-expanded") !== "true";
    setLanguageMenu(open);
  });
  languageButtons.forEach(button => button.addEventListener("click", () => {
    const locale = button.dataset.locale;
    if (!locale || locale === currentLocale) {
      setLanguageMenu(false);
      return;
    }
    setLanguageMenu(false);
    applyLocale(locale);
  }));
  document.addEventListener("pointerdown", event => {
    if (!languageSwitch?.contains(event.target)) setLanguageMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (!languageMenu?.classList.contains("is-open")) return;
    const currentIndex = languageButtons.indexOf(document.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      setLanguageMenu(false);
      languageTrigger?.focus();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = currentIndex < 0 ? 0 : currentIndex;
    if (event.key === "ArrowDown") nextIndex = (nextIndex + 1) % languageButtons.length;
    if (event.key === "ArrowUp") nextIndex = (nextIndex - 1 + languageButtons.length) % languageButtons.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = languageButtons.length - 1;
    languageButtons[nextIndex]?.focus();
  });

  applyLocale(currentLocale, { persist: false });

  copyButton?.addEventListener("click", async () => {
    const email = copyButton.dataset.email || "";
    try { await navigator.clipboard.writeText(email); }
    catch (_) {
      const input = document.createElement("textarea");
      input.value = email;
      input.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    showToast("邮箱已复制", 1800);
  });

  const revealItems = [...document.querySelectorAll(".reveal")];
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: .1, rootMargin: "0px 0px -6% 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  requestAnimationFrame(() => requestAnimationFrame(() => {
    root.classList.add("is-page-ready");
    root.classList.remove("is-booting");
  }));
})();
