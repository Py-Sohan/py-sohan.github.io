// Runs every .carousel on the page (projects and LinkedIn posts):
// slides move right to left and loop, with one circle per slide.
// LinkedIn posts: wide screens show the LinkedIn embed (iframe). Phones show the card (a.post), which can be swiped.
// To add a post, copy an <li> in the #posts section of index.html and change both. The circles update themselves.
document.querySelectorAll('.carousel').forEach((box) => {
  const SECONDS = 6;
  const list = box.querySelector('.slides');
  const slides = [...list.children];
  const dots = box.querySelector('.dots');
  const n = slides.length;
  let current = 0;
  let onScreen = false;
  let hovered = false;
  const playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  const mod = (x) => ((x % n) + n) % n;
  const place = (li, at) => li.style.setProperty('--at', at);

  function mark() {
    const show = Number(getComputedStyle(list).getPropertyValue('--show')) || 1;
    slides.forEach((li, i) => { li.inert = mod(i - current) >= show; });
    [...dots.children].forEach((dot, i) => {
      if (i === current) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  function go(target) {
    let step = mod(target - current);
    if (!step) return;
    if (step > n / 2) step -= n; // a circle just behind is quicker to reach backwards
    // Line the slides up on the side they enter from, then slide them all together.
    const start = slides.map((_, i) => {
      const at = mod(i - current);
      return step < 0 && at >= n + step ? at - n : at;
    });
    list.classList.remove('move');
    slides.forEach((li, i) => place(li, start[i]));
    list.getBoundingClientRect(); // apply the start positions before animating
    list.classList.add('move');
    slides.forEach((li, i) => place(li, start[i] - step));
    current = mod(target);
    mark();
  }

  slides.forEach((li, i) => {
    place(li, i);
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `${box.dataset.item} ${i + 1} of ${n}`);
    dot.addEventListener('click', () => { go(i); restart(); });
    dots.append(dot);
  });
  list.classList.add('on');
  box.querySelector('.controls').hidden = n < 2;
  mark();
  matchMedia('(max-width:620px)').addEventListener('change', mark);

  // Hold still while someone is hovering, reading or watching a post.
  let timer;
  function restart() {
    clearInterval(timer);
    timer = setInterval(() => {
      const reading = slides.some((li) => li.contains(document.activeElement));
      if (playing && onScreen && !hovered && !reading && !document.hidden) go(current + 1);
    }, SECONDS * 1000);
  }
  list.addEventListener('pointerenter', (e) => { hovered = e.pointerType === 'mouse'; });
  list.addEventListener('pointerleave', () => { hovered = false; });
  let touch;
  list.addEventListener('touchstart', (e) => { touch = e.touches[0]; }, { passive: true });
  list.addEventListener('touchend', (e) => {
    const end = e.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    const dy = end.clientY - touch.clientY;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    go(current + (dx < 0 ? 1 : -1));
    restart();
  }, { passive: true });
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }, { threshold: 0.3 }).observe(list);
  restart();
});
