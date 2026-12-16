/* StoreClinic Agent View
   Shows the current page the way a text-reading AI shopping agent receives it.
   Runs entirely in the visitor's browser. Nothing is sent anywhere.
   Toggle: run it again (or click Close in the panel) to restore the page. */
(function () {
  var PANEL_ID = 'sc-agent-view-panel';
  var STYLE_ID = 'sc-agent-view-style';
  var existing = document.getElementById(PANEL_ID);
  if (existing) {
    existing.remove();
    var st = document.getElementById(STYLE_ID);
    if (st) { st.remove(); }
    document.querySelectorAll('[data-scav]').forEach(function (el) {
      el.style.outline = el.getAttribute('data-scav-old-outline') || '';
      el.removeAttribute('data-scav');
      el.removeAttribute('data-scav-old-outline');
    });
    return;
  }

  function mark(el, color) {
    if (!el || el.nodeType !== 1 || el.closest('#' + PANEL_ID)) { return; }
    if (!el.hasAttribute('data-scav')) {
      el.setAttribute('data-scav', '1');
      el.setAttribute('data-scav-old-outline', el.style.outline || '');
    }
    el.style.outline = '3px solid ' + color;
    el.style.outlineOffset = '2px';
  }

  var bodyText = (document.body ? document.body.innerText || '' : '');
  var priceRe = /(\$|€|£|USD|EUR|GBP)\s?\d[\d,]*(\.\d{2})?|\d[\d,]*(\.\d{2})?\s?(\$|€|£|USD|EUR|GBP)/;
  var priceFound = priceRe.test(bodyText);
  var soldOut = /(sold out|out of stock|currently unavailable)/i.test(bodyText);
  var inStock = /(in stock|available now|ready to ship)/i.test(bodyText);

  var buyTextRe = /(add to cart|add to bag|buy now|add to basket)/i;
  var buyReadable = false;
  var buyImageOnly = false;
  document.querySelectorAll('button, a, input[type="submit"], input[type="button"]').forEach(function (el) {
    var t = (el.innerText || el.value || '').trim();
    if (buyTextRe.test(t)) { buyReadable = true; mark(el, '#0F6E56'); }
  });
  document.querySelectorAll('img, input[type="image"]').forEach(function (el) {
    var hint = ((el.getAttribute && (el.getAttribute('alt') || '')) + ' ' + (el.src || '')).toLowerCase();
    if (/(cart|buy|basket|bag)/.test(hint) && !buyReadable) { buyImageOnly = true; mark(el, '#B3392B'); }
    if (!el.getAttribute || !(el.getAttribute('alt') || '').trim()) { mark(el, '#C9A227'); }
  });

  if (priceFound) {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        if (!node.nodeValue || !priceRe.test(node.nodeValue)) { return NodeFilter.FILTER_REJECT; }
        var p = node.parentElement;
        if (!p || p.closest('#' + PANEL_ID) || /^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)) { return NodeFilter.FILTER_REJECT; }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var n;
    while ((n = walker.nextNode())) { mark(n.parentElement, '#0F6E56'); }
  }

  var shipLink = false, retLink = false;
  document.querySelectorAll('a[href]').forEach(function (a) {
    var h = (a.getAttribute('href') || '').toLowerCase();
    var t = (a.innerText || '').toLowerCase();
    if (/shipping|delivery/.test(h) || /shipping|delivery/.test(t)) { shipLink = true; }
    if (/return|refund|exchange/.test(h) || /return|refund|exchange/.test(t)) { retLink = true; }
  });

  function row(ok, label, detail) {
    return '<div style="margin:4px 0;"><span style="font-weight:bold;color:' + (ok ? '#0F6E56' : '#B3392B') + ';">' +
      (ok ? 'PASS' : 'MISS') + '</span> ' + label + ' <span style="color:#5A5A55;">' + detail + '</span></div>';
  }
  var stockPass = inStock && !soldOut;
  var stockRow;
  if (soldOut && inStock) { stockRow = row(false, 'Stock status', 'both in-stock and sold-out signals appear as text; an agent may read the wrong one'); }
  else if (soldOut) { stockRow = row(false, 'Stock status', 'the page reads as sold out'); }
  else if (inStock) { stockRow = row(true, 'Stock status', 'stated as in stock'); }
  else { stockRow = row(false, 'Stock status', 'not stated as text'); }

  var passed = [priceFound, stockPass, buyReadable, shipLink, retLink].filter(Boolean).length;

  var css = document.createElement('style');
  css.id = STYLE_ID;
  css.textContent = '#' + PANEL_ID + ' a{color:#0F6E56;text-decoration:underline;}';
  document.head.appendChild(css);

  var panel = document.createElement('div');
  panel.id = PANEL_ID;
  panel.setAttribute('style', 'position:fixed;top:12px;right:12px;z-index:2147483647;width:340px;max-width:92vw;background:#FAF8F3;color:#1A1A18;border:2px solid #085041;border-radius:12px;padding:16px 18px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.45;box-shadow:0 8px 30px rgba(0,0,0,0.25);');
  panel.innerHTML =
    '<div style="font-size:16px;font-weight:bold;color:#085041;">Agent View, by StoreClinic</div>' +
    '<div style="margin:2px 0 8px;color:#5A5A55;">This page as a text-reading shopping agent receives it. ' + passed + ' of 5 checks pass on this page.</div>' +
    row(priceFound, 'Price as text', priceFound ? 'a price appears in the page text' : 'no price found in the page text (a price inside an image does not count)') +
    stockRow +
    row(buyReadable, 'Buy control', buyReadable ? 'a readable add-to-cart control exists' : (buyImageOnly ? 'the buy control appears to be an image with no text' : 'no readable add-to-cart control found')) +
    row(shipLink, 'Shipping page', shipLink ? 'a shipping or delivery link is on this page' : 'no shipping link found on this page') +
    row(retLink, 'Returns page', retLink ? 'a returns link is on this page' : 'no returns link found on this page') +
    '<div style="margin-top:10px;">Outlines: <span style="color:#0F6E56;font-weight:bold;">green</span> an agent can read it, <span style="color:#B3392B;font-weight:bold;">red</span> a likely failure, <span style="color:#C9A227;font-weight:bold;">gold</span> an image with no text at all.</div>' +
    '<div style="margin-top:10px;">Run the full five-question check at <a href="https://storeclinic.co/agent-readiness-self-check.html" target="_blank" rel="noopener">storeclinic.co</a>, or see an agent shop two versions of the same store in the <a href="https://storeclinic.co/agent-test-kitchen.html" target="_blank" rel="noopener">Agent Test Kitchen</a>.</div>' +
    '<button id="sc-agent-view-close" style="margin-top:12px;background:#085041;color:#fff;border:0;border-radius:8px;padding:9px 16px;font:inherit;cursor:pointer;">Close and restore the page</button>';
  document.body.appendChild(panel);
  document.getElementById('sc-agent-view-close').addEventListener('click', function () {
    panel.remove();
    var st2 = document.getElementById(STYLE_ID);
    if (st2) { st2.remove(); }
    document.querySelectorAll('[data-scav]').forEach(function (el) {
      el.style.outline = el.getAttribute('data-scav-old-outline') || '';
      el.removeAttribute('data-scav');
      el.removeAttribute('data-scav-old-outline');
    });
  });
})();
