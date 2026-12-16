// Keep the selected color theme available across visits.
const themeStorageKey = "north-star-theme";

// Read the saved preference, accept only supported theme names, and fall back
// to light mode while returning any storage error for the caller to report.
function readSavedTheme() {
  try {
    const theme = localStorage.getItem(themeStorageKey);
    return {
      theme: theme === "dark" || theme === "light" ? theme : "light",
      error: null,
    };
  } catch (error) {
    return { theme: "light", error };
  }
}

// Store the selected theme and return a result that lets the caller handle
// browser storage failures without interrupting the visual theme change.
function saveTheme(theme) {
  try {
    localStorage.setItem(themeStorageKey, theme);
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}
