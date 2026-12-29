import { abrir, descobrir } from '../abrir';
import { ALTURA_DA_MESA, montarCena } from './cena';
import { jogar } from './queda';

/** Os búzios parados antes de a linha se riscar, em milésimos de segundo. */
const OLHAR = 350;

/** Os búzios caem no preto e param em Oxê. Uma linha se risca de cima a baixo e o preto se abre por ela, com eles em cima, e a página aparece. */
export async function ligarEntrada(raiz: HTMLElement) {
	if (!document.documentElement.classList.contains('mt-entrando')) {
		raiz.remove();
		return;
	}

	const tela = raiz.querySelector<HTMLCanvasElement>('.mt-entrada-cena')!;
	const escutas = new AbortController();
	const { signal } = escutas;
	let cena: ReturnType<typeof montarCena> = null;
	let pressa = 1;

	const mostrarPagina = () => {
		descobrir();
		escutas.abort();
		cena?.largar();
		raiz.remove();
	};

	const correr = () => raiz.getAnimations({ subtree: true }).forEach((animacao) => animacao.updatePlaybackRate(1.8));

	// Quem tem pressa toca, rola ou aperta uma tecla, e tudo anda mais depressa. A página por baixo não anda.
	const apressar = (gesto: Event) => {
		pressa = 5;
		correr();
		if (gesto instanceof KeyboardEvent ? /^( |Arrow|Page|Home|End)/.test(gesto.key) : gesto.type === 'wheel') gesto.preventDefault();
	};

	for (const gesto of ['pointerdown', 'wheel', 'keydown']) document.addEventListener(gesto, apressar, { passive: false, signal });

	// O script demorou, e o preto já saiu sozinho.
	if (getComputedStyle(raiz).visibility === 'hidden') {
		abrir();
		mostrarPagina();
		return;
	}

	raiz.style.animation = 'none';

	try {
		sessionStorage.setItem('mt-entrada', '1');

		const desenho = raiz.querySelector('img')!;

		desenho.loading = 'eager';
		await Promise.race([desenho.decode(), new Promise((_, desistir) => setTimeout(desistir, 2500))]);
		cena = montarCena(tela, await createImageBitmap(desenho));
	} catch {}

	// Sem o desenho ou sem WebGL, a página abre direto.
	if (!cena) {
		abrir();
		mostrarPagina();
		return;
	}

	const { medir, pintar } = cena;
	let jogada = jogar(1);
	let proporcao = 1;
	let aVista = 1;

	const arrumar = () => {
		const pontos = Math.min(devicePixelRatio, 2);

		// No celular a barra do navegador tapa o pé da tela, e os búzios param no pedaço que se vê.
		aVista = Math.min(1, innerHeight / raiz.clientHeight);
		tela.width = Math.round(raiz.clientWidth * pontos);
		tela.height = Math.round(raiz.clientHeight * pontos);
		proporcao = tela.width / (tela.height * aVista);
		jogada = jogar(proporcao);
		medir(aVista);
	};

	/** Cada metade leva os seus búzios inteiros, até os que passam por cima da linha. */
	const separar = () => {
		const poses = jogada.em(agora);
		const esquerda = new Path2D(raiz.querySelector('.mt-entrada-preto path')!.getAttribute('d')!);

		raiz.querySelectorAll<HTMLCanvasElement>('.mt-entrada-buzios').forEach((copia, i) => {
			const pincel = copia.getContext('2d')!;

			copia.width = tela.width;
			copia.height = tela.height;
			pintar(poses.filter(({ 12: x, 13: y }) => pincel.isPointInPath(esquerda, 50 + (100 * x) / (ALTURA_DA_MESA * proporcao), (50 - (100 * y) / ALTURA_DA_MESA) * aVista) === !i));
			pincel.drawImage(tela, 0, 0);
		});
		tela.remove();
	};

	const partir = () => {
		const largura = innerWidth;
		const fresta = Math.max(1.5, raiz.clientWidth * 0.0018);

		// Virou o celular com o preto já se abrindo: os búzios esticariam, então a página aparece logo.
		addEventListener('resize', () => {
			if (innerWidth === largura) return;

			abrir();
			mostrarPagina();
		}, { signal });

		/** O começo já deixa a fresta aberta, escondida pelo pedaço da linha que falta riscar. */
		const afastar = (metades: string, demora: number, comeco: number) =>
			[...raiz.querySelectorAll(metades)].map((metade, i) => {
				const lado = i ? 1 : -1;

				return metade.animate(
					{ transform: [`translateX(${comeco * lado}px)`, `translateX(${82 * lado}%)`] },
					{ delay: OLHAR + demora, duration: 1100, easing: 'cubic-bezier(0.76, 0, 0.2, 1)', fill: 'both' },
				).finished;
			});

		raiz
			.querySelector('.mt-entrada-linha path')!
			.animate({ strokeDashoffset: [0, -1] }, { delay: OLHAR, duration: 620, easing: 'cubic-bezier(0.6, 0, 0.4, 1)', fill: 'both' })
			.finished.then(abrir, abrir);

		Promise.all([
			...afastar('.mt-entrada-preto', 480, fresta),
			...afastar('.mt-entrada-buzios', 480, 0),
			...afastar('.mt-entrada-azul', 610, fresta),
		]).then(mostrarPagina, mostrarPagina);

		if (pressa > 1) correr();
	};

	arrumar();
	addEventListener('resize', arrumar, { signal });
	// O primeiro quadro é o mais demorado, e por isso sai antes de o relógio andar.
	pintar(jogada.em(0));

	let agora = 0;
	let antes = 0;

	const quadro = (hora: number) => {
		if (antes) agora += Math.min(0.1, (hora - antes) / 1000) * pressa;
		antes = hora;
		pintar(jogada.em(agora));

		if (agora < jogada.dura) {
			requestAnimationFrame(quadro);
			return;
		}

		removeEventListener('resize', arrumar);
		separar();
		partir();
	};

	requestAnimationFrame(quadro);
}
