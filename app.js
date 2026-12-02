const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

document.querySelectorAll('[data-gallery]').forEach(gallery => {
  const track = gallery.querySelector('.gallery-track');
  const cards = Array.from(track.children);
  const count = gallery.querySelector('[data-count]');
  const [previous, next] = gallery.querySelectorAll('[data-step]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function update() {
    if (!track.clientWidth) return;
    const right = track.scrollLeft + track.clientWidth;
    const visible = cards.filter(card => card.offsetLeft - track.offsetLeft < right - 8).length;
    count.textContent = `${visible} / ${cards.length}`;
    previous.disabled = track.scrollLeft < 2;
    next.disabled = right >= track.scrollWidth - 2;
  }

  for (const button of [previous, next]) {
    button.addEventListener('click', () => {
      const step = cards[1].offsetLeft - cards[0].offsetLeft;
      track.scrollBy({ left: step * Number(button.dataset.step), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    });
  }

  track.addEventListener('scroll', update, { passive: true });
  new ResizeObserver(update).observe(track);
  update();
});

const filters = [...document.querySelectorAll('[data-filter]')];
const cases = document.querySelector('#cases');
const empty = document.querySelector('#cases-empty');

for (const filter of filters) {
  filter.addEventListener('click', () => {
    filters.forEach(button => button.setAttribute('aria-pressed', String(button === filter)));
    cases.hidden = filter !== filters[0];
    empty.hidden = !cases.hidden;
  });
}
