import { gsap } from 'gsap';

/** Quanto a tela da poeira passa da imagem de cada lado, em larguras e alturas dela. */
const FOLGA_X = 0.07;
const FOLGA_Y = 0.4;

const SEGUNDOS = 3.6;
const QUADRO_DA_POEIRA = 1000 / 30;

// Posições em frações da imagem, com o y crescendo pra baixo. A fita se forma da ponta esquerda pra direita.
const COMUM = `
precision highp float;
uniform float uForma, uTempo, uProporcao;
const vec2 FOLGA = vec2(${FOLGA_X}, ${FOLGA_Y});
const vec2 PONTA_A = vec2(.06, .78), PONTA_B = vec2(.95, .17);
const vec3 OURO = vec3(.96, .79, .46);
float chegada(vec2 uv, float sorte){
    vec2 eixo = PONTA_B - PONTA_A;
    return .3 + .52 * clamp(dot(uv - PONTA_A, eixo) / dot(eixo, eixo), 0., 1.) + .13 * sorte;
}`;

const FITA_VERTICE = `${COMUM}
attribute vec2 aCanto;
varying vec2 vUv;
void main(){
    vUv = aCanto;
    vec2 p = (aCanto + FOLGA) / (1. + 2. * FOLGA);
    gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.);
}`;

const FITA_FRAGMENTO = `${COMUM}
uniform sampler2D uImagem;
uniform vec2 uGraos;
varying vec2 vUv;
float sorte(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
    vec4 cor = texture2D(uImagem, vUv);
    float desde = uForma - chegada(vUv, sorte(floor(vUv * uGraos)));
    float a = smoothstep(0., .035, desde);
    float quente = 1. - smoothstep(0., .13, desde);
    cor.rgb = mix(cor.rgb, OURO * 1.1 * cor.a, quente * .65);
    gl_FragColor = cor * a;
}`;

const GRAO_VERTICE = `${COMUM}
attribute vec2 aAlvo;
attribute vec3 aCor;
attribute vec4 aSorte;
uniform float uPonto;
varying vec4 vCor;
void main(){
    vec2 uv;
    float a, tamanho;
    vec3 cor = mix(mix(aCor, vec3(.74, .58, 1.), .45 * step(aSorte.w, .4)), OURO, step(.7, aSorte.w) * .85);

    if (aAlvo.x < 0.) {
        // Poeira solta: anda pela fita girando em volta dela, e nunca para.
        float u = fract(aSorte.x + uTempo * (.006 + .012 * aSorte.y));
        float giro = aSorte.z * 6.283 + u * 15. + uTempo * (.35 + .4 * aSorte.w);
        float raio = mix(.27, .17, u) * (1. + 1.1 * aSorte.y * aSorte.y);
        uv = mix(PONTA_A, PONTA_B, u * 1.16 - .08) + vec2(.3 / uProporcao, 1.) * sin(giro) * raio;
        float frente = .5 + .5 * cos(giro);
        a = (.3 + .7 * frente) * (.62 + .38 * sin(uTempo * (1. + 2. * aSorte.w) + aSorte.z * 40.));
        a *= smoothstep(0., .07, u) * smoothstep(1., .93, u) * smoothstep(0., .25, uForma);
        tamanho = (1.5 + 2.6 * aSorte.y * aSorte.w) * (.7 + .6 * frente);
    } else {
        // Grão da fita: vem em espiral de longe e pousa no lugar dele.
        float voo = .24 + .1 * aSorte.x;
        float k = clamp((uForma - chegada(aAlvo, aSorte.z) + voo) / voo, 0., 1.);
        float falta = pow(1. - k, 1.7);
        float giro = aSorte.y * 6.283 + falta * 4.2;
        float raio = (.18 + .75 * aSorte.x) * falta;
        uv = aAlvo + vec2(cos(giro) * 1.5 / uProporcao, sin(giro) * .75) * raio;
        uv.x -= .12 * falta;
        float depois = uForma - chegada(aAlvo, aSorte.z);
        a = smoothstep(0., .35, k) * (1. - smoothstep(.02, .12, depois));
        tamanho = 1.1 + 1.3 * aSorte.w * aSorte.w + .8 * falta;
    }

    vec2 p = (uv + FOLGA) / (1. + 2. * FOLGA);
    vec2 beira = smoothstep(vec2(0.), vec2(.1), p) * smoothstep(vec2(1.), vec2(.9), p);
    vCor = vec4(cor, max(a, 0.) * beira.x * beira.y);
    gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.);
    gl_PointSize = tamanho * uPonto * 2.;
}`;

const GRAO_FRAGMENTO = `
precision highp float;
varying vec4 vCor;
void main(){
    float r = length(gl_PointCoord - .5) * 2.;
    float a = vCor.a * (smoothstep(.55, .3, r) + .28 * smoothstep(1., .2, r));
    // Pouca cobertura e muita luz: o grão acende o que está atrás dele.
    gl_FragColor = vec4(vCor.rgb * a, a * .45);
}`;

/** Grãos tirados da própria imagem (posição e cor), mais a poeira solta, que leva posição negativa. */
function semear(imagem: HTMLImageElement, daFita: number, soltos: number) {
	const L = 420;
	const A = Math.round((L * imagem.naturalHeight) / imagem.naturalWidth);
	const rascunho = document.createElement('canvas');

	rascunho.width = L;
	rascunho.height = A;

	const ctx = rascunho.getContext('2d', { willReadFrequently: true })!;

	ctx.drawImage(imagem, 0, 0, L, A);

	const { data } = ctx.getImageData(0, 0, L, A);
	const cheios: number[] = [];

	for (let i = 0; i < L * A; i++) if (data[i * 4 + 3] > 190) cheios.push(i);

	const graos: number[] = [];
	const sorte = Math.random;

	for (let n = 0; cheios.length && n < daFita; n++) {
		const i = cheios[Math.floor(sorte() * cheios.length)];

		graos.push(((i % L) + sorte()) / L, (Math.floor(i / L) + sorte()) / A, data[i * 4] / 255, data[i * 4 + 1] / 255, data[i * 4 + 2] / 255, sorte(), sorte(), sorte(), sorte());
	}

	for (let n = 0; n < soltos; n++) graos.push(-1, -1, 0.82, 0.7, 1, sorte(), sorte(), sorte(), sorte());

	return new Float32Array(graos);
}

function ligarPoeira(tela: HTMLCanvasElement, imagem: HTMLImageElement) {
	const gl = tela.getContext('webgl', { premultipliedAlpha: true, antialias: false });

	if (!gl) return null;

	function montar(vertice: string, fragmento: string) {
		const programa = gl!.createProgram()!;

		for (const [tipo, codigo] of [[gl!.VERTEX_SHADER, vertice], [gl!.FRAGMENT_SHADER, fragmento]] as const) {
			const parte = gl!.createShader(tipo)!;

			gl!.shaderSource(parte, codigo);
			gl!.compileShader(parte);
			gl!.attachShader(programa, parte);
		}

		gl!.linkProgram(programa);

		return gl!.getProgramParameter(programa, gl!.LINK_STATUS) ? programa : null;
	}

	const fita = montar(FITA_VERTICE, FITA_FRAGMENTO);
	const grao = montar(GRAO_VERTICE, GRAO_FRAGMENTO);

	if (!fita || !grao) return null;

	const noCelular = imagem.clientWidth < 480;
	const daFita = noCelular ? 4500 : 9000;
	const soltos = noCelular ? 300 : 620;
	const graos = semear(imagem, daFita, soltos);
	const total = graos.length / 9;
	const cantos = gl.createBuffer();
	const sementes = gl.createBuffer();

	gl.bindBuffer(gl.ARRAY_BUFFER, cantos);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
	gl.bindBuffer(gl.ARRAY_BUFFER, sementes);
	gl.bufferData(gl.ARRAY_BUFFER, graos, gl.STATIC_DRAW);

	gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
	gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagem);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

	const proporcao = imagem.naturalWidth / imagem.naturalHeight;
	let densidade = 1;

	function usar(programa: WebGLProgram, buffer: WebGLBuffer | null, campos: [string, number][], forma: number, segundos: number) {
		const passo = campos.reduce((soma, [, n]) => soma + n, 0) * 4;
		let inicio = 0;

		gl!.useProgram(programa);
		gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);

		// Cada programa numera os campos do seu jeito: o que o anterior ligou se desliga.
		for (let i = 0; i < 3; i++) gl!.disableVertexAttribArray(i);

		for (const [nome, n] of campos) {
			const lugar = gl!.getAttribLocation(programa, nome);

			gl!.enableVertexAttribArray(lugar);
			gl!.vertexAttribPointer(lugar, n, gl!.FLOAT, false, passo, inicio);
			inicio += n * 4;
		}

		gl!.uniform1f(gl!.getUniformLocation(programa, 'uForma'), forma);
		gl!.uniform1f(gl!.getUniformLocation(programa, 'uTempo'), segundos);
		gl!.uniform1f(gl!.getUniformLocation(programa, 'uProporcao'), proporcao);
	}

	return {
		medir() {
			densidade = Math.min(window.devicePixelRatio || 1, 2);
			tela.width = Math.round(tela.clientWidth * densidade);
			tela.height = Math.round(tela.clientHeight * densidade);
			gl.viewport(0, 0, tela.width, tela.height);
		},
		/** Com a fita pronta quem aparece é a imagem da página, e daqui sai só a poeira solta. */
		pintar(segundos: number, forma: number, pronta: boolean) {
			gl.clear(gl.COLOR_BUFFER_BIT);

			if (!pronta) {
				usar(fita, cantos, [['aCanto', 2]], forma, segundos);
				gl.uniform2f(gl.getUniformLocation(fita, 'uGraos'), imagem.clientWidth / 1.5, imagem.clientHeight / 1.5);
				gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			}

			usar(grao, sementes, [['aAlvo', 2], ['aCor', 3], ['aSorte', 4]], forma, segundos);
			gl.uniform1f(gl.getUniformLocation(grao, 'uPonto'), densidade);

			const primeiro = pronta ? total - soltos : 0;

			gl.drawArrays(gl.POINTS, primeiro, total - primeiro);
		},
	};
}

/** A fita se materializa da poeira, e depois a poeira continua em volta dela. */
export function ligarDna(dna: HTMLElement) {
	const imagem = dna.querySelector<HTMLImageElement>('.dn-fita')!;
	const tela = dna.querySelector<HTMLCanvasElement>('.dn-poeira')!;
	let poeira: ReturnType<typeof ligarPoeira> | undefined;

	gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
		const estado = { forma: 0 };
		let pronta = false;
		let quadro = 0;
		let ultimo = 0;
		let saiu = false;

		dna.classList.add('dn-ligado');

		const terminar = () => {
			pronta = true;
			dna.classList.add('dn-pronto');
		};

		const formar = gsap.to(estado, { forma: 1.1, duration: SEGUNDOS, ease: 'none', paused: true, onComplete: terminar });
		const tamanho = new ResizeObserver(() => {
			poeira?.medir();
			poeira?.pintar(performance.now() / 1000, estado.forma, pronta);
		});

		function rodar(agora: number) {
			quadro = requestAnimationFrame(rodar);
			if (pronta && agora - ultimo < QUADRO_DA_POEIRA - 2) return;
			ultimo = agora;
			poeira?.pintar(agora / 1000, estado.forma, pronta);
		}

		// Longe da tela, nada roda.
		const olho = new IntersectionObserver(([entrada]) => {
			cancelAnimationFrame(quadro);
			if (entrada.isIntersecting) quadro = requestAnimationFrame(rodar);
		});

		imagem
			.decode()
			.then(() => {
				if (saiu) return;

				poeira ??= ligarPoeira(tela, imagem);
				if (!poeira) return terminar();

				tamanho.observe(tela);
				olho.observe(tela);
				formar.play();
			})
			.catch(terminar);

		return () => {
			saiu = true;
			cancelAnimationFrame(quadro);
			tamanho.disconnect();
			olho.disconnect();
			tela.width = tela.width;
			dna.classList.remove('dn-ligado', 'dn-pronto');
		};
	});
}
