// Google Analytics for the main site, in a file of its own because the content policy blocks inline scripts.
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }

// Wedding pages are private. They start from ellie.html, which doesn't have this, except on the dev server.
if (!/^\/(ellie|wedding)(\/|$)/i.test(window.location.pathname)) {
  gtag('js', new Date());
  gtag('config', 'G-PC7YCSEE0J');

  const script = document.createElement('script');
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-PC7YCSEE0J';
  document.head.append(script);
}
