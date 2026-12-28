// The app and the site home page both use the neutral privacy.html URL.
// Direct language links always win, even if storage is disabled.
(() => {
  const key = "orbitdose-privacy.language";
  const current = document.documentElement.lang;
  const url = new URL(location.href);

  function browserLanguage() {
    const locales = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const locale of locales) {
      const [language, scriptOrRegion] = locale.toLowerCase().split("-");
      if (language === "en") return "en";
      if (language === "zh" && !["hant", "tw", "hk", "mo"].includes(scriptOrRegion)) {
        return "zh-CN";
      }
    }
    return "en";
  }

  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {
    // Private browsing can prevent access to storage.
  }

  const preferred = saved === "en" || saved === "zh-CN" ? saved : browserLanguage();
  if (current === "en" && url.searchParams.get("lang") !== "en" && preferred === "zh-CN") {
    location.replace("privacy-zh-CN.html" + url.hash);
    return;
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (saved) document.querySelector("[data-reset]").hidden = false;
  });

  document.addEventListener("click", event => {
    const link = event.target.closest("a[data-language]");
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const choice = link.dataset.language;
    try {
      if (choice === "auto") localStorage.removeItem(key);
      else localStorage.setItem(key, choice);
      document.querySelector("[data-reset]").hidden = choice === "auto";
    } catch {
      // The link still opens the chosen version without saving a preference.
    }

    const useChinese = choice === "auto" && browserLanguage() === "zh-CN";
    const target = new URL(useChinese ? "privacy-zh-CN.html" : link.href, location.href);
    target.hash = location.hash;
    event.preventDefault();
    if (target.href !== location.href) location.replace(target.href);
  });
})();
