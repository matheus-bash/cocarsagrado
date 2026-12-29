import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** As cartas chegam viradas num monte, abrem em leque e se viram do meio pras pontas. Escolher uma mostra a leitura dela. */
export function ligarCartas(secao: HTMLElement) {
	const mao = secao.querySelector<HTMLElement>('.mt-cartas-mao')!;
	const cartas = gsap.utils.toArray<HTMLElement>('.mt-carta', secao);
	const respostas = gsap.utils.toArray<HTMLElement>('.mt-resposta', secao);
	const giros = cartas.map((carta) => carta.querySelector<HTMLElement>('.mt-carta-giro')!);
	const emFila = matchMedia('(max-width: 820px)');
	const parada = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const doMeio = cartas.findIndex((carta) => carta.ariaSelected === 'true');
	let escolhida = doMeio;

	const escolher = (nova: number) => {
		if (nova === escolhida) return;

		escolhida = nova;
		cartas.forEach((carta, i) => {
			carta.ariaSelected = String(i === nova);
			carta.tabIndex = i === nova ? 0 : -1;
			respostas[i].toggleAttribute('data-aberta', i === nova);
		});
	};

	const centro = (carta: HTMLElement) => carta.offsetLeft + carta.offsetWidth / 2 - mao.clientWidth / 2;
	const trazer = (i: number, jeito: ScrollBehavior) => mao.scrollTo({ left: centro(cartas[i]), behavior: jeito });

	/** Na fila, o tombo de cada carta depende de quanto ela está longe do meio. */
	const tombar = () => {
		if (!emFila.matches) return;

		const passo = cartas.length > 1 ? centro(cartas[1]) - centro(cartas[0]) : 1;
		const longe = cartas.map((carta) => (centro(carta) - mao.scrollLeft) / passo);

		cartas.forEach((carta, i) => carta.style.setProperty('--n', gsap.utils.clamp(-2, 2, longe[i]).toFixed(3)));
		escolher(longe.reduce((perto, d, i) => (Math.abs(d) < Math.abs(longe[perto]) ? i : perto), 0));
	};

	const arrumar = () => {
		if (emFila.matches) {
			trazer(escolhida, 'instant');
			tombar();
		} else cartas.forEach((carta, i) => carta.style.setProperty('--n', String(i - doMeio)));
	};

	mao.addEventListener('scroll', tombar, { passive: true });
	new ResizeObserver(arrumar).observe(mao);

	cartas.forEach((carta, i) => {
		carta.addEventListener('click', () => {
			if (emFila.matches) trazer(i, parada ? 'instant' : 'smooth');
			else escolher(i);
		});
	});

	mao.addEventListener('keydown', (evento) => {
		const passo = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];

		if (!passo) return;

		evento.preventDefault();

		const nova = gsap.utils.wrap(0, cartas.length, escolhida + passo);

		if (emFila.matches) trazer(nova, 'instant');
		escolher(nova);
		cartas[nova].focus({ preventScroll: true });
	});

	if (parada) return;

	const lado = (i: number) => (i % 2 ? 1 : -1);

	mao.style.animation = 'none';
	mao.style.opacity = '0';

	ScrollTrigger.create({
		trigger: secao,
		start: 'top 45%',
		once: true,
		onEnter: () => {
			const meio = mao.getBoundingClientRect().left + mao.clientWidth / 2;
			const ateOMonte = cartas.map((carta) => {
				const { left, width } = carta.getBoundingClientRect();

				return meio - left - width / 2;
			});

			gsap.set(giros, { rotationY: 180 });
			gsap.set(cartas, { x: (i) => ateOMonte[i] + lado(i) * innerWidth * 0.75, y: 90, rotation: (i) => lado(i) * 24 });
			mao.style.opacity = '';
			// Fora do lugar, as cartas fariam a fila correr atrás delas.
			mao.style.scrollSnapType = 'none';
			gsap
				.timeline({ defaults: { ease: 'power3.out' }, onComplete: () => { mao.style.scrollSnapType = ''; } })
				.to(cartas, { x: (i) => ateOMonte[i] + lado(i) * 5, y: (i) => i * -3, rotation: (i) => lado(i) * 3, duration: 0.7, stagger: 0.09 })
				.to(cartas, { x: 0, y: 0, rotation: 0, duration: 0.9, ease: 'expo.out', stagger: { each: 0.05, from: 'center' } }, '>-0.05')
				.to(giros, { rotationY: 0, duration: 0.85, ease: 'power2.inOut', stagger: { each: 0.11, from: 'center' } }, '<0.35')
				.set([...cartas, ...giros], { clearProps: 'transform' });
		},
	});
}
