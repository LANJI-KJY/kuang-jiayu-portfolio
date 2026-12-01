const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
root.classList.add('motion-ready');
requestAnimationFrame(() => root.classList.add('is-ready'));
// Review updates: keep the portfolio copy concise and add the requested model link.
const aboutCopy = document.querySelector('#about .about-copy');
if (aboutCopy) {
  aboutCopy.innerHTML = '<p>获 <span class="award-competition">成图大赛</span>、<span class="award-competition">3D大赛</span> 双料 <strong class="award-primary">全国一等奖</strong>，均连创校史最佳，且为学校在这两项赛事中唯一的国一获奖者/团队（队长）。</p>';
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
if (!reduced.matches && matchMedia('(pointer:fine)').matches) {
  document.querySelectorAll('.glass').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX-r.left}px`);
      card.style.setProperty('--my', `${e.clientY-r.top}px`);
    });
  });
}
const revealTargets = [...document.querySelectorAll('.section>.section-heading,.about-grid,.skills-grid,.project-grid,.filters,.gallery-section,.contact')];
revealTargets.forEach(target => target.dataset.reveal = '');
if (!reduced.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); }
  }), {threshold:0});
  revealTargets.forEach(target => observer.observe(target));
} else revealTargets.forEach(target => target.classList.add('is-in'));

const header = document.querySelector('header');
const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
const navTargets = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
const updateHeader = () => header?.classList.toggle('is-scrolled', scrollY > 12);
updateHeader();
addEventListener('scroll', updateHeader, {passive:true});
if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => link.setAttribute('aria-current', String(link.getAttribute('href') === '#' + entry.target.id)));
  }), {rootMargin:'-38% 0px -53% 0px',threshold:0});
  navTargets.forEach(target => navObserver.observe(target));
}
const sections = [...document.querySelectorAll('.gallery-section')];
const filters = [...document.querySelectorAll('[data-filter]')];
function filterGallery(id) {
  const update = () => {
    sections.forEach(section => section.hidden = id !== 'all' && section.id !== id);
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === id)));
  };
  if (!reduced.matches && document.startViewTransition) document.startViewTransition(update);
  else update();
}
filters.forEach(button => button.addEventListener('click', () => filterGallery(button.dataset.filter)));
window.addEventListener('hashchange', () => { if (sections.some(s => '#'+s.id === location.hash)) filterGallery('all'); });
document.querySelectorAll('.project').forEach(project => project.addEventListener('toggle', () => {
  project.querySelector('.detail-label').textContent = project.open ? '收起项目详情' : '展开项目详情';
}));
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
function renderImage() {
  const link = activeLinks[index];
  image.dataset.rotation = link.dataset.rotation || '0';
  image.src = link.href; image.alt = link.querySelector('img').alt;
  requestAnimationFrame(() => fitImage(image));
  original.href = link.href;
  const title = link.closest('figure')?.querySelector('figcaption strong')?.textContent || image.alt;
  caption.textContent = `${index+1} / ${activeLinks.length} · ${title}`;
}
[...galleryLinks, ...projectLinks].forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
  event.preventDefault();
  const pair = link.closest('.case-pair');
  activeLinks = pair
    ? [...pair.querySelectorAll('figure>a')]
    : galleryLinks.filter(item => !item.closest('.gallery-section').hidden);
  index = activeLinks.indexOf(link);returnFocus = link;renderImage();viewer.showModal();document.body.style.overflow='hidden';
}));
let slideAnimation;
function step(direction) {
  index = (index + direction + activeLinks.length) % activeLinks.length;
  renderImage();
  slideAnimation?.cancel();
  if (!reduced.matches && image.animate) {
    slideAnimation = image.animate([
      { opacity: .65, translate: direction * 12 + 'px 0' },
      { opacity: 1, translate: '0 0' }
    ], { duration: 185, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
}
document.querySelector('#previous').addEventListener('click', () => step(-1));
document.querySelector('#next').addEventListener('click', () => step(1));
document.querySelector('#close-viewer').addEventListener('click', () => viewer.close());
viewer.addEventListener('keydown', event => {if(event.key==='ArrowLeft'){event.preventDefault();step(-1);}if(event.key==='ArrowRight'){event.preventDefault();step(1);}});
viewer.addEventListener('close', () => {document.body.style.overflow='';returnFocus?.focus({preventScroll:true});});
