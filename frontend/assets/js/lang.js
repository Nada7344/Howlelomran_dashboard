// =====================================================
// ARABIC / ENGLISH SWITCH
// Same behaviour as the original static site:
//  - the choice is stored in localStorage under "hawal_lang"
//  - <html lang> and <html dir> are switched
//  - Bootstrap is swapped between the RTL and LTR builds
//  - text is swapped using data-ar / data-en attributes
//  - tooltips and aria-labels use data-tooltip-ar/en and data-aria-ar/en
//  - image alt text uses data-alt-ar/en, and meta tag content uses data-content-ar/en
// =====================================================
(function () {
  var STORAGE_KEY = 'hawal_lang';
  var BOOTSTRAP_RTL = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.rtl.min.css';
  var BOOTSTRAP_LTR = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css';

  function readSaved() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function saveLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage unavailable: ignore */ }
  }

  // Replaces the visible text of one element. Elements that mix text with icons or
  // child tags keep their children and only swap their first non-empty text node.
  function setElementText(el, text) {
    if (el.children.length === 0) {
      el.textContent = text;
      return;
    }
    for (var i = 0; i < el.childNodes.length; i++) {
      var node = el.childNodes[i];
      if (node.nodeType === 3 && node.textContent.trim()) {
        node.textContent = text;
        return;
      }
    }
  }

  function translatePage(lang) {
    var isEn = lang === 'en';

    document.querySelectorAll('[data-ar][data-en]').forEach(function (el) {
      var text = isEn ? el.getAttribute('data-en') : el.getAttribute('data-ar');
      if (text) setElementText(el, text);
    });

    document.querySelectorAll('[data-tooltip-ar][data-tooltip-en]').forEach(function (el) {
      el.setAttribute('data-tooltip', isEn ? el.getAttribute('data-tooltip-en') : el.getAttribute('data-tooltip-ar'));
    });

    document.querySelectorAll('[data-aria-ar][data-aria-en]').forEach(function (el) {
      el.setAttribute('aria-label', isEn ? el.getAttribute('data-aria-en') : el.getAttribute('data-aria-ar'));
    });

    // Image alt text. An empty English alt falls back to the Arabic one.
    document.querySelectorAll('[data-alt-ar][data-alt-en]').forEach(function (el) {
      var ar = el.getAttribute('data-alt-ar');
      el.setAttribute('alt', isEn ? (el.getAttribute('data-alt-en') || ar) : ar);
    });

    // Meta tag content (page title tags, descriptions, Open Graph and Twitter tags).
    document.querySelectorAll('[data-content-ar][data-content-en]').forEach(function (el) {
      var ar = el.getAttribute('data-content-ar');
      el.setAttribute('content', isEn ? (el.getAttribute('data-content-en') || ar) : ar);
    });

    // Keep the document title in step with the <title> element, for the browser tab and for the history.
    var titleEl = document.querySelector('title[data-ar][data-en]');
    if (titleEl) document.title = titleEl.textContent;
  }

  function applyLang(lang) {
    var isEn = lang === 'en';
    var html = document.documentElement;

    html.setAttribute('lang', isEn ? 'en' : 'ar');
    html.setAttribute('dir', isEn ? 'ltr' : 'rtl');

    var bs = document.getElementById('bootstrap-css');
    if (bs) bs.href = isEn ? BOOTSTRAP_LTR : BOOTSTRAP_RTL;

    // Button label shows the language you will switch TO.
    document.querySelectorAll('#langBtnText, #langBtnMobile').forEach(function (btn) {
      btn.textContent = isEn ? 'AR' : 'EN';
    });

    translatePage(isEn ? 'en' : 'ar');
  }

  function toggleLang() {
    var current = document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'ar';
    var next = current === 'en' ? 'ar' : 'en';
    saveLang(next);
    applyLang(next);
  }

  // Bind the buttons here instead of using inline onclick, because the CSP blocks inline handlers.
  var langBtn = document.getElementById('langBtn');
  var langBtnMobile = document.getElementById('langBtnMobile');
  if (langBtn) langBtn.addEventListener('click', toggleLang);
  if (langBtnMobile) langBtnMobile.addEventListener('click', toggleLang);

  // Apply the saved choice. The server renders Arabic, so this only does work for English visitors.
  if (readSaved() === 'en') applyLang('en');
  else applyLang('ar');
})();