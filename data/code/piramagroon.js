const gallery = document.querySelector('#factory-gallery');
const previous = document.querySelector('#gallery-previous');
const next = document.querySelector('#gallery-next');
const position = document.querySelector('#gallery-position');
const last = gallery.children.length - 1;
const current = () => Math.round(gallery.scrollLeft / gallery.clientWidth);

function show(index) {
  gallery.scrollTo({
    left: Math.max(0, Math.min(last, index)) * gallery.clientWidth,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  });
}

function update() {
  const index = current();
  previous.disabled = index === 0;
  next.disabled = index === last;
  position.textContent = `${index + 1} / ${last + 1}`;
}

previous.addEventListener('click', () => show(current() - 1));
next.addEventListener('click', () => show(current() + 1));
gallery.addEventListener('scroll', update, { passive: true });
gallery.addEventListener('keydown', event => {
  const destinations = { ArrowLeft: current() - 1, ArrowRight: current() + 1, Home: 0, End: last };
  if (!(event.key in destinations)) return;
  event.preventDefault();
  show(destinations[event.key]);
});
update();
