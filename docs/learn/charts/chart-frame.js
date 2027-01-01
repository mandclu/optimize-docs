/**
 * Fits a chart into the documentation page that shows it in an iframe.
 *
 * It follows the light or dark mode of the page, and gives the iframe the
 * height of the chart. Opened by itself, a chart follows the system setting.
 */
(() => {
  const root = document.documentElement;
  let frame = null;
  try {
    frame = window.frameElement;
  }
  catch {
    // The page around it is on another site, and can't be read.
  }
  if (!frame) {
    root.removeAttribute('data-theme');
    return;
  }

  root.classList.add('embedded');
  const panel = new URLSearchParams(window.location.search).get('panel');
  if (panel === '1' || panel === '2') {
    root.classList.add(`only-panel-${panel}`);
  }

  const page = frame.ownerDocument;
  const followPage = () => {
    const dark = page.body.getAttribute('data-md-color-scheme') === 'slate';
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    const background = page.defaultView.getComputedStyle(page.body).backgroundColor;
    root.style.setProperty('--bg', background);
    root.style.setProperty('--surface', background);
  };
  followPage();
  new MutationObserver(followPage).observe(page.body, {
    attributes: true,
    attributeFilter: ['data-md-color-scheme'],
  });

  document.addEventListener('DOMContentLoaded', () => {
    const fit = () => {
      const height = Math.ceil(document.body.getBoundingClientRect().height);
      if (height > 0) {
        frame.style.height = `${height}px`;
      }
    };
    new ResizeObserver(fit).observe(document.body);
    fit();
  });
})();
