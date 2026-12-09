// ============ Карточки направлений (данные под Кыргызстан) ============
const ROUTES = [
	{ city: 'Бишкек → Москва', price: 41715, oldPrice: 50509, discount: 20, flag: 'assets/flag-ru.svg', country: 'Россия', img: 'assets/route-1.jpg' },
	{ city: 'Ош → Москва', price: 43200, oldPrice: 52000, discount: 17, flag: 'assets/flag-ru.svg', country: 'Россия', img: 'assets/route-2.jpg' },
	{ city: 'Бишкек → Санкт-Петербург', price: 44900, oldPrice: 53500, discount: 16, flag: 'assets/flag-ru.svg', country: 'Россия', img: 'assets/route-3.jpg' },
	{ city: 'Ош → Санкт-Петербург', price: 46200, oldPrice: 55000, discount: 16, flag: 'assets/flag-ru.svg', country: 'Россия', img: 'assets/route-4.jpg' },
	{ city: 'Бишкек → Казань', price: 39900, oldPrice: 47000, discount: 15, flag: 'assets/flag-ru.svg', country: 'Россия', img: 'assets/route-5.jpg' },
];

function renderRoutes() {
	const row = document.getElementById('routes-row');
	if (!row) return;

	row.innerHTML = ROUTES.map(r => `
		<article class="route-card">
			<div class="route-card__media">
				<span class="route-card__flag"><img src="${r.flag}" alt=""> ${r.country}</span>
				<img src="${r.img}" alt="" loading="lazy">
			</div>
			<div class="route-card__body">
				<h3 class="route-card__name">${r.city}</h3>
				<div class="route-card__price">
					<span class="route-card__price-current">от ${r.price.toLocaleString('ru-RU')} ₽</span>
					<span class="route-card__discount">${r.discount}%</span>
					<span class="route-card__price-old">${r.oldPrice.toLocaleString('ru-RU')} ₽</span>
				</div>
			</div>
		</article>
	`).join('');
}

// ============ Копирование промокода ============
function initPromoCopy() {
	document.querySelectorAll('.promo-copy').forEach(btn => {
		btn.addEventListener('click', async () => {
			const code = btn.dataset.promoCode;

			try {
				await navigator.clipboard.writeText(code);
			} catch (e) {
				// фолбэк для старых браузеров / отсутствия доступа к буферу обмена
				const ta = document.createElement('textarea');
				ta.value = code;
				document.body.appendChild(ta);
				ta.select();
				document.execCommand('copy');
				document.body.removeChild(ta);
			}

			const codeEl = btn.querySelector('.promo-copy__code');
			if (!codeEl) return;
			const original = codeEl.textContent;
			codeEl.textContent = 'Скопировано!';
			setTimeout(() => { codeEl.textContent = original; }, 1500);
		});
	});
}

// ============ Кнопка "поменять местами" города ============
function initSwap() {
	const btn = document.querySelector('.search-swap');
	if (!btn) return;

	btn.addEventListener('click', () => {
		const from = document.querySelector('[data-role="from"] .search-field__input');
		const to = document.querySelector('[data-role="to"] .search-field__input');
		if (!from || !to) return;

		const tmp = from.value;
		from.value = to.value;
		to.value = tmp;
	});
}

// ============ Переключатель языка (заглушка, доработаем позже) ============
function initLangSwitch() {
	document.querySelectorAll('.lang__item').forEach(item => {
		item.addEventListener('click', (e) => {
			// TODO: подключить реальную локализацию,
			// пока просто визуально переключаем активный пункт
			e.preventDefault();
			document.querySelectorAll('.lang__item').forEach(i => {
				i.classList.remove('is-active');
				i.removeAttribute('aria-current');
			});
			item.classList.add('is-active');
			item.setAttribute('aria-current', 'true');
		});
	});
}

document.addEventListener('DOMContentLoaded', () => {
	renderRoutes();
	initPromoCopy();
	initSwap();
	initLangSwitch();
});
