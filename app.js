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
  const total = document.createElement('span');
  const current = document.createTextNode('');
  total.className = 'gallery-total';
  total.textContent = ` / ${cards.length}`;
  count.replaceChildren(current, total);
  const [previous, next] = gallery.querySelectorAll('[data-step]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function update() {
    if (!track.clientWidth) return;
    const right = track.scrollLeft + track.clientWidth;
    const visible = cards.filter(card => card.offsetLeft - track.offsetLeft < right - 8).length;
    current.data = String(visible);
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

const caseDialog = document.querySelector('#case-dialog');
const caseImage = caseDialog.querySelector('img');
const caseHeading = caseDialog.querySelector('h2');
const caseDescription = caseDialog.querySelector('p');

document.querySelectorAll('[data-case]').forEach(button => {
  button.addEventListener('click', () => {
    const card = button.closest('.case');
    const image = card.querySelector('img');
    caseImage.src = image.currentSrc || image.src;
    caseImage.alt = image.alt;
    caseHeading.textContent = card.querySelector('h3').textContent;
    caseDescription.textContent = card.querySelector('p').textContent;
    caseDialog.showModal();
  });
});

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !motionPreference.matches) {
  const targets = document.querySelectorAll([
    'main .section-head', 'main .grid', 'main .gallery',
    'main .story-grid', 'main .team-doctor', 'main .guide-intro',
    'main .guide-grid', 'main details', 'main .subhead', 'main .filters'
  ].join(', '));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('reveal-pending');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px 32px' });

  for (const target of targets) {
    if (target.getBoundingClientRect().top < innerHeight) continue;
    target.classList.add('reveal', 'reveal-pending');
    observer.observe(target);
  }
  motionPreference.addEventListener('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    targets.forEach(target => target.classList.remove('reveal-pending'));
  });
}
