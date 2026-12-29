import { acompanhar, rolado } from '../rolagem';

/** Mais que a transição de abrir e fechar, em milésimos de segundo. */
const ASSENTAR = 600;

/** Abrir uma fecha a outra. Quando a que fecha está em cima, a página acompanha, e a que a pessoa tocou fica parada no lugar. */
export function ligarSanfona(secao: HTMLElement) {
	const { style } = document.documentElement;
	const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
	let vez = 0;

	const largar = () => {
		vez++;
		style.overflowAnchor = '';
	};

	secao.addEventListener('click', ({ target }) => {
		const titulo = (target as Element).closest('summary');

		if (!titulo) return;

		/** Onde o título está na tela, sem contar o que a roda do mouse andou depois do clique. */
		const lugar = () => titulo.getBoundingClientRect().top + rolado;
		const esta = ++vez;
		const certo = lugar();
		const fim = performance.now() + (semMovimento.matches ? 0 : ASSENTAR);

		const segurar = () => {
			if (esta !== vez) return;

			acompanhar(lugar() - certo);
			if (performance.now() < fim) requestAnimationFrame(segurar);
			else largar();
		};

		// O navegador também tenta segurar a página, e os dois juntos atrapalham a roda do mouse.
		style.overflowAnchor = 'none';
		requestAnimationFrame(segurar);
	});

	// O dedo e o teclado rolam pelo navegador, e aí é ele que manda.
	for (const gesto of ['touchmove', 'keydown']) addEventListener(gesto, largar, { passive: true });
}
