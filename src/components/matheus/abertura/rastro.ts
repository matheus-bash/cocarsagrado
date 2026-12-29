import { gsap } from 'gsap';
import { quandoAbrir } from '../abrir';

const JUNTAS = 5;

/** Os desenhos saem atrás do mouse, um a cada pedaço andado, e os de trás vão sumindo. Sem mouse, passam sozinhos. */
export function ligarRastro(secao: HTMLElement) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const pecas = gsap.utils.toArray<HTMLElement>('.mt-rastro-peca', secao);
	const comMouse = matchMedia('(hover: hover) and (min-width: 821px)');
	const naTela: HTMLElement[] = [];
	let vez = 0;
	let ultimo: { x: number; y: number } | null = null;
	let passeio: gsap.core.Tween | undefined;
	let visivel = false;
	let aberta = false;
	let parado: gsap.core.Tween | undefined;

	const guardar = (peca: HTMLElement) => {
		naTela.splice(naTela.indexOf(peca), 1);
		gsap.to(peca, { opacity: 0, scale: 0.9, rotation: '+=8', duration: 0.7, ease: 'power2.in', overwrite: 'auto' });
	};

	const soltar = (x: number, y: number, dx: number, dy: number) => {
		const peca = pecas[vez++ % pecas.length];
		const passo = Math.hypot(dx, dy) || 1;
		const lado = vez % 2 ? 1 : -1;

		if (naTela.includes(peca)) naTela.splice(naTela.indexOf(peca), 1);
		naTela.push(peca);

		gsap.killTweensOf(peca);
		gsap.set(peca, { x, y, zIndex: vez, scale: 0, rotation: lado * 38, opacity: 1 });
		gsap.to(peca, { scale: 0.88 + (vez % 4) * 0.06, rotation: lado * (3 + (vez % 3) * 2), duration: 0.7, ease: 'expo.out' });
		gsap.to(peca, { x: x + (dx / passo) * 46, y: y + (dy / passo) * 46, duration: 1.8, ease: 'power3.out' });

		if (naTela.length > JUNTAS) guardar(naTela[0]);
		naTela.forEach((outra, i) => {
			if (outra !== peca) gsap.to(outra, { opacity: 0.16 + (0.62 * i) / (naTela.length - 1), duration: 0.45, overwrite: false });
		});
	};

	const andar = (x: number, y: number, espaco: number) => {
		if (!ultimo) ultimo = { x, y };

		const dx = x - ultimo.x;
		const dy = y - ultimo.y;

		if (Math.hypot(dx, dy) < espaco) return;

		soltar(x, y, dx, dy);
		ultimo = { x, y };
	};

	const recolher = () => {
		ultimo = null;
		[...naTela].forEach(guardar);
	};

	/** O caminho que os desenhos fazem quando ninguém está com o mouse em cima. */
	const passear = (repetir: boolean) => {
		const { offsetWidth: w, offsetHeight: h } = secao;
		const largo = w > 820;
		const onde = { t: 0 };

		passeio?.kill();
		ultimo = null;
		passeio = gsap.to(onde, {
			t: 1,
			delay: 0.25,
			duration: largo ? 2.3 : 5.2,
			ease: largo ? 'power1.inOut' : 'none',
			repeat: repetir ? -1 : 0,
			onRepeat: () => { ultimo = null; },
			onUpdate: () => {
				const { t } = onde;

				if (largo) andar(w * (0.04 + 0.88 * t), h * (0.55 - 0.2 * Math.sin(t * Math.PI * 1.6)), w * 0.135);
				else andar(w * (0.5 + 0.27 * Math.sin(t * Math.PI * 4)), h * (0.24 + 0.52 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2))), w * 0.36);
			},
			onComplete: () => { parado = gsap.delayedCall(1.4, recolher); },
		});
	};

	const comecar = () => {
		if (aberta && visivel) passear(!comMouse.matches);
	};

	secao.addEventListener('pointermove', ({ pointerType, clientX, clientY }) => {
		if (pointerType !== 'mouse' || !comMouse.matches) return;

		const { left, top } = secao.getBoundingClientRect();

		if (passeio) {
			passeio.kill();
			passeio = undefined;
			ultimo = null;
		}

		parado?.kill();
		parado = gsap.delayedCall(0.9, recolher);
		andar(clientX - left, clientY - top, Math.min(170, secao.offsetWidth * 0.11));
	}, { passive: true });

	// Longe dos olhos nada se mexe.
	new IntersectionObserver(([{ isIntersecting }]) => {
		if (isIntersecting === visivel) return;

		visivel = isIntersecting;
		if (visivel) comecar();
		else {
			passeio?.kill();
			recolher();
		}
	}, { threshold: 0.25 }).observe(secao);

	comMouse.addEventListener('change', comecar);
	quandoAbrir(() => {
		aberta = true;
		comecar();
	});
}
