
// =====================================
// SIGNCONNECT 360 — THEME SWITCHER
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const themeToggle = document.getElementById("themeToggle");

    // Load previously saved theme
    const savedTheme = localStorage.getItem("signconnect-theme") || "dark";

    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);

        localStorage.setItem("signconnect-theme", theme);

        if (themeToggle) {
            const isDark = theme === "dark";

            themeToggle.textContent = isDark
                ? "☀ Light Mode"
                : "☾ Dark Mode";

            themeToggle.setAttribute("aria-label",
                isDark ? "Switch to light theme" : "Switch to dark theme"
            );

            themeToggle.setAttribute("aria-pressed", String(!isDark));
        }
    }

    // Apply theme when website loads
    applyTheme(savedTheme);

    // Switch theme when button is clicked
    themeToggle?.addEventListener("click", () => {
        const currentTheme =
            document.documentElement.getAttribute("data-theme") || "dark";

        const newTheme = currentTheme === "dark" ? "light" : "dark";

        applyTheme(newTheme);
    });

    console.log("SignConnect 360 theme initialized.");
});
