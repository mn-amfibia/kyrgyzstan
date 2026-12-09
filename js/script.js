/* =========================================================================
   Лендинг «Авиабилеты из Кыргызстана» — интерактив
   Цены пока статические (заглушки). Живые цены подключим отдельным
   модулем через calendar.tutu.ru, когда будет доступ к ручкам.
   ========================================================================= */

/* ---------------- Данные по направлениям ----------------
   departure / arrival — авиа-id Туту для будущего запроса цен
   через calendar.tutu.ru/v2/min_price_calendar
   (проставить реальные id после заполнения таблицы направлений)
--------------------------------------------------------- */
const ROUTES = [
	{
		name: 'Бишкек → Москва',
		country: 'Россия',
		photo: 'assets/route-moscow.jpg',
		price: 41715, oldPrice: 50509, discount: 20,
		url: 'https://avia.tutu.ru/f/Bishkek/Moskva/',
		departure: null, arrival: null,
	},
	{
		name: 'Ош → Москва',
		country: 'Россия',
		photo: 'assets/route-moscow-2.jpg',
		price: 43200, oldPrice: 52000, discount: 17,
		url: 'https://avia.tutu.ru/f/Osh/Moskva/',
		departure: null, arrival: null,
	},
	{
		name: 'Бишкек → Санкт-Петербург',
		country: 'Россия',
		photo: 'assets/route-spb.jpg',
		price: 44900, oldPrice: 53500, discount: 16,
		url: 'https://avia.tutu.ru/f/Bishkek/Sankt-Peterburg/',
		departure: null, arrival: null,
	},
	{
		name: 'Ош → Санкт-Петербург',
		country: 'Россия',
		photo: 'assets/route-spb-2.jpg',
		price: 46200, oldPrice: 55000, discount: 16,
		url: 'https://avia.tutu.ru/f/Osh/Sankt-Peterburg/',
		departure: null, arrival: null,
	},
	{
		name: 'Бишкек → Казань',
		country: 'Россия',
		photo: 'assets/route-kazan.jpg',
		price: 39900, oldPrice: 47000, discount: 15,
		url: 'https://avia.tutu.ru/f/Bishkek/Kazan/',
		departure: null, arrival: null,
	},
	{
		name: 'Бишкек → Новосибирск',
		country: 'Россия',
		photo: 'assets/route-novosibirsk.jpg',
		price: 36400, oldPrice: 42900, discount: 15,
		url: 'https://avia.tutu.ru/f/Bishkek/Novosibirsk/',
		departure: null, arrival: null,
	},
];

const RUB = new Intl.NumberFormat('ru-RU');

/* ---------------- Рендер карточек направлений ---------------- */
function renderRoutes() {
	const row = document.getElementById('routes-row');
	if (!row) return;

	row.innerHTML = ROUTES.map((r) => `
		<a class="route" href="${r.url}" target="_blank" rel="noopener">
			<div class="route__media">
				<span class="route__flag"><img src="assets/flag-ru.svg" alt="">${r.country}</span>
				<img src="${r.photo}" alt="" loading="lazy" aria-hidden="true">
			</div>
			<div class="route__body">
				<h3 class="route__name">${r.name}</h3>
				<div class="route__price">
					<span class="route__now">от ${RUB.format(r.price)}&nbsp;₽</span>
					<span class="route__badge">-${r.discount}%</span>
					<span class="route__old">${RUB.format(r.oldPrice)}&nbsp;₽</span>
				</div>
			</div>
		</a>
	`).join('');
}

/* ---------------- Стрелки карусели ---------------- */
function initCarousel() {
	const row = document.getElementById('routes-row');
	const navs = document.querySelectorAll('.carousel__nav');
	if (!row || !navs.length) return;

	const step = () => {
		const card = row.querySelector('.route');
		if (!card) return row.clientWidth * 0.8;
		const gap = parseFloat(getComputedStyle(row).columnGap) || 14;
		return (card.offsetWidth + gap) * 2;
	};

	const update = () => {
		const max = row.scrollWidth - row.clientWidth - 2;
		navs.forEach((btn) => {
			const dir = Number(btn.dataset.dir);
			btn.disabled = dir < 0 ? row.scrollLeft <= 2 : row.scrollLeft >= max;
		});
	};

	navs.forEach((btn) => {
		btn.addEventListener('click', () => {
			row.scrollBy({ left: Number(btn.dataset.dir) * step(), behavior: 'smooth' });
		});
	});

	row.addEventListener('scroll', update, { passive: true });
	window.addEventListener('resize', update);
	update();
}

/* ---------------- Копирование промокода ---------------- */
function initPromoCopy() {
	document.querySelectorAll('.promo__code').forEach((btn) => {
		const label = btn.querySelector('.promo__code-text');
		const code = btn.dataset.promo;
		if (!label || !code) return;

		btn.addEventListener('click', async () => {
			try {
				await navigator.clipboard.writeText(code);
			} catch (e) {
				const ta = document.createElement('textarea');
				ta.value = code;
				ta.setAttribute('readonly', '');
				ta.style.position = 'absolute';
				ta.style.left = '-9999px';
				document.body.appendChild(ta);
				ta.select();
				try { document.execCommand('copy'); } catch (err) { /* noop */ }
				document.body.removeChild(ta);
			}

			btn.classList.add('is-copied');
			label.textContent = 'Скопировано';

			clearTimeout(btn._timer);
			btn._timer = setTimeout(() => {
				btn.classList.remove('is-copied');
				label.textContent = code;
			}, 1800);
		});
	});
}

/* ---------------- Поменять города местами ---------------- */
function initSwap() {
	const btn = document.querySelector('.search__swap');
	const from = document.querySelector('[data-role="from"] .search__input');
	const to = document.querySelector('[data-role="to"] .search__input');
	if (!btn || !from || !to) return;

	btn.addEventListener('click', () => {
		const tmp = from.value;
		from.value = to.value;
		to.value = tmp;
	});
}

/* ---------------- Быстрые даты под формой ---------------- */
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

function formatDate(date) {
	return `${date.getDate()} ${MONTHS[date.getMonth()]}, ${WEEKDAYS[date.getDay()]}`;
}

function initDateChips() {
	const dateValue = document.querySelector('[data-date-value]');
	const returnValue = document.querySelector('[data-return-value]');

	document.querySelectorAll('.chip').forEach((chip) => {
		chip.addEventListener('click', () => {
			const offset = Number(chip.dataset.offset) || 0;
			const d = new Date();
			d.setDate(d.getDate() + offset);

			if (chip.dataset.chip === 'date' && dateValue) {
				dateValue.textContent = formatDate(d);
			}
			if (chip.dataset.chip === 'return' && returnValue) {
				returnValue.textContent = formatDate(d);
				returnValue.classList.remove('search__value--muted');
			}
		});
	});
}

/* ---------------- Отправка формы поиска ---------------- */
function initSearchSubmit() {
	const form = document.getElementById('search');
	if (!form) return;

	form.addEventListener('submit', (e) => {
		e.preventDefault();
		// TODO: собрать параметры и редиректить в поиск Туту.
		// Пока ведём на общую страницу авиапоиска.
		window.open('https://avia.tutu.ru/', '_blank', 'noopener');
	});
}

/* ---------------- Переключатель языка (заглушка) ---------------- */
function initLang() {
	document.querySelectorAll('.lang__item').forEach((item) => {
		item.addEventListener('click', (e) => {
			e.preventDefault();
			// TODO: подключить словари переводов (ru / ky)
			document.querySelectorAll('.lang__item').forEach((i) => {
				i.classList.remove('is-active');
				i.removeAttribute('aria-current');
			});
			item.classList.add('is-active');
			item.setAttribute('aria-current', 'true');
		});
	});
}

/* ---------------- Аккордеон FAQ: открыт только один пункт ---------------- */
function initFaq() {
	const items = document.querySelectorAll('.faq__item');
	items.forEach((item) => {
		item.addEventListener('toggle', () => {
			if (!item.open) return;
			items.forEach((other) => { if (other !== item) other.open = false; });
		});
	});
}

/* ---------------- Старт ---------------- */
document.addEventListener('DOMContentLoaded', () => {
	renderRoutes();
	initCarousel();
	initPromoCopy();
	initSwap();
	initDateChips();
	initSearchSubmit();
	initLang();
	initFaq();
});
