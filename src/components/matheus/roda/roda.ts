import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Cada palavra segura um pouco no meio antes de dar lugar à outra. */
const assentar = (posicao: number) => {
	const inteira = Math.floor(posicao);
	const f = posicao - inteira;

	return inteira + 0.35 * f + 0.65 * (f * f * f * (f * (f * 6 - 15) + 10));
};

/** A palavra do meio gira com a rolagem, e a cada troca os desenhos dos cantos saem rodando e entram os dela. */
export function ligarRoda(secao: HTMLElement) {
	const palco = secao.querySelector<HTMLElement>('.mt-roda-palco')!;
	const palavras = gsap.utils.toArray<HTMLElement>('.mt-roda-palavras li', secao);
	const frases = gsap.utils.toArray<HTMLElement>('.mt-roda-frases p', secao);
	const grupos = gsap.utils.toArray<HTMLElement>('.mt-roda-grupo', secao).map((grupo) => [...grupo.children]);
	const quantas = palavras.length;
	const telas = gsap.matchMedia();
	let atual = 0;
	let entrou = false;

	telas.add({ larga: '(min-width: 821px)', parada: '(prefers-reduced-motion: reduce)', sempre: 'all' }, ({ conditions }) => {
		const { larga, parada } = conditions as { larga: boolean; parada: boolean };
		const tempo = (segundos: number) => (parada ? 0 : segundos);

		// Mudou o tamanho da tela: só ficam os desenhos da palavra do meio.
		entrou = parada;
		grupos.forEach((pecas, i) => {
			gsap.killTweensOf(pecas);
			gsap.set(pecas, { scale: parada && i === atual ? 1 : 0, rotation: 0, yPercent: 0 });
		});

		const entrar = (pecas: Element[], sentido: number, demora = 0, dura = 0.66) =>
			pecas.forEach((peca) => {
				if (Number(gsap.getProperty(peca, 'scaleX')) < 0.05) gsap.set(peca, { scale: 0, rotation: 45 * sentido, yPercent: 50 * sentido });
				gsap.to(peca, { scale: 1, rotation: 0, yPercent: 0, duration: tempo(dura), delay: tempo(demora), ease: 'expo.out', overwrite: true });
			});

		const sair = (pecas: Element[], sentido: number) =>
			gsap.to(pecas, { scale: 0, rotation: -45 * sentido, yPercent: -50 * sentido, duration: tempo(0.66), ease: 'expo.out', overwrite: true });

		const trocar = (nova: number, sentido: number) => {
			if (nova === atual) return;

			[palavras, frases].forEach((lista) => lista.forEach((peca, i) => peca.classList.toggle('mt-ativa', i === nova)));

			if (entrou) {
				sair(grupos[atual], sentido);
				entrar(grupos[nova], sentido);
			}

			atual = nova;
		};

		/** No celular a roda dá a volta: depois da última palavra vem a primeira. */
		const girar = (posicao: number, daVolta: boolean) => {
			palavras.forEach((palavra, i) => {
				const d = daVolta ? gsap.utils.wrap(-quantas / 2, quantas / 2, i - posicao) : i - posicao;

				palavra.style.setProperty('--d', d.toFixed(4));
				palavra.classList.toggle('mt-longe', Math.abs(d) > 1.45);
			});
		};

		const chegar = () => {
			if (entrou) return;

			entrou = true;
			entrar(grupos[atual], 1, 0.22, 1);
		};

		if (larga) {
			let antes = 0;

			ScrollTrigger.create({ trigger: secao, start: 'top 20%', once: true, onEnter: chegar });

			const rolar = ({ progress }: ScrollTrigger) => {
				// Meia palavra de sobra em cada ponta: a primeira chega ao meio e a última passa dele, e a tela presa nunca para.
				const posicao = progress * quantas - 0.5;

				girar(assentar(posicao), false);
				trocar(gsap.utils.clamp(0, quantas - 1, Math.round(posicao)), posicao >= antes ? 1 : -1);
				antes = posicao;
			};

			const prende = ScrollTrigger.create({ trigger: secao, start: 'top top', end: 'bottom bottom', onUpdate: rolar, onRefresh: rolar });

			return () => prende.kill();
		}

		const onde = { posicao: atual };
		let volta: gsap.core.Tween | undefined;
		let espera: gsap.core.Tween | undefined;

		const irPara = (posicao: number, sentido: number) => {
			volta?.kill();
			volta = gsap.to(onde, {
				posicao,
				duration: tempo(0.85),
				ease: 'power3.inOut',
				onUpdate: () => {
					girar(onde.posicao, true);
					trocar(gsap.utils.wrap(0, quantas, Math.round(onde.posicao)), sentido);
				},
			});
		};

		const seguir = (demora: number) => {
			espera?.kill();
			if (parada) return;

			espera = gsap.delayedCall(demora, () => {
				irPara(Math.round(onde.posicao) + 1, 1);
				seguir(2.5);
			});
		};

		const vigia = new IntersectionObserver(([{ intersectionRect, boundingClientRect }]) => {
			// No celular deitado a roda é mais alta que a tela, e nunca aparece inteira.
			if (intersectionRect.height >= 0.55 * Math.min(boundingClientRect.height, innerHeight)) {
				chegar();
				seguir(2.2);
			} else espera?.kill();
		}, { threshold: [0.25, 0.35, 0.45, 0.55] });

		// Tocar numa palavra leva até ela e deixa mais tempo.
		const tocar = ({ target }: Event) => {
			const i = palavras.indexOf((target as Element).closest('li') as HTMLElement);

			if (i < 0) return;

			const d = gsap.utils.wrap(-quantas / 2, quantas / 2, i - Math.round(onde.posicao));

			irPara(Math.round(onde.posicao) + d, d < 0 ? -1 : 1);
			seguir(5);
		};

		girar(atual, true);
		vigia.observe(palco);
		palco.addEventListener('click', tocar);

		return () => {
			vigia.disconnect();
			volta?.kill();
			espera?.kill();
			palco.removeEventListener('click', tocar);
		};
	});
}
