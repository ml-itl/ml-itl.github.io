// Runs before first paint. Marks that scripts run, and applies the saved theme.
// Light is the default; the toggle remembers a choice.
document.documentElement.dataset.js = '';
try {
  const theme = localStorage.getItem('theme');
  if (theme) document.documentElement.dataset.theme = theme;
} catch {}
