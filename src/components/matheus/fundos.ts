import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** O menu e o botão fixo trocam de cor conforme o que passa por baixo de cada um. */
export function ligarFundos() {
	const topo = document.querySelector<HTMLElement>('.mt-topo')!;
	const botao = document.querySelector<HTMLElement>('.mt-agendar')!;

	const seguir = (peca: HTMLElement, atributo: string, altura: () => string) => {
		const debaixo = new Set<HTMLElement>();

		document.querySelectorAll<HTMLElement>(`[${atributo}]`).forEach((secao) => {
			ScrollTrigger.create({
				trigger: secao,
				start: () => `top ${altura()}`,
				// Os 2 px cobrem o risco entre uma seção e a seguinte.
				end: () => `bottom+=2 ${altura()}`,
				onToggle: ({ isActive }) => {
					if (isActive) debaixo.add(secao);
					else debaixo.delete(secao);

					peca.dataset.fundo = [...debaixo].at(-1)?.getAttribute(atributo) ?? '';
				},
			});
		});
	};

	seguir(topo, 'data-mt-topo', () => `${topo.offsetTop + topo.offsetHeight / 2}px`);
	seguir(botao, 'data-mt-botao', () => `bottom-=${botao.offsetHeight / 2 + 20}px`);

	// Abrir uma leitura ou uma pergunta estica a página, e o que está abaixo sai do lugar medido.
	const medir = gsap.delayedCall(0.15, () => ScrollTrigger.refresh(true)).pause();
	let altura = document.body.offsetHeight;

	new ResizeObserver(() => {
		if (document.body.offsetHeight === altura) return;

		altura = document.body.offsetHeight;
		medir.restart(true);
	}).observe(document.body);
}
