'use strict';

// Имя пользователя Telegram без @.
const telegram = 'SashaCodeDesign';
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const setPressed = (buttons, active) => buttons.forEach(button =>
  button.setAttribute('aria-pressed', String(button === active))
);
one('#year').textContent = new Date().getFullYear();

// Navigation and motion
const burger = one('#burger');
const nav = one('#nav');
function showMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
burger.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    burger.focus();
  }
});
matchMedia('(max-width: 760px)').addEventListener('change', () => showMenu(false));

const hero = one('.hero');
const glass = one('.glass');
hero.addEventListener('pointermove', event => {
  if (motion.matches || event.pointerType !== 'mouse') return;
  const bounds = hero.getBoundingClientRect();
  glass.style.setProperty('--dx', ((event.clientX - bounds.left) / bounds.width - 0.5) * 28 + 'px');
  glass.style.setProperty('--dy', ((event.clientY - bounds.top) / bounds.height - 0.5) * 22 + 'px');
});
hero.addEventListener('pointerleave', () => {
  glass.style.removeProperty('--dx');
  glass.style.removeProperty('--dy');
});
if ('IntersectionObserver' in window && !motion.matches) {
  const appear = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
      target.classList.add('in-view');
      appear.unobserve(target);
    });
  }, { threshold: 0.04 });
  all('.project,.services-head,details,.about>div,footer h2').forEach(element => appear.observe(element));
}

const viewOptions = all('[data-view]');
viewOptions.forEach(button => button.addEventListener('click', () => {
  setPressed(viewOptions, button);
  one('.projects').classList.toggle('list', button.dataset.view === 'list');
}));

// Contact and project brief
const brief = one('#brief');
const form = one('form', brief);
const service = form.elements.service;
const idea = form.elements.idea;
const demo = one('#demo');
const contact = 'https://t.me/' + telegram;
const handle = one('[data-handle]');
const message = () => [
  'Александр, здравствуйте! Хочу обсудить проект.',
  service.selectedIndex ? 'Тип сайта — ' + service.value.toLowerCase() + '.' : '',
  idea.value.trim()
].filter(Boolean).join('\n');
function updateMessage() {
  if (telegram) one('#send').href = contact + '?text=' + encodeURIComponent(message());
}
function openBrief(type) {
  if (demo.open) demo.close();
  if (type) service.value = type;
  updateMessage();
  brief.showModal();
}

all('dialog').forEach(dialog => {
  one('.close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
});
all('[data-brief]').forEach(button => button.addEventListener('click', () => openBrief(button.dataset.brief)));
form.addEventListener('input', updateMessage);
form.addEventListener('submit', event => event.preventDefault());
if (telegram) {
  all('[data-telegram]').forEach(link => link.href = contact);
  handle.textContent = '@' + telegram;
  updateMessage();
} else {
  one('#send').hidden = true;
  one('#copy-handle').hidden = true;
  all('[data-telegram]:not(#send)').forEach(link => {
    link.removeAttribute('target');
    link.addEventListener('click', event => { event.preventDefault(); openBrief(); });
  });
  one('#brief>p').textContent = 'Контакт Telegram пока не указан. Можно подготовить и скопировать описание проекта.';
}
let toastTimer;
function notify(text) {
  const toast = one('#toast');
  (one('dialog[open]') || document.body).append(toast);
  toast.textContent = text;
  toast.classList.add('active');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('active'), 2400);
}
async function copyText(value, confirmation) {
  try {
    await navigator.clipboard.writeText(value);
    notify(confirmation);
  } catch {
    const input = document.createElement('textarea');
    input.value = value;
    input.readOnly = true;
    (one('dialog[open]') || document.body).append(input);
    input.select();
    const ok = document.execCommand('copy');
    if (ok) input.remove();
    notify(ok ? confirmation : 'Выделите текст и скопируйте его вручную');
  }
}
one('#copy-handle').addEventListener('click', () => copyText(handle.textContent, 'Имя в Telegram скопировано'));
one('#copy-brief').addEventListener('click', () => copyText(message(), 'Сообщение скопировано'));

// Interactive project concepts
const shop = one('.demo-shop');
const house = one('.demo-house');
const houseMore = one('#house-more');
const cart = one('#cart');
const cartOpen = one('#cart-open');
function expandHouse(expanded) {
  one('#house-description').hidden = !expanded;
  houseMore.setAttribute('aria-expanded', String(expanded));
  houseMore.textContent = expanded ? 'Свернуть' : 'О проекте';
}
houseMore.addEventListener('click', () => expandHouse(houseMore.getAttribute('aria-expanded') !== 'true'));
all('[data-demo]').forEach(button => button.addEventListener('click', () => {
  const isShop = button.dataset.demo === 'pulse';
  house.hidden = isShop;
  shop.hidden = !isShop;
  expandHouse(false);
  showCart(false);
  one('#demo-title').textContent = isShop ? 'Pulse · Концепт магазина' : 'Forma · Концепт сайта';
  one('.demo-foot span').textContent = isShop ? 'Выберите цвет и добавьте наушники в корзину.' : 'Лендинг для архитектурного бюро';
  one('.demo-foot button').dataset.brief = isShop ? 'Интернет-магазин' : 'Лендинг';
  demo.showModal();
  demo.scrollTop = 0;
}));

const colors = all('.swatches button');
let selected = 0;
const quantities = colors.map(() => 0);
const colorName = index => colors[index].getAttribute('aria-label');
colors.forEach((button, index) => button.addEventListener('click', () => {
  selected = index;
  setPressed(colors, button);
  one('img', shop).dataset.color = index;
  one('#color-name').textContent = colorName(index);
}));
function showCart(open) {
  cart.hidden = !open;
  one('.product').inert = open;
  one('.shop-nav').inert = open;
  if (open) {
    demo.scrollTop = 0;
    cart.scrollTop = 0;
    one('#cart-close').focus({preventScroll:true});
  } else if (demo.open) cartOpen.focus({preventScroll:true});
}
function renderCart() {
  const count = quantities.reduce((total, n) => total + n, 0);
  one('span', cartOpen).textContent = count;
  cartOpen.setAttribute('aria-label', 'Открыть корзину. Товаров ' + count);
  const items = one('#cart-items');
  items.replaceChildren();
  quantities.forEach((quantity, index) => {
    if (!quantity) return;
    const row = document.createElement('div');
    row.className = 'item';
    row.textContent = 'Pulse Air · ' + colorName(index);
    for (const change of [-1, 1]) {
      const btn = document.createElement('button');
      btn.textContent = change > 0 ? '+' : '−';
      btn.setAttribute('aria-label', (change > 0 ? 'Добавить' : 'Убрать') + ' · ' + colorName(index));
      btn.addEventListener('click', () => {
        quantities[index] += change;
        const label = btn.getAttribute('aria-label');
        renderCart();
        (all('button', items).find(item => item.getAttribute('aria-label') === label) || one('#cart-close')).focus({preventScroll:true});
      });
      row.append(btn);
      if (change < 0) row.append(String(quantity));
    }
    items.append(row);
  });
  const total = document.createElement('strong');
  total.textContent = count ? 'Итого ' + (4990 * count).toLocaleString('ru-RU') + ' ₴' : 'Корзина пуста';
  items.append(total);
}
one('#add-cart').addEventListener('click', () => {
  quantities[selected] += 1;
  renderCart();
  showCart(true);
});
cartOpen.addEventListener('click', () => { renderCart(); showCart(true); });
one('#cart-close').addEventListener('click', () => showCart(false));
