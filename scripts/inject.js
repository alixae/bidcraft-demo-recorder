(function () {
  let initialized = false;
  let cursor, caption, title;

  function init() {
    if (initialized) return;
    initialized = true;
    const style = document.createElement('style');
    style.textContent = `
      #bc-cursor { position: fixed; width: 28px; height: 28px; border: 2px solid #60a5fa; border-radius: 50%; pointer-events: none; z-index: 2147483647; transform: translate(-50%,-50%); transition: transform .15s ease, background .15s ease; box-shadow: 0 0 0 4px rgba(96,165,250,.25); }
      #bc-cursor.click { transform: translate(-50%,-50%) scale(.82); background: rgba(96,165,250,.4); }
      #bc-caption { position: fixed; left: 50%; bottom: 52px; transform: translateX(-50%); max-width: 920px; padding: 14px 24px; border-radius: 12px; background: rgba(15,23,42,.88); color: #f8fafc; font: 600 20px/1.45 Inter, system-ui, sans-serif; text-align: center; z-index: 2147483647; opacity: 0; transition: opacity .35s ease; backdrop-filter: blur(8px); }
      #bc-caption.show { opacity: 1; }
      #bc-title { position: fixed; top: 24px; left: 50%; transform: translateX(-50%); padding: 8px 16px; border-radius: 999px; background: rgba(15,23,42,.72); color: #e2e8f0; font: 600 15px/1 Inter, system-ui, sans-serif; z-index: 2147483647; }
    `;
    (document.head || document.documentElement).appendChild(style);
    cursor = document.createElement('div'); cursor.id = 'bc-cursor'; cursor.style.left = '960px'; cursor.style.top = '540px'; document.body.appendChild(cursor);
    caption = document.createElement('div'); caption.id = 'bc-caption'; document.body.appendChild(caption);
    title = document.createElement('div'); title.id = 'bc-title'; title.textContent = 'BidCraft Pro - Live Demo'; document.body.appendChild(title);
    document.addEventListener('mousemove', function (e) { if (cursor) { cursor.style.left = e.clientX + 'px'; cursor.style.top = e.clientY + 'px'; } }, true);
    document.addEventListener('mousedown', function () { if (cursor) cursor.classList.add('click'); });
    document.addEventListener('mouseup', function () { if (cursor) cursor.classList.remove('click'); });
  }

  function ensure() { if (!initialized) init(); }

  window.bcCaption = function (t) { ensure(); caption.textContent = t; caption.classList.add('show'); };
  window.bcCaptionHide = function () { ensure(); caption.classList.remove('show'); };
  window.bcZoom = function (selector) {
    ensure();
    const root = document.getElementById('root');
    if (!root) return;
    root.style.transition = 'none';
    root.style.transform = 'none';
    void root.offsetHeight;
    const el = selector ? document.querySelector(selector) : null;
    const scale = 1.25;
    if (!el) {
      root.style.transition = 'transform .8s ease';
      root.style.transform = 'scale(1.02)';
      return;
    }
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const tx = window.innerWidth / 2 - cx * scale;
    const ty = window.innerHeight / 2 - cy * scale;
    root.style.transition = 'transform .9s cubic-bezier(.22,.8,.24,1)';
    root.style.transformOrigin = '0 0';
    root.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
  };
  window.bcZoomReset = function () {
    const root = document.getElementById('root');
    if (!root) return;
    root.style.transition = 'transform .8s ease';
    root.style.transform = 'none';
  };
})();
