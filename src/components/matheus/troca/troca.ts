import { gsap } from 'gsap';
import { abrir, descobrir } from '../abrir';
import { paginaDe } from '../paginas';

const PONTA = 7;

/** O traço passa pela tela de ponta a ponta; na grossura que devolve, cobre ela inteira. */
function medirTraco(traco: SVGPathElement) {
	const { innerWidth: w, innerHeight: h } = window;

	traco.setAttribute('d', `M${-0.12 * w} ${0.86 * h}C${0.16 * w} ${0.02 * h} ${0.34 * w} ${1.16 * h} ${0.54 * w} ${0.56 * h}S${0.86 * w} ${-0.1 * h} ${1.12 * w} ${0.2 * h}`);

	const comprimento = traco.getTotalLength();
	const pontos = Array.from({ length: 101 }, (_, i) => traco.getPointAtLength((comprimento * i) / 100));
	let longe = 0;

	// O último pedaço a ser coberto fica sempre na beirada da tela.
	for (let i = 0; i <= 40; i++) {
		const [x, y] = [(w * i) / 40, (h * i) / 40];

		for (const [bx, by] of [[x, 0], [x, h], [0, y], [w, y]]) {
			longe = Math.max(longe, Math.min(...pontos.map((p) => Math.hypot(p.x - bx, p.y - by))));
		}
	}

	return { comprimento, cobre: longe * 2.1 };
}

export function ligarTroca(raiz: HTMLElement) {
	const traco = raiz.querySelector('path')!;
	const nome = raiz.querySelector('span')!;
	const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
	let indo = false;
	let chegada: gsap.core.Timeline | undefined;
	let saida: gsap.core.Timeline | undefined;

	const chegar = () => {
		sessionStorage.removeItem('mt-troca');

		// O script demorou, e o azul já saiu sozinho.
		if (getComputedStyle(raiz).visibility === 'hidden') {
			abrir();
			descobrir();
			return;
		}

		const { comprimento, cobre } = medirTraco(traco);

		// Mais grosso que a tela, ele já vem depressa quando o primeiro canto se abre.
		gsap.set(traco, { strokeDasharray: comprimento, strokeDashoffset: 0, strokeWidth: cobre * 1.25 });
		gsap.set(raiz, { background: 'none', animation: 'none' });
		chegada = gsap
			.timeline({ delay: 0.12, onComplete: descobrir })
			.to(nome, { yPercent: -125, duration: 0.5, ease: 'power3.in' })
			.add(abrir, 0.36)
			.to(traco, { strokeWidth: PONTA, duration: 1, ease: 'power3.inOut' }, 0.14)
			.to(traco, { strokeDashoffset: -comprimento, duration: 0.8, ease: 'power2.inOut' }, 0.48)
			.set(raiz, { clearProps: 'all' })
			.set([traco, nome], { clearProps: 'all' });
	};

	if (document.documentElement.classList.contains('mt-chegando')) chegar();

	const ir = (endereco: string, titulo: string) => {
		const { comprimento, cobre } = medirTraco(traco);

		indo = true;
		nome.textContent = titulo;
		raiz.classList.add('mt-troca--indo');
		gsap.set(traco, { strokeDasharray: comprimento, strokeDashoffset: comprimento, strokeWidth: PONTA });
		saida = gsap
			.timeline({
				onComplete: () => {
					try {
						sessionStorage.setItem('mt-troca', String(Date.now()));
					} catch {}

					location.href = endereco;
				},
			})
			.to(traco, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' })
			.to(traco, { strokeWidth: cobre, duration: 0.75, ease: 'power3.in' }, 0.4)
			.fromTo(nome, { yPercent: 125 }, { yPercent: 0, duration: 0.55, ease: 'power3.out' }, 0.85);
	};

	const daqui = (alvo: EventTarget | null) => {
		const link = (alvo as Element | null)?.closest?.('a');

		if (!link || link.target || link.origin !== location.origin) return null;

		const pagina = paginaDe(link.pathname);

		return pagina && pagina !== paginaDe(location.pathname) ? { endereco: link.href, pagina } : null;
	};

	// A página seguinte já vem baixando enquanto o traço passa.
	const adiantar = ({ target }: Event) => {
		const destino = daqui(target);

		if (!destino || document.querySelector(`link[rel=prefetch][href="${destino.pagina.href}"]`)) return;

		document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: destino.pagina.href }));
	};

	document.addEventListener('pointerover', adiantar, { passive: true });
	document.addEventListener('focusin', adiantar);

	document.addEventListener('click', (evento) => {
		if (evento.defaultPrevented || evento.button || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey || semMovimento.matches) return;

		const destino = daqui(evento.target);

		if (!destino) return;

		evento.preventDefault();
		if (!indo) ir(destino.endereco, destino.pagina.nome);
	});

	// Voltando pelo navegador, a página reaparece como ficou: coberta, ou com o traço no meio do caminho. Aqui ela se descobre de vez.
	window.addEventListener('pageshow', ({ persisted }) => {
		if (!persisted) return;

		indo = false;
		saida?.kill();
		chegada?.progress(1);
		raiz.classList.remove('mt-troca--indo');
		gsap.set([traco, nome], { clearProps: 'all' });
	});
}
