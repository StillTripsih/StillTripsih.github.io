import { copyProjectLink } from './copy-link.mjs';

const status = document.querySelector('#copy-status');
const dialog = document.querySelector('#copy-dialog');
const address = document.querySelector('#copy-address');
let toastTimer;
const timers = new WeakMap();

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    if (button.disabled) return;
    button.disabled = true;
    let clipboard;
    try { clipboard = navigator.clipboard; } catch { /* Use the manual fallback. */ }
    const copied = await copyProjectLink(button.dataset.copy, clipboard);
    button.disabled = false;
    if (!copied) {
      address.value = button.dataset.copy;
      if (!dialog.open) dialog.showModal();
      address.focus();
      address.select();
      return;
    }
    clearTimeout(toastTimer);
    clearTimeout(timers.get(button));
    const label = button.querySelector('.copy-label');
    const original = button.dataset.originalLabel || label.textContent;
    button.dataset.originalLabel = original;
    label.textContent = 'Ссылка скопирована';
    button.classList.add('copied');
    status.textContent = 'Ссылка скопирована';
    status.classList.add('visible');
    toastTimer = setTimeout(() => { status.classList.remove('visible'); }, 2500);
    timers.set(button, setTimeout(() => {
      label.textContent = original;
      button.classList.remove('copied');
    }, 2500));
  });
}

dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  }
});
