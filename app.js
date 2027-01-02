const $ = (q) => document.querySelector(q);
const form = $('#f');
const nav = $('.site-nav');
const burger = $('#burger');
const langBtn = $('#lang');
const calcForm = $('#c');

function setLang(lang) {
  const next = lang === 'ru' ? 'ru' : 'uz';
  document.documentElement.lang = next;
  langBtn.textContent = next === 'uz' ? 'RU' : 'UZ';
  [...form.pr.options].forEach((o) => {
    o.textContent = o.dataset[next];
  });
  try {
    localStorage.setItem('lang', next);
  } catch (e) {}
  if (calcForm.w.options.length) calcWeight();
}

let initialLang = new URLSearchParams(location.search).get('lang');
try {
  initialLang = initialLang || localStorage.getItem('lang');
} catch (e) {}
setLang(initialLang === 'ru' ? 'ru' : 'uz');

langBtn.addEventListener('click', () => {
  setLang(document.documentElement.lang === 'uz' ? 'ru' : 'uz');
});

burger.addEventListener('click', () => {
  const opened = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(opened));
});

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    if (link.getAttribute('href')?.startsWith('#')) {
      nav.querySelectorAll('a').forEach((a) => a.classList.remove('on'));
      link.classList.add('on');
    }
  });
});

document.querySelectorAll('.ask').forEach((btn) => {
  btn.addEventListener('click', () => {
    form.pr.selectedIndex = Number(btn.dataset.p || 0);
  });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const ru = document.documentElement.lang === 'ru';
  const labels = ru
    ? ['Заявка с сайта', 'Имя', 'Телефон', 'Продукция', 'Объём и размер']
    : ['Saytdan ariza', 'Ism', 'Telefon', 'Mahsulot', 'Hajm va o‘lcham'];
  const text = [
    labels[0],
    `${labels[1]}: ${form.n.value}`,
    `${labels[2]}: ${form.ph.value}`,
    `${labels[3]}: ${form.pr.value}`,
    `${labels[4]}: ${form.v.value}`
  ].join('\n');

  const doneLink = $('#done a');
  doneLink.href = 'https://t.me/gb_baraka?text=' + encodeURIComponent(text);
  $('#done').style.display = 'block';
  doneLink.click();
});

// 1 kg dan chiqadigan metr = COEF / (eni × mikron)
const COEF = 960;
const f = calcForm.elements;
let mode = 'kg';

for (let w = 1; w <= 16; w += 0.5) f.w.add(new Option(String(w).replace('.', ','), w));
for (let t = 10; t <= 120; t += 10) f.th.add(new Option(t, t));
f.w.value = f.wr.value = 3.5;
f.th.value = f.thr.value = 50;

function calcWeight() {
  const ru = document.documentElement.lang === 'ru';
  const w = +f.w.value;
  const th = +f.th.value;
  const price = +f.price.value;
  const per = COEF / (w * th);
  const amount = +f[mode].value;
  const ok = amount > 0 && price >= 0 && f.price.value !== '';
  const len = mode === 'kg' ? per * amount : amount / w;
  const kg = mode === 'kg' ? amount : len / per;
  const fmt = (x, d = 0) => x.toLocaleString('ru-RU', { maximumFractionDigits: d });
  const show = (id, x, d) => { $('#' + id).textContent = ok ? fmt(x, d) : '—'; };

  show('needKg', kg, 2);
  show('len', len, 2);
  show('sum', kg * price);
  show('per', per, 2);
  show('mp', price / per);

  if (!ok) return '';
  const size = `${fmt(w, 1)} ${ru ? 'м' : 'm'} × ${th} ${ru ? 'мкм' : 'mkm'}`;
  const area = mode === 'm2' ? `${fmt(amount, 2)} ${ru ? 'м²' : 'm²'}, ` : '';
  return `${size}, ${area}≈ ${fmt(kg, 2)} ${ru ? 'кг' : 'kg'}, ${fmt(len, 2)} ${ru ? 'м' : 'm'}, ${fmt(kg * price)} ${ru ? 'сум' : 'so‘m'}`;
}

calcForm.addEventListener('input', (e) => {
  const pair = { w: 'wr', wr: 'w', th: 'thr', thr: 'th' }[e.target.name];
  if (pair) f[pair].value = e.target.value;
  calcWeight();
});
calcForm.addEventListener('click', (e) => {
  const b = e.target.closest('button[type="button"]');
  if (!b) return;
  if (b.dataset.kg) f.kg.value = b.dataset.kg;
  if (b.dataset.mode) {
    mode = b.dataset.mode;
    calcForm.querySelectorAll('[data-mode]').forEach((t) => t.setAttribute('aria-pressed', String(t === b)));
    calcForm.querySelectorAll('[data-for]').forEach((el) => { el.hidden = el.dataset.for !== mode; });
  }
  calcWeight();
});
calcForm.addEventListener('submit', (e) => {
  e.preventDefault();
  form.v.value = calcWeight();
  $('#order').scrollIntoView();
});
calcWeight();
