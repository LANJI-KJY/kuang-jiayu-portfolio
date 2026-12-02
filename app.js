const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
root.classList.add('motion-ready');
requestAnimationFrame(() => root.classList.add('is-ready'));
// Review updates: keep the portfolio copy concise and add the requested model link.
const aboutCopy = document.querySelector('#about .about-copy');
if (aboutCopy) {
  aboutCopy.innerHTML = '<p>获 <span class="award-competition">成图大赛</span>、<span class="award-competition">3D大赛</span> 双料 <strong class="award-primary">全国一等奖</strong>，连创校史最佳，且为学校在这两项赛事中唯一的国一获奖者/团队（队长）。</p>';
}
const skillPoints = { SolidWorks: 5, AutoCAD: 4, ANSYS: 2, KeyShot: 3 };
document.querySelectorAll('.skill').forEach(skill => {
  const name = skill.querySelector('span')?.textContent.trim();
  const points = skillPoints[name];
  const level = skill.querySelector('.level');
  if (!points || !level) return;
  level.replaceChildren(...Array.from({length: 5}, (_, index) => {
    const dot = document.createElement('i');
    if (index >= points) dot.classList.add('empty');
    return dot;
  }));
});
const robotActions = document.querySelector('#projects .project .project-body .actions');
if (robotActions) {
  const originalLink = [...robotActions.querySelectorAll('a')].find(a => a.textContent.trim() === '三维展示');
  if (originalLink) originalLink.textContent = '作品链接';
  const modelLink = document.createElement('a');
  modelLink.href = 'https://www.yuzhouyuan.world/models/69bc03b9f385787ba20e6427/art?modelId=69bc03b9f385787ba20e6427&type=art';
  modelLink.target = '_blank'; modelLink.rel = 'noopener'; modelLink.textContent = '模型展示';
  robotActions.append(modelLink);
  const robotIntro = document.querySelector('#projects .project .project-intro');
  if (robotIntro) {
    robotActions.classList.add('project-actions');
    robotIntro.append(robotActions);
    const labels = {
      '作品链接': '点击打开作品链接',
      '运动仿真': '点击观看运动仿真',
      '爆炸动画': '点击观看爆炸动画',
      '模型展示': '点击打开模型展示'
    };
    robotActions.querySelectorAll('a').forEach(link => {
      const label = labels[link.textContent.trim()];
      if (label) {
        link.textContent = label;
        link.setAttribute('aria-label', label + '（新窗口打开）');
      }
    });
    robotActions.querySelectorAll('a').forEach(link => link.addEventListener('click', event => event.stopPropagation()));
  }
}
const contactMeta = document.querySelector('#contact .contact p:last-of-type');
if (contactMeta) contactMeta.textContent = '2027届本科毕业生';
// Keep the cards in their reading order while their detail panels share a desktop row.
let expandedProject;
document.querySelectorAll('details.project').forEach((details, i) => {
  const card = document.createElement('article');
  card.className = details.className;
  const summary = details.querySelector('summary');
  const surface = document.createElement('div');
  surface.className = 'project-summary';
  surface.append(...summary.childNodes);
  card.append(surface);
  summary.remove();

  const panel = document.createElement('section');
  panel.className = 'project-panel glass';
  panel.id = 'project-panel-' + (i + 1);
  panel.hidden = true;
  const title = surface.querySelector('h3');
  title.id = panel.id + '-title';
  panel.setAttribute('aria-labelledby', title.id);
  panel.append(...details.childNodes);
  details.replaceWith(card, panel);

  const label = surface.querySelector('.detail-label');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = label.className;
  button.setAttribute('aria-controls', panel.id);
  label.replaceWith(button);
  let panelAnimation;
  function setExpanded(open, animate = false) {
    const height = panel.hidden ? 0 : panel.getBoundingClientRect().height;
    panelAnimation?.cancel();
    panelAnimation = null;
    panel.inert = !open;
    panel.hidden = false;
    const targetHeight = open ? panel.getBoundingClientRect().height : 0;
    if (animate && !reduced.matches) {
      panelAnimation = panel.animate([
        {height: height + 'px', opacity: open ? .3 : 1},
        {height: targetHeight + 'px', opacity: open ? 1 : 0}
      ], {duration: open ? 240 : 190, easing: 'cubic-bezier(.2,.7,.2,1)'});
      panelAnimation.onfinish = event => {
        if (panelAnimation !== event.target) return;
        panel.hidden = !open;
        panelAnimation = null;
        if (!open && expandedProject === setExpanded) expandedProject = null;
      };
    } else panel.hidden = !open;
    card.classList.toggle('expanded', open);
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? '收起项目详情' : '展开项目详情';
    button.setAttribute('aria-label', button.textContent + ' · ' + title.textContent);
  }
  setExpanded(false);
  button.addEventListener('click', () => {
    const top = button.getBoundingClientRect().top;
    const opening = button.getAttribute('aria-expanded') === 'false';
    if (expandedProject !== setExpanded) expandedProject?.(false);
    setExpanded(opening, true);
    expandedProject = setExpanded;
    const delta = button.getBoundingClientRect().top - top;
    if (delta) window.scrollBy({top: delta, behavior: 'instant'});
  });
  surface.addEventListener('click', event => {
    if (!event.target.closest('a,button')) button.click();
  });
});

const hoverMotion = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
document.querySelectorAll('.glass').forEach(card => {
  let frame = 0, x, y;
  card.addEventListener('pointermove', event => {
    if (!hoverMotion.matches || event.pointerType === 'touch') return;
    x = event.clientX;
    y = event.clientY;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (x - rect.left) + 'px');
      card.style.setProperty('--my', (y - rect.top) + 'px');
      card.classList.add('pointer-lit');
      frame = 0;
    });
  });
  card.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    card.classList.remove('pointer-lit');
  });
});
const revealTargets = [...document.querySelectorAll('.section>.section-heading,.about-grid,.skills-grid,.project-grid,.filters,.gallery-section,.contact')];
revealTargets.forEach(target => target.dataset.reveal = '');
if (!reduced.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); }
  }), {threshold:0});
  revealTargets.forEach(target => observer.observe(target));
} else revealTargets.forEach(target => target.classList.add('is-in'));

// A single moving highlight is shared by the navigation and gallery filters.
function moveSelection(container, selected) {
  let indicator = container.querySelector('.selection-indicator');
  if (!indicator) {
    indicator = document.createElement('span');
    indicator.className = 'selection-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    container.prepend(indicator);
  }
  indicator.hidden = !selected;
  if (!selected) return;
  const previous = indicator.getBoundingClientRect();
  const bounds = container.getBoundingClientRect();
  const next = selected.getBoundingClientRect();
  const x = next.left - bounds.left;
  const y = next.top - bounds.top;
  indicator.getAnimations().forEach(animation => animation.cancel());
  indicator.style.width = next.width + 'px';
  indicator.style.height = next.height + 'px';
  indicator.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  if (previous.width && !reduced.matches) {
    indicator.animate([
      {transform: 'translate(' + (previous.left - bounds.left) + 'px,' + (previous.top - bounds.top) + 'px) scale(' + previous.width / next.width + ',' + previous.height / next.height + ')'},
      {transform: 'translate(' + x + 'px,' + y + 'px) scale(1)'}
    ], {duration: 220, easing: 'cubic-bezier(.16,1,.3,1)'});
  }
}
const header = document.querySelector('header');
const navigation = header.querySelector('nav');
const navLinks = [...navigation.querySelectorAll('a[href^="#"]')];
const navTargets = navLinks.map(link => document.querySelector(link.hash));
let activeNav = null, headerFrame = 0;
function updateHeader() {
  headerFrame = 0;
  header.classList.toggle('is-scrolled', scrollY > 12);
  const threshold = header.getBoundingClientRect().bottom + 60;
  let selected = null;
  navTargets.forEach((target, i) => {
    if (target.getBoundingClientRect().top <= threshold) selected = navLinks[i];
  });
  if (scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 4) selected = navLinks.at(-1);
  if (selected !== activeNav) {
    activeNav = selected;
    navLinks.forEach(link => {
      if (link === selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    moveSelection(navigation, selected);
  }
}
updateHeader();
addEventListener('scroll', () => {
  if (!headerFrame) headerFrame = requestAnimationFrame(updateHeader);
}, {passive: true});
new ResizeObserver(() => {
  root.style.setProperty('--header-offset', Math.ceil(header.getBoundingClientRect().height + 28) + 'px');
  moveSelection(navigation, activeNav);
}).observe(header);
const sections = [...document.querySelectorAll('.gallery-section')];
const filters = [...document.querySelectorAll('[data-filter]')];
const results = document.createElement('div');
results.className = 'gallery-results';
sections[0].before(results);
results.append(...sections);
let filterAnimation;
let selectedFilter = 'all';
const filterBar = document.querySelector('.filters');
new ResizeObserver(() => {
  moveSelection(filterBar, filters.find(button => button.dataset.filter === selectedFilter));
}).observe(filterBar);
function filterGallery(id, animate = true) {
  if (selectedFilter === id && animate) return;
  selectedFilter = id;
  filterAnimation?.cancel();
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === id)));
  moveSelection(filterBar, filters.find(button => button.dataset.filter === id));
  const update = () => sections.forEach(section => section.hidden = id !== 'all' && section.id !== id);
  if (!animate || reduced.matches || !results.animate) {
    filterAnimation = null;
    update();
    return;
  }
  const outgoing = results.animate([{opacity: 1}, {opacity: .18}], {duration: 70, easing: 'ease-in'});
  filterAnimation = outgoing;
  outgoing.onfinish = () => {
    if (filterAnimation !== outgoing) return;
    update();
    filterAnimation = results.animate([{opacity: .18}, {opacity: 1}], {duration: 110, easing: 'ease-out'});
  };
}
filters.forEach(button => button.addEventListener('click', () => filterGallery(button.dataset.filter)));
function revealGalleryAnchor(hash) {
  if (sections.some(section => '#' + section.id === hash && (section.hidden || selectedFilter !== 'all' && selectedFilter !== section.id))) filterGallery('all', false);
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link) revealGalleryAnchor(link.hash);
}, true);
window.addEventListener('hashchange', () => revealGalleryAnchor(location.hash));
const viewer = document.querySelector('#lightbox');
const image = document.querySelector('#viewer-image');
const caption = document.querySelector('#image-caption');
const original = document.querySelector('#original');
const galleryLinks = [...document.querySelectorAll('.gallery-item>a')];
const projectLinks = [...document.querySelectorAll('.case-pair figure>a')];
let activeLinks = [], index = 0, returnFocus;
function fitImage(img) {
  const rotated = img.dataset.rotation === '-90';
  img.style.setProperty('--rotation', rotated ? '-90deg' : '0deg');
  if (!rotated) { img.style.width = ''; img.style.height = ''; return; }
  if (!img.naturalWidth) return;
  const container = img.parentElement;
  const css = getComputedStyle(container);
  const width = container.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
  const height = container.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
  if (!width || !height) return;
  const scale = Math.min(width / img.naturalHeight, height / img.naturalWidth);
  img.style.width = `${img.naturalWidth * scale}px`;
  img.style.height = `${img.naturalHeight * scale}px`;
}
const orientedImages = [...document.querySelectorAll('.gallery-item img[data-rotation]'), image];
const resizeImages = new ResizeObserver(entries => entries.forEach(entry => fitImage(entry.target.querySelector('img'))));
orientedImages.forEach(img => {
  img.addEventListener('load', () => fitImage(img));
  resizeImages.observe(img.parentElement);
  if (img.complete) fitImage(img);
});
const stage = image.parentElement;
const zoomButton = document.querySelector('#viewer-zoom');
let zoom = 1, panX = 0, panY = 0, gesture, lastTap;
let imageRevision = 0, imageAnimation, viewerClosing = false;
function setPan(x, y) {
  const rotated = image.dataset.rotation === '-90';
  const limitX = Math.max(0, ((rotated ? image.offsetHeight : image.offsetWidth) * zoom - stage.clientWidth) / 2);
  const limitY = Math.max(0, ((rotated ? image.offsetWidth : image.offsetHeight) * zoom - stage.clientHeight) / 2);
  panX = Math.max(-limitX, Math.min(limitX, x));
  panY = Math.max(-limitY, Math.min(limitY, y));
  image.style.setProperty('--pan-x', panX + 'px');
  image.style.setProperty('--pan-y', panY + 'px');
}
function setZoom(value, x, y) {
  imageAnimation?.cancel();
  viewer.classList.remove('is-transitioning');
  const rect = stage.getBoundingClientRect();
  zoom = value;
  image.style.setProperty('--zoom', zoom);
  const offsetX = x === undefined ? 0 : rect.left + rect.width / 2 - x;
  const offsetY = y === undefined ? 0 : rect.top + rect.height / 2 - y;
  setPan(offsetX * (zoom - 1), offsetY * (zoom - 1));
  stage.classList.toggle('zoomed', zoom > 1);
  zoomButton.setAttribute('aria-pressed', String(zoom > 1));
  zoomButton.textContent = zoom > 1 ? '还原大小' : '放大 2 倍';
}
zoomButton.addEventListener('click', () => setZoom(zoom === 1 ? 2 : 1));
stage.addEventListener('pointerdown', event => {
  if (!event.isPrimary) {
    gesture = lastTap = null;
    return;
  }
  if (event.button !== 0) return;
  gesture = {id: event.pointerId, x: event.clientX, y: event.clientY, panX, panY, moved: false};
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove', event => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
  if (Math.hypot(dx, dy) > 8) gesture.moved = true;
  if (zoom > 1 && gesture.moved) setPan(gesture.panX + dx, gesture.panY + dy);
});
stage.addEventListener('pointerup', event => {
  if (gesture?.id !== event.pointerId) return;
  const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
  const moved = gesture.moved || Math.hypot(dx, dy) > 8;
  gesture = null;
  if (moved) {
    lastTap = null;
    if (zoom === 1 && Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
    return;
  }
  if (lastTap && event.timeStamp - lastTap.time < 350 &&
      Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 24) {
    setZoom(zoom === 1 ? 2 : 1, event.clientX, event.clientY);
    lastTap = null;
  } else lastTap = {time: event.timeStamp, x: event.clientX, y: event.clientY};
});
stage.addEventListener('pointercancel', () => { gesture = lastTap = null; });
new ResizeObserver(() => { if (viewer.open) setPan(panX, panY); }).observe(stage);
const viewerStatus = document.querySelector('#viewer-status');

// Measure the visible image inside object-fit: contain, including rotated drawings.
function imageBounds(img) {
  const rect = img.getBoundingClientRect();
  const rotated = img.dataset.rotation === '-90';
  const width = rotated ? img.naturalHeight : img.naturalWidth;
  const height = rotated ? img.naturalWidth : img.naturalHeight;
  const fit = Math.min(rect.width / width, rect.height / height);
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    width: width * fit,
    height: height * fit
  };
}
async function renderImage(thumbnail = null, direction = 0) {
  const revision = ++imageRevision;
  imageAnimation?.cancel();
  gesture = lastTap = null;
  setZoom(1);
  const link = activeLinks[index];
  image.dataset.rotation = link.dataset.rotation || '0';
  image.style.visibility = 'hidden';
  stage.setAttribute('aria-busy', 'true');
  viewerStatus.textContent = '正在加载原图…';
  viewerStatus.hidden = false;
  image.src = link.href;
  image.alt = link.querySelector('img').alt;
  original.href = link.href;
  const title = link.closest('figure')?.querySelector('figcaption strong')?.textContent || image.alt;
  caption.textContent = (index + 1) + ' / ' + activeLinks.length + ' · ' + title;
  try {
    await image.decode();
  } catch {
    if (revision !== imageRevision) return;
    viewerStatus.textContent = '图片暂时无法加载，请点击“打开原图”重试。';
    stage.setAttribute('aria-busy', 'false');
    return;
  }
  if (revision !== imageRevision || !viewer.open || viewerClosing) return;
  fitImage(image);
  image.style.visibility = '';
  viewerStatus.hidden = true;
  stage.setAttribute('aria-busy', 'false');
  if (reduced.matches) return;
  if (thumbnail) {
    const from = imageBounds(thumbnail), to = imageBounds(image);
    viewer.classList.add('is-transitioning');
    imageAnimation = image.animate([
      {translate: (from.x - to.x) + 'px ' + (from.y - to.y) + 'px', scale: from.width / to.width, opacity: .5},
      {translate: '0px 0px', scale: 1, opacity: 1}
    ], {duration: 280, easing: 'cubic-bezier(.16,1,.3,1)'});
    imageAnimation.onfinish = () => viewer.classList.remove('is-transitioning');
  } else {
    imageAnimation = image.animate([
      {opacity: .4, translate: direction * 14 + 'px 0'},
      {opacity: 1, translate: '0px 0px'}
    ], {duration: 180, easing: 'ease-out'});
  }
}
[...galleryLinks, ...projectLinks].forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
  event.preventDefault();
  const pair = link.closest('.case-pair');
  activeLinks = pair
    ? [...pair.querySelectorAll('figure>a')]
    : galleryLinks.filter(item => !item.closest('.gallery-section').hidden);
  index = activeLinks.indexOf(link);
  returnFocus = link;
  viewerClosing = false;
  viewer.classList.remove('is-closing', 'is-transitioning');
  viewer.showModal();
  document.body.style.overflow = 'hidden';
  renderImage(link.querySelector('img'));
}));
function step(direction) {
  if (viewerClosing) return;
  index = (index + direction + activeLinks.length) % activeLinks.length;
  renderImage(null, direction);
}
async function closeViewer() {
  if (viewerClosing || !viewer.open) return;
  viewerClosing = true;
  imageRevision++;
  imageAnimation?.cancel();
  gesture = lastTap = null;
  if (!reduced.matches) {
    viewer.classList.add('is-closing', 'is-transitioning');
    const thumbnail = activeLinks[index]?.querySelector('img');
    const destination = thumbnail && imageBounds(thumbnail);
    const visible = destination?.width > 0 && destination.y > 0 && destination.y < innerHeight;
    let frames = [{opacity: 1}, {opacity: 0}];
    if (visible && zoom === 1 && image.style.visibility !== 'hidden') {
      const from = imageBounds(image);
      frames = [
        {translate: '0px 0px', scale: 1, opacity: 1},
        {translate: (destination.x - from.x) + 'px ' + (destination.y - from.y) + 'px', scale: destination.width / from.width, opacity: .3}
      ];
    }
    imageAnimation = image.animate(frames, {duration: 200, easing: 'cubic-bezier(.4,0,.8,1)', fill: 'forwards'});
    await imageAnimation.finished.catch(() => {});
  }
  viewer.close();
}
document.querySelector('#previous').addEventListener('click', () => step(-1));
document.querySelector('#next').addEventListener('click', () => step(1));
document.querySelector('#close-viewer').addEventListener('click', closeViewer);
viewer.addEventListener('cancel', event => {
  event.preventDefault();
  closeViewer();
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
});
viewer.addEventListener('close', () => {
  imageRevision++;
  imageAnimation?.cancel();
  viewerClosing = false;
  viewer.classList.remove('is-closing', 'is-transitioning');
  document.body.style.overflow = '';
  returnFocus?.focus({preventScroll: true});
});
