/* =========================================================================
   Лендинг «Авиабилеты из Кыргызстана» — интерактив
   Цены пока статические (заглушки). Живые цены подключим отдельным
   модулем через calendar.tutu.ru, когда будет доступ к ручкам.
   ========================================================================= */

/* ---------------- Популярные направления ----------------
   Порядок и фото — как в макете (10 карточек, видно 5).
   to: 'ru' — плашка «В Россию», 'kg' — «В Кыргызстан».
   Ссылка ведёт в выдачу Туту по направлению. Цены пока не показываем —
   «Уточнить цену»; живые цены подключим через calendar.tutu.ru. */
const ROUTES = [
	{ from: 'Ош',           to: 'Москва',          dir: 'ru', photo: 'route-moscow.jpg',       url: 'Osh/Moskva' },
	{ from: 'Москва',       to: 'Бишкек',          dir: 'kg', photo: 'route-bishkek.jpg',      url: 'Moskva/Bishkek' },
	{ from: 'Ош',           to: 'Санкт-Петербург', dir: 'ru', photo: 'route-spb.jpg',          url: 'Osh/Sankt-peterburg' },
	{ from: 'Ош',           to: 'Екатеринбург',    dir: 'ru', photo: 'route-ekaterinburg.jpg', url: 'Osh/Ekaterinburg' },
	{ from: 'Благовещенск', to: 'Ош',              dir: 'kg', photo: 'route-osh.jpg',          url: 'Blagoveshcensk/Osh' },
	{ from: 'Новосибирск',  to: 'Бишкек',          dir: 'kg', photo: 'route-bishkek.jpg',      url: 'Novosibirsk/Bishkek' },
	{ from: 'Бишкек',       to: 'Санкт-Петербург', dir: 'ru', photo: 'route-spb-bridges.jpg',  url: 'Bishkek/Sankt-peterburg' },
	{ from: 'Красноярск',   to: 'Ош',              dir: 'kg', photo: 'route-osh.jpg',          url: 'Krasnoyarsk/Osh' },
	{ from: 'Екатеринбург', to: 'Бишкек',          dir: 'kg', photo: 'route-bishkek.jpg',      url: 'Ekaterinburg/Bishkek' },
	{ from: 'Новосибирск',  to: 'Ош',              dir: 'kg', photo: 'route-osh.jpg',          url: 'Novosibirsk/Osh' },
];

const DIR_LABEL = { ru: 'В Россию', kg: 'В Кыргызстан' };
const FLAG = {
	// флажки 16×12 со скруглением, как в макете
	ru: '<svg class="route__flag-ico" viewBox="0 0 16 12" aria-hidden="true"><rect width="16" height="12" rx="2" fill="#1A47B8"/><path d="M2 0h12a2 2 0 0 1 2 2v2H0V2a2 2 0 0 1 2-2Z" fill="#fff"/><path d="M0 8h16v2a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V8Z" fill="#F93939"/></svg>',
	kg: '<img class="route__flag-ico" src="assets/flag-kg-mini.png" alt="" aria-hidden="true">',
};

/* ---------------- Рендер карточек направлений ---------------- */
function renderRoutes() {
	const row = document.getElementById('routes-row');
	if (!row) return;

	row.innerHTML = ROUTES.map((r) => `
		<a class="route" href="https://avia.tutu.ru/f/${r.url}/" target="_blank" rel="noopener" draggable="false">
			<div class="route__media">
				<img src="assets/${r.photo}" alt="" loading="lazy" draggable="false">
				<span class="route__flag">${FLAG[r.dir]}${DIR_LABEL[r.dir]}</span>
			</div>
			<h3 class="route__name">${r.from}&nbsp;→<br>${r.to}</h3>
			<span class="route__price">Уточнить цену</span>
		</a>
	`).join('');
}

/* ---------------- Карусель: стрелки + перетаскивание ----------------
   Стрелка сдвигает на одну карточку (шаг 271px). Левая стрелка появляется,
   когда карусель сдвинута; правая прячется в конце.
   Мышью можно тянуть ленту (как на tutu.ru); после отпускания лента
   доезжает до ближайшей карточки. На тачпаде и телефоне — обычный свайп. */
function initCarousel() {
	const view = document.querySelector('.carousel__viewport');
	const row = document.getElementById('routes-row');
	const navs = document.querySelectorAll('.carousel__nav');
	if (!view || !row || !navs.length) return;

	const step = () => {
		const card = row.querySelector('.route');
		if (!card) return view.clientWidth;
		const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
		return card.offsetWidth + gap;
	};
	const maxScroll = () => view.scrollWidth - view.clientWidth;

	const update = () => {
		const x = view.scrollLeft;
		navs.forEach((btn) => {
			btn.disabled = Number(btn.dataset.dir) < 0 ? x <= 2 : x >= maxScroll() - 2;
		});
	};

	const snapTo = (index) => {
		const s = step();
		const target = Math.max(0, Math.min(maxScroll(), Math.round(index) * s));
		view.scrollTo({ left: target, behavior: 'smooth' });
	};

	navs.forEach((btn) => {
		btn.addEventListener('click', () => {
			snapTo(Math.round(view.scrollLeft / step()) + Number(btn.dataset.dir));
		});
	});

	/* Перетаскивание мышью */
	let down = false, dragged = false, startX = 0, startScroll = 0, lastX = 0, lastT = 0, speed = 0;
	view.addEventListener('pointerdown', (e) => {
		if (e.pointerType !== 'mouse' || e.button !== 0) return;
		down = true; dragged = false;
		startX = lastX = e.clientX; lastT = performance.now(); speed = 0;
		startScroll = view.scrollLeft;
	});
	window.addEventListener('pointermove', (e) => {
		if (!down) return;
		const dx = e.clientX - startX;
		if (!dragged && Math.abs(dx) > 5) {
			dragged = true;
			view.classList.add('is-dragging');
			view.setPointerCapture?.(e.pointerId);
		}
		if (!dragged) return;
		const now = performance.now();
		speed = (e.clientX - lastX) / Math.max(1, now - lastT);   // px/мс
		lastX = e.clientX; lastT = now;
		view.scrollLeft = startScroll - dx;
	});
	const end = () => {
		if (!down) return;
		down = false;
		if (!dragged) return;
		view.classList.remove('is-dragging');
		// инерция: быстрый рывок докручивает до следующей карточки
		const fling = -speed * 180;
		snapTo((view.scrollLeft + fling) / step());
	};
	window.addEventListener('pointerup', end);
	window.addEventListener('pointercancel', end);
	// после перетаскивания клик по карточке не должен открывать ссылку
	view.addEventListener('click', (e) => {
		if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }
	}, true);

	view.addEventListener('scroll', update, { passive: true });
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

const MONTHS_FULL = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const CAL_MONTHS_AHEAD = 12;   // насколько вперёд можно листать календарь

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a, b) => a && b && a.getTime() === b.getTime();

/* Общее состояние формы: даты и пассажиры */
const searchState = {
	depart: null,    // Date; пока null — в поле остаётся текст из макета
	ret: null,       // Date или null
	adults: 1,
	children: [],    // возрасты детей
	cabin: 'econom', // econom | business
};

/* Закрыть все выпадающие окна формы (кроме переданного) */
const searchPopups = [];
function closeSearchPopups(except) {
	searchPopups.forEach((p) => { if (p !== except) p.close(); });
}

function setDepart(d) {
	searchState.depart = d;
	const el = document.querySelector('[data-date-value]');
	if (el) el.textContent = formatDate(d);
	// Обратная дата не может быть раньше даты вылета
	if (searchState.ret && searchState.ret < d) setReturn(null);
}

function setReturn(d) {
	searchState.ret = d;
	const el = document.querySelector('[data-return-value]');
	const field = document.querySelector('[data-role="return"]');
	if (!el) return;
	el.textContent = d ? formatDate(d) : 'Обратно';
	el.classList.toggle('search__value--muted', !d);
	if (field) field.classList.toggle('is-filled', !!d);
}

/* ---------------- Календарь для «Когда» и «Обратно» ---------------- */
function createCalendar(field, kind) {
	const pop = document.createElement('div');
	pop.className = 'cal';
	pop.hidden = true;
	field.appendChild(pop);

	let view; // первый день показанного месяца

	const minDate = () => {
		const today = startOfDay(new Date());
		if (kind === 'return' && searchState.depart && searchState.depart > today) return searchState.depart;
		return today;
	};
	const maxMonth = () => {
		const t = new Date();
		return new Date(t.getFullYear(), t.getMonth() + CAL_MONTHS_AHEAD, 1);
	};

	const render = () => {
		const min = minDate();
		const firstMonth = new Date(min.getFullYear(), min.getMonth(), 1);
		const y = view.getFullYear();
		const m = view.getMonth();
		const shift = (new Date(y, m, 1).getDay() + 6) % 7;   // неделя с понедельника
		const days = new Date(y, m + 1, 0).getDate();
		const selected = kind === 'return' ? searchState.ret : searchState.depart;
		const other = kind === 'return' ? searchState.depart : searchState.ret;

		let cells = '';
		for (let i = 0; i < shift; i++) cells += '<span class="cal__day cal__day--empty"></span>';
		for (let d = 1; d <= days; d++) {
			const date = new Date(y, m, d);
			const cls = ['cal__day'];
			if (date < min) cls.push('is-disabled');
			if (sameDay(date, selected)) cls.push('is-selected');
			else if (sameDay(date, other)) cls.push('is-other');
			cells += `<button type="button" class="${cls.join(' ')}" data-day="${d}"${date < min ? ' disabled' : ''}>${d}</button>`;
		}

		pop.innerHTML = `
			<div class="cal__head">
				<button type="button" class="cal__nav" data-dir="-1" aria-label="Предыдущий месяц"${view <= firstMonth ? ' disabled' : ''}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>
				</button>
				<span class="cal__title">${MONTHS_FULL[m]} ${y}</span>
				<button type="button" class="cal__nav" data-dir="1" aria-label="Следующий месяц"${view >= maxMonth() ? ' disabled' : ''}>
					<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>
				</button>
			</div>
			<div class="cal__week"><span>пн</span><span>вт</span><span>ср</span><span>чт</span><span>пт</span><span>сб</span><span>вс</span></div>
			<div class="cal__grid">${cells}</div>`;
	};

	const api = {
		field,
		open() {
			closeSearchPopups(api);
			const sel = (kind === 'return' ? searchState.ret : searchState.depart) || minDate();
			view = new Date(sel.getFullYear(), sel.getMonth(), 1);
			render();
			pop.hidden = false;
			field.classList.add('is-open');
		},
		close() {
			pop.hidden = true;
			field.classList.remove('is-open');
		},
		get isOpen() { return !pop.hidden; },
	};

	pop.addEventListener('click', (e) => {
		e.stopPropagation();
		const nav = e.target.closest('.cal__nav');
		if (nav && !nav.disabled) {
			view = new Date(view.getFullYear(), view.getMonth() + Number(nav.dataset.dir), 1);
			render();
			return;
		}
		const day = e.target.closest('.cal__day[data-day]');
		if (day && !day.disabled) {
			const date = new Date(view.getFullYear(), view.getMonth(), Number(day.dataset.day));
			if (kind === 'return') setReturn(date); else setDepart(date);
			api.close();
		}
	});

	field.addEventListener('click', () => { api.isOpen ? api.close() : api.open(); });

	searchPopups.push(api);
	return api;
}

/* ---------------- Окно «Кто летит» ---------------- */
const PAX_MAX = 9;

function plural(n, one, few, many) {
	const n10 = n % 10, n100 = n % 100;
	if (n10 === 1 && n100 !== 11) return one;
	if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
	return many;
}

function createPax(field) {
	const valueEl = field.querySelector('.search__value');
	const pop = document.createElement('div');
	pop.className = 'pax';
	pop.hidden = true;
	field.appendChild(pop);

	const total = () => searchState.adults + searchState.children.length;

	const updateLabel = () => {
		const n = total();
		const cabin = searchState.cabin === 'business' ? 'бизнес' : 'эконом';
		valueEl.textContent = `${n} ${plural(n, 'пассажир', 'пассажира', 'пассажиров')}, ${cabin}`;
	};

	const ageOptions = (sel) => Array.from({ length: 12 }, (_, a) =>
		`<option value="${a}"${a === sel ? ' selected' : ''}>${a} ${plural(a, 'год', 'года', 'лет')}</option>`).join('');

	const render = () => {
		const s = searchState;
		const kids = s.children.map((age, i) => `
			<div class="pax__age">
				<span>Возраст ребёнка ${i + 1}</span>
				<select class="pax__select" data-child="${i}" aria-label="Возраст ребёнка ${i + 1}">${ageOptions(age)}</select>
			</div>`).join('');

		pop.innerHTML = `
			<div class="pax__row">
				<div class="pax__text"><b>Взрослые</b><small>От 12 лет</small></div>
				<div class="pax__stepper">
					<button type="button" class="pax__btn" data-act="adults" data-d="-1" aria-label="Меньше взрослых"${s.adults <= 1 ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>
					<span class="pax__count">${s.adults}</span>
					<button type="button" class="pax__btn" data-act="adults" data-d="1" aria-label="Больше взрослых"${total() >= PAX_MAX ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button>
				</div>
			</div>
			<div class="pax__row">
				<div class="pax__text"><b>Дети</b><small>До 12 лет</small></div>
				<div class="pax__stepper">
					<button type="button" class="pax__btn" data-act="children" data-d="-1" aria-label="Меньше детей"${s.children.length <= 0 ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>
					<span class="pax__count">${s.children.length}</span>
					<button type="button" class="pax__btn" data-act="children" data-d="1" aria-label="Больше детей"${total() >= PAX_MAX ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button>
				</div>
			</div>
			${kids ? `<div class="pax__ages">${kids}</div>` : ''}
			<div class="pax__class">
				<span class="pax__label">Класс обслуживания</span>
				<div class="pax__seg" role="radiogroup" aria-label="Класс обслуживания">
					<button type="button" role="radio" class="pax__seg-btn${s.cabin === 'econom' ? ' is-active' : ''}" data-cabin="econom" aria-checked="${s.cabin === 'econom'}">Эконом</button>
					<button type="button" role="radio" class="pax__seg-btn${s.cabin === 'business' ? ' is-active' : ''}" data-cabin="business" aria-checked="${s.cabin === 'business'}">Бизнес</button>
				</div>
			</div>`;
	};

	const api = {
		field,
		open() {
			closeSearchPopups(api);
			render();
			pop.hidden = false;
			field.classList.add('is-open');
		},
		close() {
			pop.hidden = true;
			field.classList.remove('is-open');
		},
		get isOpen() { return !pop.hidden; },
	};

	pop.addEventListener('click', (e) => {
		e.stopPropagation();
		const btn = e.target.closest('.pax__btn');
		if (btn && !btn.disabled) {
			const d = Number(btn.dataset.d);
			if (btn.dataset.act === 'adults') searchState.adults += d;
			else if (d > 0) searchState.children.push(5);
			else searchState.children.pop();
			render();
			updateLabel();
			return;
		}
		const seg = e.target.closest('.pax__seg-btn');
		if (seg) {
			searchState.cabin = seg.dataset.cabin;
			render();
			updateLabel();
		}
	});

	pop.addEventListener('change', (e) => {
		const sel = e.target.closest('.pax__select');
		if (sel) searchState.children[Number(sel.dataset.child)] = Number(sel.value);
	});

	field.addEventListener('click', () => { api.isOpen ? api.close() : api.open(); });

	searchPopups.push(api);
	return api;
}

function initDatesAndPax() {
	const form = document.getElementById('search');
	if (!form) return;

	const dateField = form.querySelector('[data-role="date"]');
	const returnField = form.querySelector('[data-role="return"]');
	const paxField = form.querySelector('[data-role="pax"]');

	if (dateField) createCalendar(dateField, 'date');

	// Дата из макета («15 дек, вс») — считаем её выбранной, чтобы календарь её подсветил
	const startText = document.querySelector('[data-date-value]');
	const m = startText && startText.textContent.match(/^(\d{1,2})\s+([а-я]+)/);
	if (m && MONTHS.includes(m[2])) {
		const today = startOfDay(new Date());
		let d = new Date(today.getFullYear(), MONTHS.indexOf(m[2]), Number(m[1]));
		if (d < today) d = new Date(today.getFullYear() + 1, d.getMonth(), d.getDate());
		setDepart(d);
	}
	if (returnField) createCalendar(returnField, 'return');
	if (paxField) createPax(paxField);

	// Быстрые даты под формой (плашки городов обрабатывает initSearch)
	document.querySelectorAll('.chip[data-offset]').forEach((chip) => {
		chip.addEventListener('click', () => {
			const d = startOfDay(new Date());
			d.setDate(d.getDate() + (Number(chip.dataset.offset) || 0));
			if (chip.dataset.chip === 'date') setDepart(d);
			if (chip.dataset.chip === 'return') {
				if (searchState.depart && d < searchState.depart) return;
				setReturn(d);
			}
			closeSearchPopups();
		});
	});

	// Клик мимо формы закрывает окна; Esc тоже
	document.addEventListener('mousedown', (e) => {
		searchPopups.forEach((p) => { if (p.isOpen && !p.field.contains(e.target)) p.close(); });
	});
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') closeSearchPopups();
	});
}

/* =========================================================================
   ПОИСК: подсказки городов в полях «Откуда» / «Куда» и переход в выдачу
   ========================================================================= */

/* Города для подсказок: [название, страна, slug для ссылки avia.tutu.ru/f/{откуда}/{куда}/].
   Названия и slug взяты из подсказок avia.tutu.ru (suggest/city/v5).
   Порядок важен: при вводе совпадения показываются в этом порядке,
   поэтому сначала Кыргызстан и Россия — главный фокус лендинга. */
const CITIES = [
	['Бишкек', 'Кыргызстан', 'Bishkek'],
	['Ош', 'Кыргызстан', 'Osh'],
	['Джалал-Абад', 'Кыргызстан', 'Djalal-abad'],
	['Баткен', 'Кыргызстан', 'Batken'],
	['Каракол', 'Кыргызстан', 'Karakol'],
	['Тамчи', 'Кыргызстан', 'Tamchi'],
	['Исфана', 'Кыргызстан', 'Isfana'],
	['Москва', 'Россия', 'Moskva'],
	['Санкт-Петербург', 'Россия', 'Sankt-peterburg'],
	['Новосибирск', 'Россия', 'Novosibirsk'],
	['Екатеринбург', 'Россия', 'Ekaterinburg'],
	['Казань', 'Россия', 'Kazan'],
	['Красноярск', 'Россия', 'Krasnoyarsk'],
	['Благовещенск', 'Россия', 'Blagoveshcensk'],
	['Сочи', 'Россия', 'Sochi'],
	['Краснодар', 'Россия', 'Krasnodar'],
	['Ростов-на-Дону', 'Россия', 'Rostov-na-donu'],
	['Самара', 'Россия', 'Samara'],
	['Уфа', 'Россия', 'Ufa'],
	['Пермь', 'Россия', 'Perm'],
	['Челябинск', 'Россия', 'Chelyabinsk'],
	['Омск', 'Россия', 'Omsk'],
	['Тюмень', 'Россия', 'Tyumen'],
	['Иркутск', 'Россия', 'Irkutsk'],
	['Хабаровск', 'Россия', 'Habarovsk'],
	['Владивосток', 'Россия', 'Vladivostok'],
	['Калининград', 'Россия', 'Kaliningrad'],
	['Минеральные Воды', 'Россия', 'Mineralnie_vodi'],
	['Нижний Новгород', 'Россия', 'Nijniy_novgorod'],
	['Волгоград', 'Россия', 'Volgograd'],
	['Воронеж', 'Россия', 'Voronej'],
	['Саратов', 'Россия', 'Saratov'],
	['Оренбург', 'Россия', 'Orenburg'],
	['Сургут', 'Россия', 'Surgut'],
	['Нижневартовск', 'Россия', 'Nijnevartovsk'],
	['Новый Уренгой', 'Россия', 'Noviy_urengoy'],
	['Якутск', 'Россия', 'Yakutsk'],
	['Магадан', 'Россия', 'Magadan'],
	['Петропавловск-Камчатский', 'Россия', 'Petropavlovsk-kamchatskiy'],
	['Южно-Сахалинск', 'Россия', 'Yujno-sahalinsk'],
	['Барнаул', 'Россия', 'Barnaul'],
	['Кемерово', 'Россия', 'Kemerovo'],
	['Новокузнецк', 'Россия', 'Novokuzneck'],
	['Томск', 'Россия', 'Tomsk'],
	['Абакан', 'Россия', 'Abakan'],
	['Кызыл', 'Россия', 'Kizil'],
	['Улан-Удэ', 'Россия', 'Ulan-ude'],
	['Чита', 'Россия', 'Chita'],
	['Мурманск', 'Россия', 'Murmansk'],
	['Архангельск', 'Россия', 'Arhangelsk'],
	['Сыктывкар', 'Россия', 'Siktivkar'],
	['Анапа', 'Россия', 'Anapa'],
	['Махачкала', 'Россия', 'Mahachkala'],
	['Грозный', 'Россия', 'Grozniy'],
	['Владикавказ', 'Россия', 'Vladikavkaz'],
	['Нальчик', 'Россия', 'Nalchik'],
	['Астрахань', 'Россия', 'Astrahan'],
	['Ставрополь', 'Россия', 'Stavropol'],
	['Белгород', 'Россия', 'Belgorod'],
	['Курск', 'Россия', 'Kursk'],
	['Липецк', 'Россия', 'Lipeck'],
	['Тамбов', 'Россия', 'Tambov'],
	['Пенза', 'Россия', 'Penza'],
	['Ульяновск', 'Россия', 'Ulyanovsk'],
	['Чебоксары', 'Россия', 'Cheboksari'],
	['Ижевск', 'Россия', 'Ijevsk'],
	['Киров', 'Россия', 'Kirov'],
	['Йошкар-Ола', 'Россия', 'Yoshkar-ola'],
	['Саранск', 'Россия', 'Saransk'],
	['Набережные Челны', 'Россия', 'Naberejnie_chelni'],
	['Нижнекамск', 'Россия', 'Nijnekamsk'],
	['Магнитогорск', 'Россия', 'Magnitogorsk'],
	['Курган', 'Россия', 'Kurgan'],
	['Ханты-Мансийск', 'Россия', 'Hanti-mansiysk'],
	['Когалым', 'Россия', 'Kogalim'],
	['Ноябрьск', 'Россия', 'Noyabrsk'],
	['Салехард', 'Россия', 'Salehard'],
	['Надым', 'Россия', 'Nadim'],
	['Горно-Алтайск', 'Россия', 'Gorno-altaysk'],
	['Бийск', 'Россия', 'Biysk'],
	['Ярославль', 'Россия', 'Yaroslavl'],
	['Иваново', 'Россия', 'Ivanovo'],
	['Кострома', 'Россия', 'Kostroma'],
	['Вологда', 'Россия', 'Vologda'],
	['Череповец', 'Россия', 'Cherepovec'],
	['Псков', 'Россия', 'Pskov'],
	['Великий Новгород', 'Россия', 'Novgorod_velikiy'],
	['Петрозаводск', 'Россия', 'Petrozavodsk'],
	['Калуга', 'Россия', 'Kaluga'],
	['Брянск', 'Россия', 'Bryansk'],
	['Смоленск', 'Россия', 'Smolensk'],
	['Тверь', 'Россия', 'Tver'],
	['Тула', 'Россия', 'Tula'],
	['Рязань', 'Россия', 'Ryazan'],
	['Владимир', 'Россия', 'Vladimir'],
	['Орёл', 'Россия', 'Oryol'],
	['Элиста', 'Россия', 'Elista'],
	['Геленджик', 'Россия', 'Gelendjik'],
	['Ухта', 'Россия', 'Uhta'],
	['Воркута', 'Россия', 'Vorkuta'],
	['Нерюнгри', 'Россия', 'Neryungri'],
	['Мирный', 'Россия', 'Mirniy'],
	['Анадырь', 'Россия', 'Anadir'],
	['Комсомольск-на-Амуре', 'Россия', 'Komsomolsk-na-amure'],
	['Братск', 'Россия', 'Bratsk'],
	['Усть-Илимск', 'Россия', 'Ust-ilimsk'],
	['Алматы', 'Казахстан', 'Almati'],
	['Астана', 'Казахстан', 'Astana'],
	['Шымкент', 'Казахстан', 'Shimkent'],
	['Караганда', 'Казахстан', 'Karaganda'],
	['Актау', 'Казахстан', 'Aktau'],
	['Актобе', 'Казахстан', 'Aktobe'],
	['Атырау', 'Казахстан', 'Atirau'],
	['Уральск', 'Казахстан', 'Uralsk'],
	['Костанай', 'Казахстан', 'Kostanay'],
	['Павлодар', 'Казахстан', 'Pavlodar'],
	['Усть-Каменогорск', 'Казахстан', 'Ust-kamenogorsk'],
	['Семей', 'Казахстан', 'Semey'],
	['Кызылорда', 'Казахстан', 'Kizilorda'],
	['Тараз', 'Казахстан', 'Taraz'],
	['Туркестан', 'Казахстан', 'Turkestan'],
	['Ташкент', 'Узбекистан', 'Tashkent'],
	['Самарканд', 'Узбекистан', 'Samarkand'],
	['Бухара', 'Узбекистан', 'Buhara'],
	['Наманган', 'Узбекистан', 'Namangan'],
	['Андижан', 'Узбекистан', 'Andijan'],
	['Фергана', 'Узбекистан', 'Fergana'],
	['Ургенч', 'Узбекистан', 'Urgench'],
	['Нукус', 'Узбекистан', 'Nukus'],
	['Карши', 'Узбекистан', 'Karshi'],
	['Термез', 'Узбекистан', 'Termez'],
	['Душанбе', 'Таджикистан', 'Dushanbe'],
	['Худжанд', 'Таджикистан', 'Hudjand'],
	['Куляб', 'Таджикистан', 'Kulyab'],
	['Бохтар', 'Таджикистан', 'Bohtar'],
	['Ашхабад', 'Туркменистан', 'Ashhabad'],
	['Баку', 'Азербайджан', 'Baku'],
	['Гянджа', 'Азербайджан', 'Gyandja'],
	['Ереван', 'Армения', 'Erevan'],
	['Тбилиси', 'Грузия', 'Tbilisi'],
	['Батуми', 'Грузия', 'Batumi'],
	['Кутаиси', 'Грузия', 'Kutaisi'],
	['Минск', 'Беларусь', 'Minsk'],
	['Кишинёв', 'Молдавия', 'Kishinyov'],
	['Стамбул', 'Турция', 'Stambul'],
	['Анталья', 'Турция', 'Antalya'],
	['Анкара', 'Турция', 'Ankara'],
	['Измир', 'Турция', 'Izmir'],
	['Даламан', 'Турция', 'Dalaman'],
	['Бодрум', 'Турция', 'Bodrum'],
	['Трабзон', 'Турция', 'Trabzon'],
	['Дубай', 'ОАЭ', 'Dubay'],
	['Абу-Даби', 'ОАЭ', 'Abu-dabi'],
	['Шарджа', 'ОАЭ', 'Shardja'],
	['Рас-Эль-Хайма', 'ОАЭ', 'Ras-el-hayma'],
	['Доха', 'Катар', 'Doha'],
	['Эр-Рияд', 'Саудовская Аравия', 'Er-riyad'],
	['Джидда', 'Саудовская Аравия', 'Djidda'],
	['Медина', 'Саудовская Аравия', 'Medina'],
	['Маскат', 'Оман', 'Maskat'],
	['Манама', 'Бахрейн', 'Manama'],
	['Эль-Кувейт', 'Кувейт', 'El-kuveyt'],
	['Тегеран', 'Иран', 'Tegeran'],
	['Мешхед', 'Иран', 'Meshhed'],
	['Тель-Авив', 'Израиль', 'Tel-aviv'],
	['Амман', 'Иордания', 'Amman'],
	['Каир', 'Египет', 'Kair'],
	['Шарм-эль-Шейх', 'Египет', 'Sharm-el-sheyh'],
	['Хургада', 'Египет', 'Hurgada'],
	['Тунис', 'Тунис', 'Tunis'],
	['Дели', 'Индия', 'Deli'],
	['Мумбаи', 'Индия', 'Mumbai'],
	['Гоа', 'Индия', 'Goa'],
	['Бангалор', 'Индия', 'Bangalor'],
	['Ченнаи', 'Индия', 'Chennai'],
	['Калькутта', 'Индия', 'Kalkutta'],
	['Хайдарабад', 'Индия', 'Haydarabad'],
	['Катманду', 'Непал', 'Katmandu'],
	['Коломбо', 'Шри-Ланка', 'Kolombo'],
	['Мале', 'Мальдивы', 'Male'],
	['Карачи', 'Пакистан', 'Karachi'],
	['Лахор', 'Пакистан', 'Lahor'],
	['Исламабад', 'Пакистан', 'Islamabad'],
	['Дакка', 'Бангладеш', 'Dakka'],
	['Пекин', 'Китай', 'Pekin'],
	['Шанхай', 'Китай', 'Shanhay'],
	['Гуанчжоу', 'Китай', 'Guanchjou'],
	['Шэньчжэнь', 'Китай', 'Shenchjen'],
	['Урумчи', 'Китай', 'Urumchi'],
	['Харбин', 'Китай', 'Harbin'],
	['Санья', 'Китай', 'Sanya'],
	['Чэнду', 'Китай', 'Chendu'],
	['Сиань', 'Китай', 'Sian'],
	['Гонконг', 'Гонконг', 'Gonkong'],
	['Макао', 'Макао', 'Makao'],
	['Тайбэй', 'Тайвань', 'Taybey'],
	['Сеул', 'Корея Южная', 'Seul'],
	['Пусан', 'Корея Южная', 'Pusan'],
	['Токио', 'Япония', 'Tokio'],
	['Осака', 'Япония', 'Osaka'],
	['Улан-Батор', 'Монголия', 'Ulan-bator'],
	['Бангкок', 'Таиланд', 'Bangkok'],
	['Пхукет', 'Таиланд', 'Phuket'],
	['Паттайя', 'Таиланд', 'Pattayya'],
	['Чиангмай', 'Таиланд', 'Chiangmay'],
	['Ханой', 'Вьетнам', 'Hanoy'],
	['Хошимин', 'Вьетнам', 'Hoshimin'],
	['Нячанг', 'Вьетнам', 'Nyachang'],
	['Дананг', 'Вьетнам', 'Danang'],
	['Фукуок', 'Вьетнам', 'Fukuok'],
	['Пномпень', 'Камбоджа', 'Pnompen'],
	['Куала-Лумпур', 'Малайзия', 'Kuala-lumpur'],
	['Сингапур', 'Сингапур', 'Singapur'],
	['Денпасар', 'Индонезия', 'Denpasar'],
	['Джакарта', 'Индонезия', 'Djakarta'],
	['Сидней', 'Австралия', 'Sidney'],
	['Окленд', 'Новая Зеландия', 'Oklend'],
	['Лондон', 'Великобритания', 'London'],
	['Париж', 'Франция', 'Parij'],
	['Берлин', 'Германия', 'Berlin'],
	['Мюнхен', 'Германия', 'Myunhen'],
	['Франкфурт-на-Майне', 'Германия', 'Frankfurt-na-mayne'],
	['Рим', 'Италия', 'Rim'],
	['Милан', 'Италия', 'Milan'],
	['Венеция', 'Италия', 'Veneciya'],
	['Неаполь', 'Италия', 'Neapol'],
	['Мадрид', 'Испания', 'Madrid'],
	['Барселона', 'Испания', 'Barselona'],
	['Лиссабон', 'Португалия', 'Lissabon'],
	['Порту', 'Португалия', 'Portu'],
	['Амстердам', 'Нидерланды', 'Amsterdam'],
	['Брюссель', 'Бельгия', 'Bryussel'],
	['Вена', 'Австрия', 'Vena'],
	['Прага', 'Чехия', 'Praga'],
	['Будапешт', 'Венгрия', 'Budapesht'],
	['Варшава', 'Польша', 'Varshava'],
	['Краков', 'Польша', 'Krakov'],
	['Белград', 'Сербия', 'Belgrad'],
	['Подгорица', 'Черногория', 'Podgorica'],
	['Тиват', 'Черногория', 'Tivat'],
	['Афины', 'Греция', 'Afini'],
	['Салоники', 'Греция', 'Saloniki'],
	['Ираклион', 'Греция', 'Iraklion'],
	['Ларнака', 'Кипр', 'Larnaka'],
	['Пафос', 'Кипр', 'Pafos'],
	['Валлетта', 'Мальта', 'Valletta'],
	['Цюрих', 'Швейцария', 'Cyurih'],
	['Женева', 'Швейцария', 'Jeneva'],
	['Копенгаген', 'Дания', 'Kopengagen'],
	['Осло', 'Норвегия', 'Oslo'],
	['Хельсинки', 'Финляндия', 'Helsinki'],
	['Рига', 'Латвия', 'Riga'],
	['Вильнюс', 'Литва', 'Vilnyus'],
	['Таллин', 'Эстония', 'Tallin'],
	['Дублин', 'Ирландия', 'Dublin'],
	['Эдинбург', 'Великобритания', 'Edinburg'],
	['Ницца', 'Франция', 'Nicca'],
	['Нью-Йорк', 'США', 'Nyu-york'],
	['Майами', 'США', 'Mayami'],
	['Лос-Анджелес', 'США', 'Los-andjeles'],
	['Сан-Франциско', 'США', 'San-francisko'],
	['Чикаго', 'США', 'Chikago'],
	['Вашингтон', 'США', 'Vashington'],
	['Торонто', 'Канада', 'Toronto'],
	['Монреаль', 'Канада', 'Monreal'],
	['Ванкувер', 'Канада', 'Vankuver'],
	['Мехико', 'Мексика', 'Mehiko'],
	['Канкун', 'Мексика', 'Kankun'],
	['Гавана', 'Куба', 'Gavana'],
	['Варадеро', 'Куба', 'Varadero'],
	['Пунта-Кана', 'Доминикана', 'Punta-kana'],
	['Сан-Паулу', 'Бразилия', 'San-paulu'],
	['Рио-де-Жанейро', 'Бразилия', 'Rio-de-janeyro'],
	['Лима', 'Перу', 'Lima'],
	['Богота', 'Колумбия', 'Bogota'],
	['Найроби', 'Кения', 'Nayrobi'],
	['Занзибар', 'Танзания', 'Zanzibar'],
	['Аддис-Абеба', 'Эфиопия', 'Addis-abeba'],
	['Кейптаун', 'ЮАР', 'Keyptaun'],
	['Йоханнесбург', 'ЮАР', 'Yohannesburg'],
	['Маврикий', 'Маврикий', 'Port-lui'],
	['Маэ', 'Сейшельские острова', 'Mae'],
].map(([name, country, slug]) => ({ name, country, slug }));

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
			closeSearchPopups();
			typed = false;
			input.select();
			render();
		});

		// Повторный клик по уже активному полю снова открывает список
		input.addEventListener('click', () => {
			if (list.hidden) render();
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

	// Плашки городов под «Откуда» / «Куда»: подставляют город в поле
	document.querySelectorAll('.chip[data-city]').forEach((chip) => {
		chip.addEventListener('click', () => {
			const role = chip.dataset.chip;
			const input = inputs[role];
			const city = findCity(chip.dataset.city);
			if (!input || !city) return;
			closeSearchPopups();
			// Если этот город уже стоит во втором поле — меняем поля местами
			const other = inputs[role === 'from' ? 'to' : 'from'];
			if (findCity(other.value) === city) other.value = input.value;
			input.value = city.name;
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

/* Переключатель языка RU / KG — в отдельном файле js/i18n.js */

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

/* ---------------- «Выбрать билет» → наверх к форме поиска ----------------
   Плавно прокручиваем к началу страницы (виден весь первый экран с формой)
   и ставим курсор в «Куда» — сразу открывается список направлений. */
function initFlyCta() {
	const cta = document.querySelector('.fly__cta');
	const to = document.querySelector('[data-role="to"] .search__input');
	if (!cta || !to) return;

	cta.addEventListener('click', (e) => {
		e.preventDefault();
		let done = false;
		const focusTo = () => {
			if (done) return;
			done = true;
			to.focus({ preventScroll: true });
		};
		window.addEventListener('scrollend', focusTo, { once: true });
		setTimeout(focusTo, 1200);   // запасной вариант для браузеров без scrollend
		window.scrollTo({ top: 0, behavior: 'smooth' });
	});
}

/* ---------------- Подвал на телефоне: разделы раскрываются по нажатию ---------------- */
function initFooterAccordion() {
	document.querySelectorAll('.footer__acc').forEach((h) => {
		h.setAttribute('role', 'button');
		h.setAttribute('tabindex', '0');
		h.setAttribute('aria-expanded', 'false');
		const toggle = () => {
			if (!window.matchMedia('(max-width: 767px)').matches) return;
			const open = h.classList.toggle('is-open');
			h.setAttribute('aria-expanded', String(open));
		};
		h.addEventListener('click', toggle);
		h.addEventListener('keydown', (e) => {
			if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
		});
	});
}

/* ---------------- Старт ---------------- */
document.addEventListener('DOMContentLoaded', () => {
	renderRoutes();
	initCarousel();
	initPromoCopy();
	initSwap();
	initDatesAndPax();
	initSearch();
	initFlyCta();
	initFaq();
	initFooterAccordion();
});
