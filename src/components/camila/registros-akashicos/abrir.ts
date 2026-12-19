import { gsap } from 'gsap';
import { ligarLivro, type Estado } from './livro';

/** Folhas que passam correndo quando o livro abre. */
const DE_ENTRADA = 7;

/** Em segundos: quando a primeira sai, quanto cada uma leva e o espaço entre elas. O miolo da esquerda só cresce depois que a primeira pousa. */
const PRIMEIRA = 1.5;
const VIRADA = 1.15;
const ENTRE_FOLHAS = 0.2;

/** Segundos entre uma folha e outra, com o livro já aberto. */
const PAUSA = 5.5;

/** Com as folhas paradas só a luz e as estrelas andam: metade dos quadros basta. */
const QUADRO_PARADO = 1 / 30;

async function carregar(src: string) {
	const imagem = new Image();

	imagem.src = src;
	await imagem.decode();

	return imagem;
}

/** O livro chega fechado, abre, acende, e depois vira uma folha de vez em quando. */
export function abrirLivro(cena: HTMLElement) {
	const tela = cena.querySelector<HTMLCanvasElement>('.rk-tela')!;
	const { capa, papel, escrita } = cena.dataset as Record<string, string>;
	let livro: ReturnType<typeof ligarLivro> | undefined;

	gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
		const estado: Estado = { abre: 0, passou: 0, luz: 0, chega: 1, folhas: [], viradas: 0 };
		let tempo = 0;
		let pintado = 0;
		let saiu = false;

		cena.classList.add('rk-ligado');

		const entrada = gsap.timeline({ paused: true });

		entrada
			.to(estado, { chega: 0, duration: 0.8, ease: 'power2.out' }, 0)
			.to(estado, { abre: 1, duration: 1.2, ease: 'power2.inOut' }, 0.6)
			.to(estado, { luz: 1, duration: 2.2, ease: 'sine.inOut' }, 1.6)
			.to(estado, { passou: 1, duration: DE_ENTRADA * ENTRE_FOLHAS, ease: 'sine.out' }, PRIMEIRA + VIRADA);

		for (let i = 0; i < DE_ENTRADA; i++) {
			const folha = { vira: 0 };

			estado.folhas.push(folha);
			entrada.to(folha, { vira: 1, duration: VIRADA, ease: 'sine.inOut' }, PRIMEIRA + i * ENTRE_FOLHAS);
		}

		const daVez = { vira: 0 };
		const virar = gsap.timeline({ paused: true, repeat: -1, repeatDelay: PAUSA, delay: PAUSA / 2 }).fromTo(
			daVez,
			{ vira: 0 },
			{
				vira: 1,
				duration: 2.4,
				ease: 'sine.inOut',
				onComplete() {
					estado.viradas++;
					daVez.vira = 0;
				},
			},
		);

		entrada.eventCallback('onComplete', () => {
			estado.viradas++;
			estado.folhas = [daVez];
			virar.play();
		});

		const pintar = () => livro?.pintar(tempo, estado);
		const rodar = (_: number, passou: number) => {
			tempo += Math.min(passou, 50) / 1000;

			const parado = entrada.progress() === 1 && daVez.vira === 0;

			if (parado && tempo - pintado < QUADRO_PARADO - 0.002) return;
			pintado = tempo;
			pintar();
		};

		const tamanho = new ResizeObserver(() => {
			livro?.medir();
			pintar();
		});

		// Longe da tela, nada roda.
		const olho = new IntersectionObserver(([vista]) => {
			gsap.ticker.remove(rodar);
			if (vista.isIntersecting) gsap.ticker.add(rodar);
			if (entrada.progress() < 1) entrada.paused(!vista.isIntersecting);
			else virar.paused(!vista.isIntersecting);
		});

		const ficarParado = () => cena.classList.add('rk-parado');

		Promise.all([capa, papel, escrita].map(carregar))
			.then(([c, p, e]) => {
				if (saiu) return;

				livro ??= ligarLivro(tela, c, p, e, cena.clientWidth < 480 ? 320 : 620);
				if (!livro) return ficarParado();

				tamanho.observe(tela);
				olho.observe(cena);
			})
			.catch(ficarParado);

		// A placa de vídeo pode largar a tela no meio: fica a imagem.
		tela.addEventListener('webglcontextlost', ficarParado);

		return () => {
			saiu = true;
			gsap.ticker.remove(rodar);
			tamanho.disconnect();
			olho.disconnect();
			tela.removeEventListener('webglcontextlost', ficarParado);
			tela.width = tela.width;
			cena.classList.remove('rk-ligado', 'rk-parado');
		};
	});
}
