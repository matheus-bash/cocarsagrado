import { montarLivro, CAMPOS, type Folha } from './folhas';

/** Quanto a tela passa do quadro do livro, em larguras e alturas dele. Repetido no CSS de .rk-tela. */
const FOLGA = { lado: 0.04, alto: 1.5, baixo: 0.14 };

export type Estado = {
	/** 0 a 1: a capa gira e o livro vem pro meio. */
	abre: number;
	/** 0 a 1: quanto do miolo já passou pro lado esquerdo, até a metade. */
	passou: number;
	/** 0 a 1: a luz que sai das páginas. */
	luz: number;
	/** Deslocamento pra baixo e transparência da chegada. */
	chega: number;
	folhas: Folha[];
	/** Quantas folhas já viraram: decide qual das duas escritas está em cada página. */
	viradas: number;
};

// Câmera de cima e de frente. O quadro tem meia largura 1, e a altura sai da proporção dele.
const CAMERA = `
uniform float uProporcao, uBoia, uAbre, uChega;
uniform vec3 uFolga;
vec4 projetar(vec3 p){
	float fechado = 1. - uAbre;
	p.x -= .5 * fechado;
	float g = -.30 * fechado + .022 * sin(uBoia * .6);
	p.xz = mat2(cos(g), -sin(g), sin(g), cos(g)) * p.xz;
	float r = .018 * sin(uBoia * .45 + 1.);
	p.xy = mat2(cos(r), sin(r), -sin(r), cos(r)) * p.xy;
	p.y += .022 * sin(uBoia * .9) - .16 * uChega;
	const float E = .93;
	float sobe = p.y * cos(E) - p.z * sin(E), perto = p.y * sin(E) + p.z * cos(E);
	float w = 1. - perto / 5.6;
	vec2 q = vec2(p.x, sobe + .02) / w * .82;
	q.y = (q.y * uProporcao - (uFolga.y - uFolga.z)) / (1. + uFolga.y + uFolga.z);
	q.x /= 1. + 2. * uFolga.x;
	return vec4(q * w, -2.8 + 3. * w, w);
}`;

const LIVRO_VERTICE = `#version 300 es
precision highp float;
${CAMERA}
in vec3 aPonto, aNormal;
in vec2 aUv;
in vec3 aTipo;
out vec3 vPonto, vNormal;
out vec2 vUv;
flat out vec3 vTipo;
void main(){
	vPonto = aPonto; vNormal = aNormal; vUv = aUv; vTipo = aTipo;
	gl_Position = projetar(aPonto);
}`;

// Tipos: 0 página da direita, 1 página da esquerda, 2 folha virando, 3 corte das folhas, 4 capa, 5 forro e lombada.
const LIVRO_FRAGMENTO = `#version 300 es
precision highp float;
uniform sampler2D uCapa, uPapel, uEscrita;
uniform float uLuz, uTempo, uChega;
uniform vec4 uSombra;
in vec3 vPonto, vNormal;
in vec2 vUv;
flat in vec3 vTipo;
out vec4 cor;
const vec3 OLHO = vec3(0., .802, .598);
float sorte(float x){ return fract(sin(x * 91.7) * 4375.5); }
void main(){
	vec3 n = normalize(vNormal);
	bool frente = dot(n, OLHO) > 0.;
	if (!frente) n = -n;

	vec3 base; float tinta = 0., sombra = 1., pagina = 0., brilho = 0.;

	if (vTipo.x < 2.5) {
		bool direita = vTipo.x < .5 || (vTipo.x > 1.5 && frente);
		float linha = vTipo.x > 1.5 ? (frente ? vTipo.y : vTipo.z) : vTipo.y;
		vec2 uv = vec2(direita ? vUv.x : 1. - vUv.x, vUv.y);
		pagina = 1.;
		base = texture(uPapel, uv).rgb;
		base *= base * vec3(1.04, .88, .64);
		tinta = texture(uEscrita, vec2((uv.x + (direita ? 1. : 0.)) * .5, (uv.y + linha) * .5)).r;
		sombra = mix(.42, 1., smoothstep(0., .2, vUv.x));
		// A folha no ar escurece a página embaixo dela.
		if (vTipo.x < 1.5) {
			float dentro = direita ? smoothstep(uSombra.x + .12, uSombra.x - .22, vPonto.x) * uSombra.y : smoothstep(uSombra.z - .12, uSombra.z + .22, vPonto.x) * uSombra.w;
			sombra *= 1. - .5 * dentro;
		}
	} else if (vTipo.x < 3.5) {
		float f = sorte(floor(vUv.y * 46.)) * .5 + sorte(floor(vUv.y * 21.) + 7.) * .5;
		base = mix(vec3(.42, .27, .12), vec3(.95, .74, .42), f);
		brilho = .25;
	} else if (vTipo.x < 4.5) {
		base = texture(uCapa, vUv).rgb;
		base *= base;
		brilho = .7 * smoothstep(.10, .45, base.r - base.b * .55);
		base *= 2.1;
	} else {
		vec2 b = min(vUv, 1. - vUv);
		float filete = smoothstep(.014, .010, abs(min(b.x * 1.4, b.y) - .016));
		base = mix(vec3(.10, .035, .24), vec3(.80, .48, .14), filete);
		brilho = .1 + .5 * filete;
	}

	vec3 l = normalize(vec3(-.45, .85, .5));
	float d = max(dot(n, l), 0.);
	vec3 luz = vec3(.17, .14, .21) + vec3(.46, .41, .46) * d;

	// O clarão mora em cima da lombada e esquenta o que está virado pra ele.
	vec3 ate = vec3(0., .42, clamp(vPonto.z, -.5, .5)) - vPonto;
	float longe = length(ate);
	float pega = max(dot(n, ate / longe), 0.) * .75 + .25;
	luz += vec3(1., .64, .27) * uLuz * .62 * pega / (1. + longe * longe * 3.2);

	vec3 c = base * luz * sombra;
	c += base * vec3(1., .82, .5) * brilho * pow(max(dot(n, normalize(l + OLHO)), 0.), 22.) * 2.2;

	if (pagina > .5) {
		// Contra o clarão a folha fica translúcida.
		if (vTipo.x > 1.5) c += base * vec3(1., .62, .26) * uLuz * .16;
		c *= 1. - .78 * tinta;
		float onda = pow(.5 + .5 * sin(vUv.y * 6. - uTempo * 1.1 + vUv.x * 1.6), 2.);
		c += vec3(1.5, .80, .20) * tinta * uLuz * (.12 + 1.1 * onda);
		c += vec3(1., .66, .28) * uLuz * .30 * exp(-vUv.x * 11.);
	}

	c = 1. - exp(-c * 1.45);
	cor = vec4(sqrt(c), 1.) * (1. - uChega);
}`;

const CLARAO_VERTICE = `#version 300 es
in vec2 aCanto;
out vec2 vTela;
void main(){ vTela = aCanto; gl_Position = vec4(aCanto, 0., 1.); }`;

// O facho que sobe da lombada, com raios que andam devagar.
const CLARAO_FRAGMENTO = `#version 300 es
precision highp float;
uniform float uProporcao, uLuz, uTempo;
uniform vec3 uFolga;
in vec2 vTela;
out vec4 cor;
float sorte(float x){ return fract(sin(x * 127.1) * 43758.5); }
float ruido(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(sorte(i), sorte(i + 1.), f); }
void main(){
	vec2 p = vec2(vTela.x * (1. + 2. * uFolga.x), (vTela.y * (1. + uFolga.y + uFolga.z) + uFolga.y - uFolga.z) / uProporcao);
	float y = p.y + .62;
	if (y < 0.) { cor = vec4(0.); return; }
	float abre = .07 + .40 * y;
	float a = p.x / abre;
	float raio = .55 + .45 * ruido(a * 4.5 + uTempo * .16) * ruido(a * 9. - uTempo * .11 + 20.) * 2.;
	float f = exp(-a * a * 2.4) * raio * mix(.10, 1., smoothstep(.75, 1.35, y)) * exp(-max(y - 1.1, 0.) * .62);
	float halo = exp(-dot(p * vec2(1.15, 1.7), p * vec2(1.15, 1.7)) * 2.2) * .10;
	vec3 c = mix(vec3(1., .74, .38), vec3(.80, .58, 1.), smoothstep(.9, 2.6, y)) * f * .60 + vec3(.72, .44, .95) * halo;
	c *= uLuz;
	cor = vec4(c, max(c.r, c.b) * .2);
}`;

const CENTELHA_VERTICE = `#version 300 es
precision highp float;
${CAMERA}
uniform float uLuz, uTempo, uPonto;
in vec2 aOrigem;
in vec4 aSorte;
out vec4 vCor;
out float vEstrela;
void main(){
	// Sai de um traço da escrita, sobe girando e vira estrela lá em cima.
	float t = fract(aSorte.x + uTempo * (.045 + .05 * aSorte.y));
	float giro = aSorte.z * 6.283 + t * 5.;
	float solta = smoothstep(.04, .5, t);
	vec3 p = vec3(aOrigem.x, .13, aOrigem.y);
	p.x = mix(p.x, p.x * (.55 + .8 * aSorte.w), solta) + cos(giro) * .16 * solta;
	p.z = mix(p.z, p.z * .55, solta) + sin(giro) * .16 * solta;
	p.y += 2.5 * pow(t, 1.35);
	gl_Position = projetar(p);
	float estrela = smoothstep(.45, .8, t);
	float pisca = .7 + .3 * sin(uTempo * (2. + 3. * aSorte.w) + aSorte.z * 30.);
	vCor = vec4(mix(vec3(1., .74, .34), mix(vec3(1., .95, .86), vec3(.80, .68, 1.), step(.5, aSorte.w)), estrela), smoothstep(0., .07, t) * smoothstep(1., .72, t) * pisca * uLuz);
	vEstrela = estrela * step(.72, aSorte.y);
	gl_PointSize = (1.5 + 1.8 * aSorte.w * aSorte.w + 6. * vEstrela) * uPonto * 2.;
}`;

const CENTELHA_FRAGMENTO = `#version 300 es
precision highp float;
in vec4 vCor;
in float vEstrela;
out vec4 cor;
void main(){
	vec2 p = gl_PointCoord * 2. - 1.;
	float r = length(p);
	float grao = smoothstep(.55, .25, r) + .3 * smoothstep(1., .2, r);
	float cruz = exp(-r * 9.) * 1.4 + smoothstep(.05, 0., abs(p.x * p.y)) * smoothstep(1., 0., r) * .75;
	float a = vCor.a * mix(grao, cruz, vEstrela);
	cor = vec4(vCor.rgb * a, a * .4);
}`;

/** Pontos da escrita, sorteados de onde há tinta, já no lugar da página (x da lombada pra fora, z de cima pra baixo). */
function sortearTinta(escrita: HTMLImageElement, quantos: number) {
	const L = 280;
	const A = 380;
	const rascunho = document.createElement('canvas');

	rascunho.width = L;
	rascunho.height = A;

	const ctx = rascunho.getContext('2d', { willReadFrequently: true })!;

	ctx.drawImage(escrita, 0, 0, L, A);

	const { data } = ctx.getImageData(0, 0, L, A);
	const cheios: number[] = [];

	for (let i = 0; i < L * A; i++) if (data[i * 4] > 110) cheios.push(i);

	const sementes = new Float32Array(quantos * 6);

	for (let n = 0; n < quantos; n++) {
		const i = cheios[Math.floor(Math.random() * cheios.length)] ?? 0;
		const v = ((Math.floor(i / L) / A) * 2) % 1;

		sementes.set([((i % L) / L) * 2 - 1, (v - 0.5) * 1.36, Math.random(), Math.random(), Math.random(), Math.random()], n * 6);
	}

	return sementes;
}

/** Liga o livro na tela. Sem WebGL 2 devolve null, e quem aparece é a imagem parada. */
export function ligarLivro(tela: HTMLCanvasElement, capa: HTMLImageElement, papel: HTMLImageElement, escrita: HTMLImageElement, centelhas: number) {
	const contexto = tela.getContext('webgl2', { premultipliedAlpha: true, antialias: true });

	if (!contexto) return null;

	const gl = contexto;

	function montar(vertice: string, fragmento: string, campos: [string, number][]) {
		const programa = gl.createProgram()!;

		for (const [tipo, codigo] of [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, fragmento]] as const) {
			const parte = gl.createShader(tipo)!;

			gl.shaderSource(parte, codigo);
			gl.compileShader(parte);
			gl.attachShader(programa, parte);
		}

		gl.linkProgram(programa);
		if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;

		const campo = gl.createVertexArray();
		const buffer = gl.createBuffer();
		const passo = campos.reduce((soma, [, n]) => soma + n, 0) * 4;
		let inicio = 0;

		gl.bindVertexArray(campo);
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

		for (const [nome, n] of campos) {
			const lugar = gl.getAttribLocation(programa, nome);

			gl.enableVertexAttribArray(lugar);
			gl.vertexAttribPointer(lugar, n, gl.FLOAT, false, passo, inicio);
			inicio += n * 4;
		}

		const lugares = new Map<string, WebGLUniformLocation | null>();
		const u = (nome: string) => {
			if (!lugares.has(nome)) lugares.set(nome, gl.getUniformLocation(programa, nome));

			return lugares.get(nome)!;
		};

		return { programa, campo, buffer, u };
	}

	const livro = montar(LIVRO_VERTICE, LIVRO_FRAGMENTO, CAMPOS);
	const clarao = montar(CLARAO_VERTICE, CLARAO_FRAGMENTO, [['aCanto', 2]]);
	const centelha = montar(CENTELHA_VERTICE, CENTELHA_FRAGMENTO, [['aOrigem', 2], ['aSorte', 4]]);

	if (!livro || !clarao || !centelha) return null;

	gl.bindBuffer(gl.ARRAY_BUFFER, clarao.buffer);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	gl.bindBuffer(gl.ARRAY_BUFFER, centelha.buffer);
	gl.bufferData(gl.ARRAY_BUFFER, sortearTinta(escrita, centelhas), gl.STATIC_DRAW);

	const nitido = gl.getExtension('EXT_texture_filter_anisotropic');

	gl.useProgram(livro.programa);

	for (const [i, [nome, imagem]] of ([['uCapa', capa], ['uPapel', papel], ['uEscrita', escrita]] as const).entries()) {
		gl.activeTexture(gl.TEXTURE0 + i);
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagem);
		gl.generateMipmap(gl.TEXTURE_2D);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		if (nitido) gl.texParameterf(gl.TEXTURE_2D, nitido.TEXTURE_MAX_ANISOTROPY_EXT, 8);
		gl.uniform1i(livro.u(nome), i);
	}

	let densidade = 1;
	let proporcao = 1.8;

	return {
		medir() {
			densidade = Math.min(window.devicePixelRatio || 1, 2);
			tela.width = Math.round(tela.clientWidth * densidade);
			tela.height = Math.round(tela.clientHeight * densidade);
			proporcao = tela.clientWidth / (1 + 2 * FOLGA.lado) / (tela.clientHeight / (1 + FOLGA.alto + FOLGA.baixo));
			gl.viewport(0, 0, tela.width, tela.height);
		},
		pintar(segundos: number, estado: Estado) {
			const { vertices, total, sombra } = montarLivro(estado);

			gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

			for (const parte of [livro, clarao, centelha]) {
				gl.useProgram(parte.programa);
				gl.uniform1f(parte.u('uProporcao'), proporcao);
				gl.uniform3f(parte.u('uFolga'), FOLGA.lado, FOLGA.alto, FOLGA.baixo);
				gl.uniform1f(parte.u('uBoia'), segundos);
				gl.uniform1f(parte.u('uTempo'), segundos);
				gl.uniform1f(parte.u('uAbre'), estado.abre);
				gl.uniform1f(parte.u('uChega'), estado.chega);
				gl.uniform1f(parte.u('uLuz'), estado.luz);
				gl.uniform1f(parte.u('uPonto'), densidade);
				gl.bindVertexArray(parte.campo);

				if (parte === livro) {
					gl.enable(gl.DEPTH_TEST);
					gl.disable(gl.BLEND);
					gl.uniform4f(parte.u('uSombra'), ...sombra);
					gl.bindBuffer(gl.ARRAY_BUFFER, parte.buffer);
					gl.bufferData(gl.ARRAY_BUFFER, vertices.subarray(0, total * 11), gl.DYNAMIC_DRAW);
					gl.drawArrays(gl.TRIANGLES, 0, total);
					continue;
				}

				if (estado.luz <= 0) continue;

				gl.enable(gl.BLEND);
				gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

				if (parte === clarao) {
					gl.disable(gl.DEPTH_TEST);
					gl.drawArrays(gl.TRIANGLES, 0, 3);
				} else {
					gl.enable(gl.DEPTH_TEST);
					gl.depthMask(false);
					gl.drawArrays(gl.POINTS, 0, centelhas);
					gl.depthMask(true);
				}
			}
		},
	};
}
