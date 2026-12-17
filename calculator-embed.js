/* StoreClinic Revenue Gap Calculator — embeddable version.
   Paste: <div id="storeclinic-gap-calc"></div>
          <script src="https://storeclinic.co/calculator-embed.js" defer></script>
   Runs entirely in the visitor's browser. Stores nothing. */
(function () {
  var host = document.getElementById('storeclinic-gap-calc');
  if (!host) return;

  function gapCalc(visitors, aov, currentRate, targetRate) {
    var cur = Math.min(currentRate, 100);
    var tgt = Math.min(targetRate, 100);
    var orders = visitors * cur / 100;
    var currentRevenue = orders * aov;
    var targetRevenue = visitors * tgt / 100 * aov;
    var gap = targetRevenue - currentRevenue;
    return { orders: orders, currentRevenue: currentRevenue, targetRevenue: targetRevenue, gapMonth: gap, gapYear: gap * 12 };
  }

  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  host.innerHTML =
    '<div style="border:1px solid #E1F5EE;border-radius:12px;padding:18px;max-width:520px;font-family:inherit;background:#FAF8F3;color:#1A1A18;">' +
    '<div style="font-weight:600;font-size:17px;margin-bottom:10px;">Revenue Gap Calculator</div>' +
    '<label style="display:block;font-size:13px;margin:8px 0 3px;">Monthly visitors</label>' +
    '<input data-sc="visitors" type="number" min="0" placeholder="10000" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;">' +
    '<label style="display:block;font-size:13px;margin:8px 0 3px;">Average order value ($)</label>' +
    '<input data-sc="aov" type="number" min="0" placeholder="60" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;">' +
    '<label style="display:block;font-size:13px;margin:8px 0 3px;">Current conversion rate (%)</label>' +
    '<input data-sc="current" type="number" min="0" step="0.1" placeholder="1.5" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;">' +
    '<label style="display:block;font-size:13px;margin:8px 0 3px;">Target conversion rate (%)</label>' +
    '<input data-sc="target" type="number" min="0" step="0.1" placeholder="2.5" style="width:100%;padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;">' +
    '<div data-sc="out" style="margin-top:14px;font-size:15px;display:none;">Revenue gap: <strong data-sc="gap"></strong> per month (<span data-sc="year"></span> per year)</div>' +
    '<div style="margin-top:12px;font-size:12px;color:#666;">Calculator by <a href="https://storeclinic.co/revenue-gap-calculator.html" target="_blank" rel="noopener">StoreClinic</a></div>' +
    '</div>';

  function read(name) {
    var el = host.querySelector('[data-sc="' + name + '"]');
    var v = parseFloat(el.value);
    return isNaN(v) ? null : v;
  }
  function update() {
    var v = read('visitors'), a = read('aov'), c = read('current'), t = read('target');
    var out = host.querySelector('[data-sc="out"]');
    if (v === null || a === null || c === null || t === null || v <= 0 || a <= 0 || c < 0 || t < 0) {
      out.style.display = 'none'; return;
    }
    var r = gapCalc(v, a, c, t);
    host.querySelector('[data-sc="gap"]').textContent = money.format(r.gapMonth);
    host.querySelector('[data-sc="year"]').textContent = money.format(r.gapYear);
    out.style.display = 'block';
  }
  ['visitors', 'aov', 'current', 'target'].forEach(function (name) {
    host.querySelector('[data-sc="' + name + '"]').addEventListener('input', update);
  });
})();
