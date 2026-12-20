import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mesaPronta } from './bola-de-cristal/bola';

gsap.registerPlugin(ScrollTrigger);

type Queda = {
	carta: string;
	espera: number;
	dura: number;
	/** De onde ela vem, em larguras da carta, e o quanto balança no caminho. */
	x: number;
	y: number;
	balanco: number;
	giro: number;
	fase: number;
};

const QUEDAS: Queda[] = [
	{ carta: '.cm-carta--alianca', espera: 0.15, dura: 2.3, x: 0.1, y: -0.5, balanco: 1, giro: -64, fase: 0.4 },
	{ carta: '.cm-carta--peixes', espera: 0.85, dura: 2.5, x: -0.2, y: -0.55, balanco: -1, giro: 78, fase: 1.1 },
];

/** Perto o bastante dos olhos (a perspectiva é de 1400px) pra carta entrar maior que a tela. */
const ALTO = 1180;

/** Uma folha caindo: escorrega prum lado, freia inclinada e volta, cada vez menos, até deitar. */
function pose(q: Queda, t: number, largura: number) {
	const resta = 1 - t;
	const desce = 1 - resta ** 2.1;
	const solta = resta ** 1.35;
	const volta = t * Math.PI * 3.4 + q.fase;

	return {
		x: largura * (q.x * (1 - desce) + q.balanco * 0.17 * Math.sin(volta) * solta),
		y: largura * (q.y * (1 - desce) + 0.07 * Math.cos(volta * 0.8) * solta),
		z: ALTO * (1 - desce),
		rotationX: 34 * Math.sin(volta * 0.8 + 0.7) * solta,
		rotationY: q.balanco * 46 * Math.cos(volta) * solta,
		rotation: q.giro * resta ** 1.7,
	};
}

export function ligarCartas(secao: HTMLElement) {
	const mesa = secao.querySelector<HTMLElement>('.cm-cartas')!;

	gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
		const corpos = QUEDAS.map((q) => mesa.querySelector<HTMLElement>(`${q.carta} .cm-carta-corpo`)!);
		const primeira = corpos[0];
		let desligada = false;
		let flutua: gsap.core.Tween[] = [];
		let aVista = true;

		const queda = gsap.timeline({ paused: true });

		QUEDAS.forEach((q, i) => {
			const corpo = corpos[i];
			const aplicar = gsap.quickSetter(corpo, 'css');
			const passo = { t: 0 };
			const pintar = () => {
				const p = pose(q, passo.t, corpo.offsetWidth);

				aplicar({ ...p, opacity: Math.min(1, passo.t * 9) });
				corpo.style.setProperty('--reflexo', String(passo.t === 1 ? 1.6 : p.rotationY / 30));
				if (i === 1) primeira.style.setProperty('--encosta', String(Math.max(0, (passo.t - 0.45) / 0.55) ** 1.5));
			};

			pintar();
			queda.to(passo, { t: 1, duration: q.dura, ease: 'none', onUpdate: pintar }, q.espera);
		});

		// Deitadas no céu, elas não param de todo.
		queda.call(() => {
			flutua = corpos.map((corpo, i) =>
				gsap.to(corpo, { y: i ? 9 : -9, rotationX: i ? 2.5 : -2, rotationY: i ? -3 : 2.5, duration: 4.6 + i * 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: !aVista }),
			);
		});

		// Fora da tela elas param: flutuando sem ninguém ver, pesam na rolagem da página toda.
		const olho = new IntersectionObserver(([entrada]) => {
			aVista = entrada.isIntersecting;
			flutua.forEach((f) => f.paused(!aVista));
		});

		olho.observe(secao);

		// Rolando a página, quem olha passa por entre as cartas.
		const rolagem = gsap.timeline({ scrollTrigger: { trigger: secao, start: 'top top', end: 'bottom 25%', scrub: 0.5 } });

		QUEDAS.forEach((q, i) => {
			rolagem.to(mesa.querySelector(q.carta), { z: 420 + i * 180, x: i ? '+=22%' : '-=22%', rotation: i ? '+=10' : '-=12', ease: 'power1.in' }, 0);
		});

		// Sem a imagem pronta a carta cairia em branco, e enquanto a mesa da bola se desenha cairia aos trancos.
		Promise.all([mesaPronta, ...[...mesa.querySelectorAll('img')].map((imagem) => imagem.decode().catch(() => undefined))]).then(() => {
			if (desligada) return;

			mesa.classList.add('cm-cartas--soltas');
			queda.play();
		});

		return () => {
			desligada = true;
			olho.disconnect();
			flutua.forEach((f) => f.kill());
			corpos.forEach((corpo) => corpo.removeAttribute('style'));
		};
	});
}
