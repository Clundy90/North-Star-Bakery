// Apply a theme to the document root so the page and viewport update together.
// Keep the button's pressed state and label synchronized with the active mode.
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  const toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    const darkModeIsActive = theme === "dark";
    toggle.setAttribute("aria-pressed", String(darkModeIsActive));
    toggle.textContent = darkModeIsActive ? "Light mode" : "Dark mode";
  }
}

// Initialize the page from its saved preference; keep the light-mode fallback
// if storage is unavailable and report that failure in the console.
function initializeTheme() {
  const result = readSavedTheme();
  applyTheme(result.theme);

  if (result.error) {
    console.warn(
      "The saved theme could not be read; light mode is active.",
      result.error,
    );
  }
}
