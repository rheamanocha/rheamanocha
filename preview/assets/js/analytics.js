// Google Analytics 4. Runs only on the live site, never on /preview/ or local copies.
(() => {
  const ID = 'G-Y5FGH2ELTD';
  if (!ID || !/^(www\.)?rheamanocha\.me$/.test(location.hostname) || location.pathname.startsWith('/preview/') || window.top !== window) return;

  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', ID, { send_page_view: false });

  // The portfolio switches pages with #hashes, so report each one as its own page.
  let last = '';
  const view = () => setTimeout(() => {
    const url = location.origin + location.pathname + location.hash.slice(1);
    if (url === last) return;
    last = url;
    gtag('event', 'page_view', { page_location: url, page_title: document.title });
  }, 300);
  addEventListener('hashchange', view);
  addEventListener('load', view);
})();
