import { gsap } from 'gsap';

/** Quanto do que falta a página anda em cada quadro de 1/60 de segundo, e quanto vale cada giro da roda do mouse. */
const ATRASO = 0.1;
const GIRO = 0.8;

let alvo = 0;
let aqui = 0;
let deixada = 0;
let andando = false;

/** Quanto a roda do mouse já levou a página, desde que ela abriu. */
export let rolado = 0;

const levar = (altura: number) => {
	const antes = scrollY;

	scrollTo({ top: altura, behavior: 'instant' });
	deixada = scrollY;
	rolado += deixada - antes;
};

/** O que está em cima mudou de altura: a página vai junto, e o que faltava rolar continua dali. */
export function acompanhar(quanto: number) {
	const antes = scrollY;

	scrollBy({ top: quanto, behavior: 'instant' });

	const andou = scrollY - antes;

	alvo += andou;
	aqui += andou;
	deixada += andou;
}

/** Com o mouse, a página vai atrás da roda e assenta devagar. Com o dedo, o teclado e a barra, rola como sempre. */
export function ligarRolagem() {
	if (!matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;

	const parar = () => {
		andando = false;
		gsap.ticker.remove(andar);
	};

	const andar = (_hora: number, passou: number) => {
		// Se outra coisa tirou a página de onde ela foi deixada, essa outra é que manda.
		if (Math.abs(scrollY - deixada) > 1) {
			parar();
			return;
		}

		aqui += (alvo - aqui) * (1 - Math.exp((-ATRASO * 60 * passou) / 1000));

		if (Math.abs(alvo - aqui) < 0.5) {
			aqui = alvo;
			parar();
		}

		levar(aqui);
	};

	addEventListener('wheel', (evento) => {
		const { deltaX, deltaY } = evento;

		if (evento.defaultPrevented || evento.ctrlKey || Math.abs(deltaX) >= Math.abs(deltaY)) return;

		evento.preventDefault();

		if (!andando) {
			// O giro miúdo do touchpad anda menos de 1 px: o resto fica guardado pro próximo.
			if (Math.abs(scrollY - aqui) >= 1) aqui = scrollY;
			alvo = aqui;
			// Levar pra onde ela já está interrompe a rolagem de um link que ainda esteja indo.
			levar(aqui);
		}

		// O giro vem em pontos, em linhas ou em telas, conforme o navegador.
		alvo = gsap.utils.clamp(0, document.documentElement.scrollHeight - innerHeight, alvo + deltaY * [1, 16, innerHeight][evento.deltaMode] * GIRO);

		if (andando) return;

		// Só com o alvo já marcado: se o relógio do GSAP dormia, ele acorda chamando `andar` na mesma hora.
		andando = true;
		gsap.ticker.add(andar, false, true);
	}, { passive: false });

	for (const gesto of ['pointerdown', 'keydown']) addEventListener(gesto, parar);
}
