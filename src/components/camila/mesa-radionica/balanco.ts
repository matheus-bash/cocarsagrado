import { gsap } from 'gsap';

// O tampo dentro da imagem, em frações dela: a borda do fundo é mais curta que a da frente.
const FUNDO_Y = 0.045;
const FRENTE_Y = 0.755;
const FRENTE_MEIA_LARGURA = 0.478;
const ENCOLHE = 0.806;
const HORIZONTE = (FUNDO_Y - ENCOLHE * FRENTE_Y) / (1 - ENCOLHE);

/** Segundos de uma ida e volta do pêndulo. */
const VOLTA = 3.1;

/** Ponto do tampo (x e z de -1 a 1, z = 1 na frente) em frações da imagem, com o tamanho que a distância dá. */
function noTampo(x: number, z: number) {
	const perto = 1 / (1 + ((1 / ENCOLHE - 1) * (1 - z)) / 2);

	return { x: 0.5 + x * FRENTE_MEIA_LARGURA * perto, y: HORIZONTE + (FRENTE_Y - HORIZONTE) * perto, perto };
}

/** O pêndulo desce, pega balanço e passa a girar por cima da mesa, que acende embaixo dele. */
export function balancar(cena: HTMLElement) {
	const peca = <T extends HTMLElement>(classe: string) => cena.querySelector<T>(`.${classe}`)!;
	const tampo = peca('mr-tampo');
	const acesa = peca('mr-acesa');
	const luz = peca('mr-luz');
	const dentro = luz.querySelector<HTMLElement>('.mr-mesa')!;
	const sombra = peca('mr-sombra');
	const pendulo = peca<HTMLImageElement>('mr-pendulo');

	gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
		const estado = { desce: 0, forca: 0, roda: 0, tempo: 0 };
		let L = 0;
		let A = 0;
		let luzL = 0;
		let luzA = 0;
		let fio = 0;

		function pintar() {
			const fase = (estado.tempo / VOLTA) * Math.PI * 2;
			const rumo = 0.35 + estado.tempo * 0.085;
			// Começa num vai e vem e vai abrindo até girar em roda, no sentido horário de quem olha a mesa de cima.
			const longo = Math.sin(fase) * estado.forca;
			const curto = -Math.cos(fase) * estado.forca * estado.roda;
			const x = (longo * Math.cos(rumo) - curto * Math.sin(rumo)) * 0.8;
			const z = (longo * Math.sin(rumo) + curto * Math.cos(rumo)) * 0.62;
			const ponto = noTampo(x, z);
			const px = ponto.x * L;
			const py = ponto.y * A;
			const alto = (0.02 + 0.022 * (x * x + z * z)) * L + (1 - estado.desce) * L * 0.75;
			const tamanho = 0.82 + 0.2 * ponto.perto;
			const comprido = fio * tamanho;
			const giro = Math.asin(gsap.utils.clamp(-1, 1, (px - L / 2) / comprido));

			pendulo.style.transform = `translateY(${py - alto - comprido * Math.cos(giro)}px) rotate(${-giro}rad) scale(${tamanho})`;
			sombra.style.transform = `translate(${px}px, ${py}px) scale(${ponto.perto})`;
			sombra.style.opacity = String(estado.desce);
			luz.style.transform = `translate(${px - luzL / 2}px, ${py - luzA / 2}px)`;
			dentro.style.transform = `translate(${luzL / 2 - px}px, ${luzA / 2 - py}px)`;
		}

		function medir() {
			L = tampo.clientWidth;
			A = tampo.clientHeight;
			luzL = luz.clientWidth;
			luzA = luz.clientHeight;
			fio = pendulo.clientHeight;
			pintar();
		}

		cena.classList.add('mr-ligada');

		const entrada = gsap
			.timeline({ paused: true })
			.fromTo(acesa, { opacity: 0 }, { opacity: 0.6, duration: 5, ease: 'sine.inOut' }, 3)
			.fromTo(luz, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'sine.out' }, 1.2)
			.to(estado, { desce: 1, duration: 2, ease: 'power2.out' }, 0.3)
			.to(estado, { forca: 1, duration: 4.5, ease: 'sine.inOut' }, 1.4)
			.to(estado, { roda: 0.8, duration: 5, ease: 'sine.inOut' }, 3.2);

		const rodar = (_: number, passou: number) => {
			estado.tempo += Math.min(passou, 50) / 1000;
			pintar();
		};

		const tamanho = new ResizeObserver(medir);

		// Longe da tela, nada roda.
		const olho = new IntersectionObserver(([vista]) => {
			gsap.ticker.remove(rodar);
			entrada.paused(!vista.isIntersecting);
			if (vista.isIntersecting) gsap.ticker.add(rodar);
		});

		tamanho.observe(tampo);
		tamanho.observe(pendulo);
		olho.observe(cena);

		return () => {
			gsap.ticker.remove(rodar);
			tamanho.disconnect();
			olho.disconnect();
			cena.classList.remove('mr-ligada');
			for (const el of [pendulo, sombra, luz, dentro]) el.removeAttribute('style');
		};
	});
}
