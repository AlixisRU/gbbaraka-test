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
  calcWeight();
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

function calcWeight() {
  const w = +calcForm.w.value;
  const len = +calcForm.len.value;
  const th = +calcForm.th.value;
  const ru = document.documentElement.lang === 'ru';
  const ok = w > 0 && len > 0 && th > 0;
  const area = w * len;
  const kg = area * th * 0.00092;
  const fmt = (x) => x.toLocaleString('ru-RU', { maximumFractionDigits: 1 });

  $('#res').textContent = ok
    ? `≈ ${fmt(kg)}${ru ? ' кг · ' : ' kg · '}${fmt(area)}${ru ? ' м²' : ' m²'}`
    : '';

  return ok
    ? `${w}${ru ? ' м × ' : ' m × '}${len}${ru ? ' м, ' : ' m, '}${th}${ru ? ' мкм, ≈ ' : ' mkm, ≈ '}${fmt(kg)}${ru ? ' кг' : ' kg'}`
    : '';
}

calcForm.addEventListener('input', calcWeight);
calcForm.addEventListener('submit', (e) => {
  e.preventDefault();
  form.v.value = calcWeight();
  $('#order').scrollIntoView();
});
calcWeight();
