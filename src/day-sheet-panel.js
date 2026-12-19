import { esc } from './utils.js?v=010ef7218e2be88321dffa71f8a32e78e74250c0';

const LOGO_MAP = {
  hortimatic: 'assets/branding/hortimatic.png',
  newoldsmok: 'assets/branding/newoldsmok.png',
};

function storeLogoMarkup(store) {
  const name = store?.name || 'General';
  const key = String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
  const src = store?.logo_url || (key.includes('hortimatic') ? LOGO_MAP.hortimatic : key.includes('newoldsmok') ? LOGO_MAP.newoldsmok : '');
  if (!src) return `<span class="ds-store-badge"><span class="ds-store-name">${esc(name)}</span></span>`;
  return `<span class="ds-store-badge"><img class="ds-store-logo" src="${esc(src)}" alt="${esc(name)}" loading="lazy" onerror="this.hidden=true;if(this.nextElementSibling)this.nextElementSibling.hidden=false"><span class="ds-store-name">${esc(name)}</span></span>`;
}

export function createDaySheetPanel({
  getStore = () => null,
  onToggleDone = () => {},
  onMoveTask = () => {},
  onUndo = null,
  onDragTaskStart = () => {},
  onDragTaskEnd = () => {},
  onClose = () => {},
} = {}) {
  let host = null;
  let panel = null;
  let currentDate = '';
  let currentTasks = [];
  let undoInfo = null;
  let rectState = { x: null, y: null, w: 460, h: 460 };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function ensureHost() {
    if (host?.isConnected) return host;
    host = document.createElement('div');
    host.className = 'ds-floating-layer';
    host.setAttribute('aria-live', 'polite');
    document.body.append(host);
    return host;
  }

  function applyRect(next) {
    if (!panel) return;
    const maxW = Math.max(320, window.innerWidth - 24);
    const maxH = Math.max(260, window.innerHeight - 24);
    const w = clamp(Math.round(next.w ?? rectState.w), Math.min(320, maxW), maxW);
    const h = clamp(Math.round(next.h ?? rectState.h), Math.min(260, maxH), maxH);
    const x = clamp(Math.round(next.x ?? ((window.innerWidth - w) / 2)), 12, Math.max(12, window.innerWidth - w - 12));
    const y = clamp(Math.round(next.y ?? Math.max(76, (window.innerHeight - h) / 2)), 12, Math.max(12, window.innerHeight - h - 12));
    rectState = { x, y, w, h };
    panel.style.left = x + 'px';
    panel.style.top = y + 'px';
    panel.style.width = w + 'px';
    panel.style.height = h + 'px';
  }

  function bindWindowInteractions() {
    if (!panel) return;
    const head = panel.querySelector('.ds-sheet-head');
    const resize = panel.querySelector('.ds-sheet-resize');
    if (head) {
      head.onpointerdown = (e) => {
        if (e.button !== 0 || e.target.closest('button,input,select,a')) return;
        e.preventDefault();
        const start = panel.getBoundingClientRect();
        const sx = e.clientX, sy = e.clientY;
        head.setPointerCapture?.(e.pointerId);
        const onMove = (ev) => applyRect({ x: start.left + (ev.clientX - sx), y: start.top + (ev.clientY - sy), w: start.width, h: start.height });
        const onUp = (ev) => {
          head.releasePointerCapture?.(ev.pointerId);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      };
    }
    if (resize) {
      resize.onpointerdown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const start = panel.getBoundingClientRect();
        const sx = e.clientX, sy = e.clientY;
        resize.setPointerCapture?.(e.pointerId);
        const onMove = (ev) => applyRect({ x: start.left, y: start.top, w: start.width + (ev.clientX - sx), h: start.height + (ev.clientY - sy) });
        const onUp = (ev) => {
          resize.releasePointerCapture?.(ev.pointerId);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      };
    }
  }

  function render() {
    if (!currentDate) {
      if (host) host.innerHTML = '';
      panel = null;
      return;
    }
    const container = ensureHost();
    const fmtDate = currentDate.split('-').reverse().join('/');
    const active = currentTasks.filter(t => t.state !== 'cancelled');
    const doneCount = active.filter(t => t.state === 'done').length;
    const pct = active.length ? Math.round((doneCount / active.length) * 100) : 0;

    // Group tasks by store_id
    const groups = new Map();
    for (const t of active) {
      const sid = t.store_id || 'general';
      if (!groups.has(sid)) groups.set(sid, []);
      groups.get(sid).push(t);
    }

    const groupsHtml = active.length
      ? [...groups.entries()].map(([sid, list]) => {
          const store = getStore(sid);
          const gDone = list.filter(x => x.state === 'done').length;
          return `<section class="ds-store-group" data-store-group="${esc(sid)}">
            <header class="ds-store-group-head">
              ${storeLogoMarkup(store)}
              <span class="ds-store-count">${gDone}/${list.length}</span>
            </header>
            <ul class="ds-task-list">
              ${list.map(t => {
                const isDone = t.state === 'done';
                return `<li class="ds-task-row ${isDone ? 'is-done' : ''}" draggable="true" data-task-id="${esc(t.task_id)}">
                  <div class="ds-task-main">
                    <button type="button" class="ds-task-grip" title="Arrastrar tarea a otro día en el calendario" aria-label="Arrastrar ${esc(t.title)}">⠿</button>
                    <label class="ds-task-check">
                      <input type="checkbox" ${isDone ? 'checked' : ''} data-ds-toggle="${esc(t.task_id)}" aria-label="Marcar ${esc(t.title)} como completada">
                      <span class="ds-task-title">${t.starts_time ? `<b>${esc(t.starts_time)}</b> ` : ''}${esc(t.title)}</span>
                    </label>
                  </div>
                  <div class="ds-task-actions">
                    <button type="button" class="ds-move-btn" data-ds-shift="-1" data-task-id="${esc(t.task_id)}" title="Mover al día anterior" aria-label="Mover ${esc(t.title)} al día anterior">← Día</button>
                    <button type="button" class="ds-move-btn" data-ds-shift="1" data-task-id="${esc(t.task_id)}" title="Mover al día siguiente" aria-label="Mover ${esc(t.title)} al día siguiente">Día →</button>
                    <input type="date" class="ds-move-date" data-ds-move-date="${esc(t.task_id)}" value="${esc(t.scheduled_on)}" aria-label="Elegir día destino para ${esc(t.title)}">
                  </div>
                </li>`;
              }).join('')}
            </ul>
          </section>`;
        }).join('')
      : `<div class="ds-empty-day"><strong>Día libre</strong><p>No hay tareas programadas para el ${esc(fmtDate)}. Puedes arrastrar o mover una tarea desde otro día.</p></div>`;

    const undoHtml = undoInfo
      ? `<div class="ds-undo-bar" role="status"><span>${esc(undoInfo.label)}</span><button type="button" class="btn secondary" data-ds-undo>Deshacer</button></div>`
      : '';

    container.innerHTML = `<section class="ds-sheet-window" role="dialog" aria-modal="false" aria-label="Ficha del día ${esc(fmtDate)}">
      <header class="ds-sheet-head">
        <div class="ds-sheet-title">
          <strong>Ficha del día · ${esc(fmtDate)}</strong>
          <span class="ds-sheet-progress-pill">${doneCount}/${active.length} completadas (${pct}%)</span>
        </div>
        <div class="ds-sheet-win-controls">
          <button type="button" class="ds-win-btn" data-ds-center title="Centrar ventana" aria-label="Centrar ficha">⌖</button>
          <button type="button" class="ds-win-btn ds-close-btn" data-ds-close title="Cerrar ficha (Escape)" aria-label="Cerrar ficha">×</button>
        </div>
      </header>
      <div class="ds-progress-track" aria-hidden="true"><div class="ds-progress-fill" style="width:${pct}%"></div></div>
      ${undoHtml}
      <div class="ds-sheet-body">${groupsHtml}</div>
      <button type="button" class="ds-sheet-resize" aria-label="Redimensionar ficha en ancho y alto" title="Arrastrar para cambiar ancho y alto">↘</button>
    </section>`;

    panel = container.querySelector('.ds-sheet-window');
    applyRect(rectState);
    bindWindowInteractions();

    // Events inside sheet
    panel.addEventListener('click', (e) => {
      if (e.target.closest('[data-ds-close]')) { close(); return; }
      if (e.target.closest('[data-ds-center]')) {
        rectState = { x: null, y: null, w: 460, h: 460 };
        applyRect(rectState);
        return;
      }
      if (e.target.closest('[data-ds-undo]') && onUndo) {
        onUndo();
        return;
      }
      const shiftBtn = e.target.closest('[data-ds-shift]');
      if (shiftBtn) {
        onMoveTask(shiftBtn.dataset.taskId, { deltaDays: Number(shiftBtn.dataset.dsShift) });
      }
    });

    panel.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-ds-toggle]');
      if (cb) {
        onToggleDone(cb.dataset.dsToggle, cb.checked);
        return;
      }
      const dateInput = e.target.closest('[data-ds-move-date]');
      if (dateInput && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.value)) {
        onMoveTask(dateInput.dataset.dsMoveDate, { targetDate: dateInput.value });
      }
    });

    // Pointer-based drag from .ds-task-grip (works on mouse + touch + reliably across fixed layer)
    panel.addEventListener('pointerdown', (e) => {
      const grip = e.target.closest('.ds-task-grip');
      const row = grip?.closest('.ds-task-row[data-task-id]');
      if (!grip || !row || e.button !== 0) return;
      e.preventDefault();
      const taskId = row.dataset.taskId;
      let active = false;
      let targetCell = null;
      const sx = e.clientX, sy = e.clientY;
      grip.setPointerCapture?.(e.pointerId);
      const clearTarget = () => document.querySelectorAll('.ds-drop-target').forEach(el => el.classList.remove('ds-drop-target'));
      const onMove = (ev) => {
        if (!active && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
        active = true;
        row.classList.add('is-dragging');
        panel.style.pointerEvents = 'none';
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        panel.style.pointerEvents = 'auto';
        const cell = under?.closest('.home-task-days button[data-date]');
        if (cell !== targetCell) {
          clearTarget();
          targetCell = cell;
          if (targetCell) targetCell.classList.add('ds-drop-target');
        }
      };
      const onUp = (ev) => {
        grip.releasePointerCapture?.(ev.pointerId);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        row.classList.remove('is-dragging');
        panel.style.pointerEvents = 'auto';
        clearTarget();
        if (active && targetCell?.dataset.date) {
          onMoveTask(taskId, { targetDate: targetCell.dataset.date });
        }
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });

    // HTML5 drag to calendar cells
    panel.addEventListener('dragstart', (e) => {
      const row = e.target.closest('.ds-task-row[data-task-id]');
      if (!row) return;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', row.dataset.taskId);
      row.classList.add('is-dragging');
      onDragTaskStart(row.dataset.taskId);
    });
    panel.addEventListener('dragend', (e) => {
      const row = e.target.closest('.ds-task-row[data-task-id]');
      row?.classList.remove('is-dragging');
      onDragTaskEnd();
    });
  }

  function onKeyDown(e) {
    if (e.key === 'Escape' && currentDate) {
      e.preventDefault();
      close();
    }
  }

  function open(date, tasks, { undo = null } = {}) {
    currentDate = date;
    currentTasks = tasks || [];
    undoInfo = undo;
    document.removeEventListener('keydown', onKeyDown);
    document.addEventListener('keydown', onKeyDown);
    render();
    panel?.querySelector('[data-ds-close]')?.focus({ preventScroll: true });
  }

  function update(date, tasks, { undo = null } = {}) {
    if (!currentDate) return;
    currentDate = date;
    currentTasks = tasks || [];
    undoInfo = undo;
    render();
  }

  function close() {
    currentDate = '';
    document.removeEventListener('keydown', onKeyDown);
    if (host) host.innerHTML = '';
    panel = null;
    onClose();
  }

  return {
    open,
    update,
    close,
    isOpen: () => !!currentDate,
    getCurrentDate: () => currentDate,
  };
}
