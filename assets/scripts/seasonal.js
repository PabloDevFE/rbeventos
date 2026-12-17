(() => {
  // Altere apenas para false para recuperar as cores originais e retirar os enfeites.
  const SEASONAL_THEME_ENABLED = true;
  if (!SEASONAL_THEME_ENABLED) return;

  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('../styles/seasonal.css?v=20261207-2', document.currentScript.src).href;
  document.head.appendChild(stylesheet);
  document.documentElement.classList.add('seasonal-holidays');

  const header = document.querySelector('.main-header');
  if (!header) return;
  const greeting = document.createElement('p');
  greeting.className = 'seasonal-greeting';
  greeting.textContent = 'Boas festas! Que 2027 traga novas conquistas.';
  header.before(greeting);
})();
