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
		url: 'https://avia.tutu.ru/f/Bishkek/Sankt-peterburg/',
		departure: null, arrival: null,
	},
	{
		name: 'Ош → Санкт-Петербург',
		country: 'Россия',
		photo: 'assets/route-spb-2.jpg',
		price: 46200, oldPrice: 55000, discount: 16,
		url: 'https://avia.tutu.ru/f/Osh/Sankt-peterburg/',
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

/* =========================================================================
   ПОИСК: подсказки городов в полях «Откуда» / «Куда» и переход в выдачу
   ========================================================================= */

/* Города: название, страна (вторая строка подсказки), slug для ссылки Туту */
const CITIES = [
	{ name: 'Бишкек',          country: 'Кыргызстан', slug: 'Bishkek' },
	{ name: 'Ош',              country: 'Кыргызстан', slug: 'Osh' },
	{ name: 'Москва',          country: 'Россия',     slug: 'Moskva' },
	{ name: 'Санкт-Петербург', country: 'Россия',     slug: 'Sankt-peterburg' },
	{ name: 'Новосибирск',     country: 'Россия',     slug: 'Novosibirsk' },
	{ name: 'Екатеринбург',    country: 'Россия',     slug: 'Ekaterinburg' },
	{ name: 'Казань',          country: 'Россия',     slug: 'Kazan' },
	{ name: 'Красноярск',      country: 'Россия',     slug: 'Krasnoyarsk' },
	{ name: 'Благовещенск',    country: 'Россия',     slug: 'Blagoveshcensk' },
];

/* Популярные маршруты (таблица «Кыргызстан → Маршруты»).
   По ним строится список «куда летят» из выбранного города. */
const SEARCH_ROUTES = [
	['Москва', 'Ош'],
	['Ош', 'Москва'],
	['Москва', 'Бишкек'],
	['Бишкек', 'Москва'],
	['Санкт-Петербург', 'Ош'],
	['Ош', 'Санкт-Петербург'],
	['Новосибирск', 'Бишкек'],
	['Санкт-Петербург', 'Бишкек'],
	['Благовещенск', 'Ош'],
	['Красноярск', 'Ош'],
	['Новосибирск', 'Ош'],
	['Екатеринбург', 'Бишкек'],
	['Екатеринбург', 'Ош'],
	['Бишкек', 'Новосибирск'],
	['Ош', 'Новосибирск'],
	['Бишкек', 'Санкт-Петербург'],
	['Бишкек', 'Казань'],
	['Бишкек', 'Красноярск'],
];

/* Если второй город не выбран — показываем эти списки */
const DEFAULT_FROM = ['Бишкек', 'Ош', 'Москва', 'Санкт-Петербург', 'Новосибирск', 'Екатеринбург'];
const DEFAULT_TO   = ['Москва', 'Санкт-Петербург', 'Новосибирск', 'Казань', 'Бишкек', 'Ош'];

const SUGGEST_LIMIT = 6;

const norm = (s) => s.trim().toLowerCase().replace(/ё/g, 'е');
const findCity = (value) => CITIES.find((c) => norm(c.name) === norm(value || ''));
const cityByName = (name) => CITIES.find((c) => c.name === name);

function getSuggestions(role, query, otherValue) {
	const other = findCity(otherValue);
	let list;

	if (query) {
		// Пользователь печатает: сначала совпадения с начала слова, потом внутри
		const q = norm(query);
		const starts = CITIES.filter((c) => norm(c.name).startsWith(q));
		const inside = CITIES.filter((c) => !norm(c.name).startsWith(q) && norm(c.name).includes(q));
		list = [...starts, ...inside];
	} else {
		// Поле пустое или только что открыто: популярные направления
		let related = [];
		if (other) {
			related = role === 'to'
				? SEARCH_ROUTES.filter((r) => r[0] === other.name).map((r) => r[1])
				: SEARCH_ROUTES.filter((r) => r[1] === other.name).map((r) => r[0]);
		}
		const names = [...new Set([...related, ...(role === 'to' ? DEFAULT_TO : DEFAULT_FROM)])];
		list = names.map(cityByName).filter(Boolean);
	}

	if (other) list = list.filter((c) => c !== other);
	return list.slice(0, SUGGEST_LIMIT);
}

function initSearch() {
	const form = document.getElementById('search');
	if (!form) return;

	const fields = {
		from: form.querySelector('[data-role="from"]'),
		to:   form.querySelector('[data-role="to"]'),
	};
	const inputs = {
		from: fields.from.querySelector('.search__input'),
		to:   fields.to.querySelector('.search__input'),
	};

	Object.keys(fields).forEach((role) => {
		const field = fields[role];
		const input = inputs[role];
		const otherInput = inputs[role === 'from' ? 'to' : 'from'];

		const list = document.createElement('ul');
		list.className = 'suggest';
		list.id = `suggest-${role}`;
		list.setAttribute('role', 'listbox');
		list.hidden = true;
		field.appendChild(list);

		input.setAttribute('role', 'combobox');
		input.setAttribute('aria-controls', list.id);
		input.setAttribute('aria-expanded', 'false');
		input.setAttribute('aria-autocomplete', 'list');

		let items = [];
		let active = -1;
		let typed = false;   // false — показываем популярные, true — фильтруем по вводу

		const setActive = (i) => {
			active = i;
			list.querySelectorAll('.suggest__item').forEach((el, idx) => {
				el.classList.toggle('is-active', idx === active);
				el.setAttribute('aria-selected', idx === active ? 'true' : 'false');
			});
		};

		const render = () => {
			items = getSuggestions(role, typed ? input.value : '', otherInput.value);
			if (!items.length) { close(); return; }

			list.innerHTML = items.map((c, i) => `
				<li class="suggest__item" role="option" data-index="${i}">
					<span class="suggest__name">${c.name}</span>
					<span class="suggest__country">${c.country}</span>
				</li>`).join('');
			list.hidden = false;
			input.setAttribute('aria-expanded', 'true');

			const current = findCity(input.value);
			setActive(current ? Math.max(items.indexOf(current), 0) : 0);
		};

		const close = () => {
			list.hidden = true;
			input.setAttribute('aria-expanded', 'false');
			active = -1;
		};

		const pick = (i) => {
			const city = items[i];
			if (!city) return;
			input.value = city.name;
			typed = false;
			close();
			// После «Откуда» сразу предлагаем «Куда»
			if (role === 'from') inputs.to.focus();
			else input.blur();
		};

		// Клик по любому месту поля ставит курсор в поле
		field.addEventListener('mousedown', (e) => {
			if (e.target === input || list.contains(e.target)) return;
			e.preventDefault();
			input.focus();
		});

		input.addEventListener('focus', () => {
			typed = false;
			input.select();
			render();
		});

		input.addEventListener('input', () => {
			typed = input.value.trim() !== '';
			render();
		});

		input.addEventListener('blur', () => {
			close();
			// Если ввели город без выбора из списка — подставляем правильное написание
			const city = findCity(input.value);
			if (city) input.value = city.name;
		});

		input.addEventListener('keydown', (e) => {
			if (list.hidden) {
				if (e.key === 'ArrowDown') { render(); e.preventDefault(); }
				return;
			}
			if (e.key === 'ArrowDown') {
				e.preventDefault();
				setActive((active + 1) % items.length);
			} else if (e.key === 'ArrowUp') {
				e.preventDefault();
				setActive((active - 1 + items.length) % items.length);
			} else if (e.key === 'Enter') {
				e.preventDefault();
				pick(active);
			} else if (e.key === 'Escape') {
				close();
			}
		});

		// mousedown, чтобы поле не теряло фокус раньше выбора
		list.addEventListener('mousedown', (e) => {
			e.preventDefault();
			const li = e.target.closest('.suggest__item');
			if (li) pick(Number(li.dataset.index));
		});
		list.addEventListener('mousemove', (e) => {
			const li = e.target.closest('.suggest__item');
			if (li && Number(li.dataset.index) !== active) setActive(Number(li.dataset.index));
		});
	});

	// «Найти авиабилеты» → выдача Туту по направлению
	form.addEventListener('submit', (e) => {
		e.preventDefault();

		const from = findCity(inputs.from.value);
		const to = findCity(inputs.to.value);

		if (!from) { inputs.from.focus(); return; }
		if (!to || to === from) { inputs.to.focus(); return; }

		window.open(`https://avia.tutu.ru/f/${from.slug}/${to.slug}/`, '_blank', 'noopener');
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
	initSearch();
	initLang();
	initFaq();
});
