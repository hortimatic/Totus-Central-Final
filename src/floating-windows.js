/* Ventanas emergentes flotantes: arrastrables desde la cabecera, redimensionables y sin fondo gris. */
const INTERACTIVE_SELECTOR = 'button,a,input,select,textarea,summary,label,[role="button"]';

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function attachFloatingWindow(win) {
  if (!win || win.dataset.tcFloatReady === '1') return;
  if (win.classList.contains('ds-sheet-dialog') || win.classList.contains('ds-sheet-window')) return;
  win.dataset.tcFloatReady = '1';

  const handle = win.querySelector('.modal-head, .home-editor-head, .tasks-dialog-head, header') || win.firstElementChild;
  if (handle && !handle.classList.contains('tc-float-head')) {
    handle.classList.add('tc-float-head');
    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest(INTERACTIVE_SELECTOR)) return;
      const rect = win.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      e.preventDefault();
      win.style.position = 'fixed';
      win.style.margin = '0';
      win.style.transform = 'none';
      win.style.left = rect.left + 'px';
      win.style.top = rect.top + 'px';
      win.style.width = rect.width + 'px';
      const startX = e.clientX;
      const startY = e.clientY;
      const origLeft = rect.left;
      const origTop = rect.top;
      try { handle.setPointerCapture(e.pointerId); } catch {}
      const onMove = (ev) => {
        const nextLeft = clamp(origLeft + (ev.clientX - startX), 8, Math.max(8, window.innerWidth - 64));
        const nextTop = clamp(origTop + (ev.clientY - startY), 8, Math.max(8, window.innerHeight - 48));
        win.style.left = nextLeft + 'px';
        win.style.top = nextTop + 'px';
      };
      const onEnd = (ev) => {
        try { handle.releasePointerCapture(ev.pointerId); } catch {}
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onEnd);
        window.removeEventListener('pointercancel', onEnd);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onEnd);
      window.addEventListener('pointercancel', onEnd);
    });
  }

  if (!win.querySelector(':scope > .tc-float-resize')) {
    const pos = getComputedStyle(win).position;
    if (pos === 'static') win.style.position = 'relative';
    const grip = document.createElement('button');
    grip.type = 'button';
    grip.className = 'tc-float-resize';
    grip.setAttribute('aria-label', 'Cambiar tamaño de la ventana');
    grip.title = 'Arrastrar para cambiar tamaño';
    grip.textContent = '↘';
    grip.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const rect = win.getBoundingClientRect();
      win.style.position = 'fixed';
      win.style.margin = '0';
      win.style.transform = 'none';
      win.style.left = rect.left + 'px';
      win.style.top = rect.top + 'px';
      win.style.maxWidth = 'none';
      win.style.maxHeight = 'none';
      win.style.width = rect.width + 'px';
      win.style.height = rect.height + 'px';
      const startX = e.clientX;
      const startY = e.clientY;
      const origW = rect.width;
      const origH = rect.height;
      try { grip.setPointerCapture(e.pointerId); } catch {}
      const onMove = (ev) => {
        const maxW = Math.max(280, window.innerWidth - rect.left - 8);
        const maxH = Math.max(180, window.innerHeight - rect.top - 8);
        win.style.width = clamp(origW + (ev.clientX - startX), 280, maxW) + 'px';
        win.style.height = clamp(origH + (ev.clientY - startY), 180, maxH) + 'px';
      };
      const onEnd = (ev) => {
        try { grip.releasePointerCapture(ev.pointerId); } catch {}
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onEnd);
        window.removeEventListener('pointercancel', onEnd);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onEnd);
      window.addEventListener('pointercancel', onEnd);
    });
    win.append(grip);
  }

  if (win.matches('.tpv-stock-variants-dialog, .tpv-product-dialog')) {
    win.addEventListener('click', (e) => {
      if (e.target !== win) return;
      const r = win.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
      const closeBtn = win.querySelector('[data-stock-close-variants], [data-tpv-close-variants], .close-btn');
      if (closeBtn) closeBtn.click();
      else if (typeof win.close === 'function') win.close();
    });
  }
}

let initialized = false;
export function initFloatingWindows() {
  if (initialized || typeof document === 'undefined') return;
  initialized = true;

  document.addEventListener('totus-modal-opened', (e) => {
    const panel = e.detail?.panel;
    if (panel) attachFloatingWindow(panel);
  });

  const scan = () => {
    document.querySelectorAll('#modalHost .modal, dialog[open]:not(.tpv-payment-dialog):not(.tpv-product-dialog):not(.tpv-stock-copy-modal):not(.prd-product-photo-dialog):not(.tpv-payment-edit-dialog), .home-widgets-drawer:not([hidden]) .home-editor-modal').forEach((el) => {
      if (el.tagName === 'DIALOG') {
        const inner = el.querySelector('.home-editor-modal, .modal') || el;
        attachFloatingWindow(inner);
      } else {
        attachFloatingWindow(el);
      }
    });
  };

  scan();
  const observer = new MutationObserver(scan);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['open'],
  });
}
