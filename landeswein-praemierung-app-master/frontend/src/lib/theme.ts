export function applyTheme() {
  if (
    localStorage.theme === "dark" ||
    (!("theme" in localStorage) &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  ) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

export function applyLightMode() {
  localStorage.theme = "light";
  applyTheme();
}

export function applyDarkMode() {
  localStorage.theme = "dark";
  applyTheme();
}

export function applySystemMode() {
  localStorage.removeItem("theme");
  applyTheme();
}
