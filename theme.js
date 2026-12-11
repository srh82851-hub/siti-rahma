(function() {
  function initThemeSwitch() {
    const saved = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", saved);
    document.body.classList.toggle("dark", saved === "dark");

    const nav = document.querySelector("#site-header nav, header nav");
    if (!nav || document.getElementById("sr-theme-switch")) return;

    const sw = document.createElement("div");
    sw.id = "sr-theme-switch";
    sw.setAttribute("role", "button");
    sw.setAttribute("tabindex", "0");
    sw.title = "Ganti Mode Terang / Gelap";
    sw.innerHTML = '<span class="sr-icon-circle">' + (saved === "dark" ? "🌙" : "☀️") + '</span><span class="sr-label">' + (saved === "dark" ? "Gelap" : "Terang") + '</span>';
    nav.appendChild(sw);

    const iconEl = sw.querySelector(".sr-icon-circle");
    const labelEl = sw.querySelector(".sr-label");

    sw.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      document.body.classList.toggle("dark", next === "dark");
      iconEl.textContent = next === "dark" ? "🌙" : "☀️";
      labelEl.textContent = next === "dark" ? "Gelap" : "Terang";
      localStorage.setItem("theme", next);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initThemeSwitch);
  } else {
    initThemeSwitch();
  }
})();
