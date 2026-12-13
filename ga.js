/* Google Analytics 4 for travelingcalifornian.com
   Paste the Measurement ID from Google Analytics (Admin > Data streams > your web stream) below.
   Until it is set, nothing is loaded and no data is sent. */
(function () {
  var GA_ID = 'G-W1DQFZ6JVN';
  if (!/^G-[A-Z0-9]+$/.test(GA_ID) || GA_ID === 'G-XXXXXXXXXX') return;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);
})();
