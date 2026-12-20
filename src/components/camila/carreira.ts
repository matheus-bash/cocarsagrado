import { gsap } from 'gsap';

/** A fila de peças: a que se clica sai do lugar dela, vem pra frente da tela e, ao fechar, volta. */
export function ligarCarreira(secao: HTMLElement) {
	secao.querySelectorAll<HTMLButtonElement>('.cr-abrir').forEach(ligarPeca);
	ligarSetas(secao);
}

function ligarPeca(botao: HTMLButtonElement) {
	const janela = document.getElementById(botao.getAttribute('aria-controls')!) as HTMLDialogElement;
	const mini = botao.querySelector<HTMLImageElement>('.cr-mini')!;
	const peca = janela.querySelector<HTMLImageElement>('.cr-peca')!;
	const capa = peca.parentElement!;
	const empilhada = window.matchMedia('(max-width: 820px)');
	const resto = janela.querySelectorAll('.cr-texto, .cr-fechar');
	const fundo = janela.querySelector('.cr-fundo');
	const parado = window.matchMedia('(prefers-reduced-motion: reduce)');
	const secaoDeitada = botao.closest('.cr-secao--deitada') !== null;
	let saindo = false;

	/** Onde a peça grande tem que estar pra cobrir a pequena. */
	function naFila() {
		gsap.set(peca, { clearProps: 'transform' });

		const de = mini.getBoundingClientRect();
		const para = peca.getBoundingClientRect();

		return { x: de.left - para.left, y: de.top - para.top, scale: de.width / para.width, transformOrigin: '0 0' };
	}

	function limpar() {
		gsap.killTweensOf([peca, capa, fundo, ...resto]);
		gsap.set([peca, capa, fundo, ...resto], { clearProps: 'transform,opacity,filter' });
		mini.style.opacity = '';
		saindo = false;
	}

	botao.addEventListener('click', () => {
		// Enquanto a imagem grande não chega, quem aparece no lugar dela é a pequena.
		capa.style.setProperty('--mini', `url("${mini.currentSrc}")`);
		janela.showModal();
		janela.scrollTop = 0;
		if (parado.matches) return;

		const lugar = naFila();

		mini.style.opacity = '0';
		gsap.fromTo(fundo, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'sine.out' });
		gsap.fromTo(peca, lugar, { x: 0, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' });
		gsap.fromTo(resto, { opacity: 0 }, { opacity: 1, duration: 0.4, delay: 0.35, ease: 'sine.out' });
	});

	/** No celular, rolando a resenha, a capa sobe mais devagar que o texto, embaça e some. */
	function embacar() {
		if (saindo || parado.matches) return;

		const rolado = empilhada.matches && !secaoDeitada ? Math.max(0, janela.scrollTop) : 0;
		const some = Math.min(1, rolado / (capa.offsetHeight * 0.55));

		gsap.set(capa, some > 0.01 ? { y: rolado * 0.5, opacity: 1 - some, filter: `blur(${some * 14}px)` } : { clearProps: 'transform,opacity,filter' });
	}

	janela.addEventListener('scroll', embacar, { passive: true });

	function fechar() {
		if (saindo) return;
		if (parado.matches) return janela.close();
		saindo = true;

		gsap.killTweensOf([peca, fundo, ...resto]);

		const agora = { x: gsap.getProperty(peca, 'x'), y: gsap.getProperty(peca, 'y'), scale: gsap.getProperty(peca, 'scale') };
		const lugar = naFila();

		gsap.to(resto, { opacity: 0, duration: 0.15 });
		gsap.to(capa, { opacity: 1, filter: 'blur(0px)', duration: 0.2 });
		gsap.to(fundo, { opacity: 0, duration: 0.45, ease: 'sine.in' });
		gsap.fromTo(peca, { ...agora, transformOrigin: '0 0' }, { ...lugar, duration: 0.45, ease: 'power2.inOut', onComplete: () => janela.close() });
	}

	janela.addEventListener('cancel', (evento) => {
		evento.preventDefault();
		fechar();
	});

	janela.addEventListener('close', limpar);

	janela.addEventListener('click', (evento) => {
		if (!(evento.target as Element).closest('.cr-peca, .cr-texto')) fechar();
	});
}

/** As setas só existem quando a fila passa da tela. */
function ligarSetas(secao: HTMLElement) {
	const fila = secao.querySelector<HTMLElement>('.cr-fila')!;
	const setas = secao.querySelector<HTMLElement>('.cr-setas')!;
	const [voltar, avancar] = setas.querySelectorAll('button');

	function conferir() {
		const sobra = fila.scrollWidth - fila.clientWidth;

		setas.hidden = sobra < 2;
		voltar.disabled = fila.scrollLeft < 2;
		avancar.disabled = fila.scrollLeft > sobra - 2;
	}

	setas.addEventListener('click', (evento) => {
		const lado = Number((evento.target as Element).closest('button')?.dataset.lado ?? 0);

		fila.scrollBy({ left: lado * fila.clientWidth * 0.7, behavior: 'smooth' });
	});

	fila.addEventListener('scroll', conferir, { passive: true });
	new ResizeObserver(conferir).observe(fila);
}
