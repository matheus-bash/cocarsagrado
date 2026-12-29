import { modelarBuzio } from './buzio';

const VERTICE = `#version 300 es
in vec3 lugar; in vec3 normal; in vec2 pele; in float lado;
uniform mat4 camera; uniform mat4 pose;
out vec3 n; out vec2 u; out float f; out vec3 p;
void main() {
	vec4 mundo = pose * vec4(lugar, 1.);
	p = mundo.xyz; n = mat3(pose) * normal; u = pele; f = lado;
	gl_Position = camera * mundo;
}`;

const COR = `#version 300 es
precision highp float;
in vec3 n; in vec2 u; in float f; in vec3 p;
uniform sampler2D frente; uniform sampler2D costas; uniform vec3 olho;
out vec4 cor;
void main() {
	vec3 normal = normalize(n), ver = normalize(olho - p), luz = normalize(vec3(-.5, .62, .72));
	vec3 t = (f > .5 ? texture(frente, u) : texture(costas, u)).rgb;
	float claro = max(t.r, max(t.g, t.b)), dentro = smoothstep(.05, .13, claro - min(t.r, min(t.g, t.b)));
	float d = dot(normal, luz);
	// Três tons chapados, como no desenho, com a passagem macia só o bastante pra não serrilhar.
	float tom = .34 + .24 * smoothstep(-.14, -.04, d) + .28 * smoothstep(.28, .38, d) + .16 * smoothstep(-.3, 1., d);
	float brilho = smoothstep(.93, .985, claro) * (1. - dentro);
	vec3 pele = vec3(dot(t, vec3(.3, .59, .11))) * mix(tom * .96, max(tom, 1.), brilho);
	pele = mix(pele, vec3(.36, .2, .1) * claro * 3. * tom, dentro);
	pele += .5 * smoothstep(.955, .985, dot(reflect(-luz, normal), ver)) * smoothstep(.4, .7, claro);
	cor = vec4(pele, 1.);
}`;

/** A câmera olha a mesa de cima: a altura da tela mede sempre 8 na mesa. */
export const ALTURA_DA_MESA = 8;
const LONGE = 13;
const ABERTURA = ALTURA_DA_MESA / 2 / LONGE;

const multiplicar = (a: number[], b: number[]) =>
	Array.from({ length: 16 }, (_, i) => {
		const [coluna, linha] = [i >> 2, i & 3];

		return a[linha] * b[coluna * 4] + a[4 + linha] * b[coluna * 4 + 1] + a[8 + linha] * b[coluna * 4 + 2] + a[12 + linha] * b[coluna * 4 + 3];
	});

export function montarCena(tela: HTMLCanvasElement | OffscreenCanvas, desenho: ImageBitmap) {
	const g = tela.getContext('webgl2', { antialias: true }) as WebGL2RenderingContext | null;

	if (!g) return null;

	const programa = g.createProgram();

	for (const [tipo, texto] of [[g.VERTEX_SHADER, VERTICE], [g.FRAGMENT_SHADER, COR]] as const) {
		const peca = g.createShader(tipo)!;

		g.shaderSource(peca, texto);
		g.compileShader(peca);
		g.attachShader(programa, peca);
	}

	g.linkProgram(programa);
	if (!g.getProgramParameter(programa, g.LINK_STATUS)) return null;
	g.useProgram(programa);

	const buzio = modelarBuzio(desenho);

	for (const [nome, dados, quantos] of [['lugar', buzio.lugar, 3], ['normal', buzio.normal, 3], ['pele', buzio.pele, 2], ['lado', buzio.lado, 1]] as const) {
		const onde = g.getAttribLocation(programa, nome);

		g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
		g.bufferData(g.ARRAY_BUFFER, dados, g.STATIC_DRAW);
		g.enableVertexAttribArray(onde);
		g.vertexAttribPointer(onde, quantos, g.FLOAT, false, 0, 0);
	}

	g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
	g.bufferData(g.ELEMENT_ARRAY_BUFFER, buzio.faces, g.STATIC_DRAW);

	[desenho, buzio.costas].forEach((imagem, i) => {
		g.activeTexture(g.TEXTURE0 + i);
		g.bindTexture(g.TEXTURE_2D, g.createTexture());
		g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, imagem);
		g.generateMipmap(g.TEXTURE_2D);
		g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
		g.uniform1i(g.getUniformLocation(programa, i ? 'costas' : 'frente'), i);
	});

	const camera = g.getUniformLocation(programa, 'camera');
	const pose = g.getUniformLocation(programa, 'pose');

	g.uniform3f(g.getUniformLocation(programa, 'olho'), 0, 0, LONGE);
	g.enable(g.DEPTH_TEST);
	g.clearColor(0, 0, 0, 0);

	return {
		/** `aVista` é quanto da altura da tela se vê, a partir de cima: a mesa cabe inteira nesse pedaço. */
		medir(aVista: number) {
			const f = 1 / ABERTURA;
			const [perto, fundo] = [1, 40];

			g.viewport(0, 0, tela.width, tela.height);
			g.uniformMatrix4fv(camera, false, multiplicar(
				[(f * tela.height * aVista) / tela.width, 0, 0, 0, 0, f * aVista, 0, 0, 0, aVista - 1, (fundo + perto) / (perto - fundo), -1, 0, 0, (2 * fundo * perto) / (perto - fundo), 0],
				[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -LONGE, 1],
			));
		},
		pintar(poses: Float32Array[]) {
			g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);

			for (const buzioNaMesa of poses) {
				g.uniformMatrix4fv(pose, false, buzioNaMesa);
				g.drawElements(g.TRIANGLES, buzio.faces.length, g.UNSIGNED_SHORT, 0);
			}
		},
		largar() {
			g.getExtension('WEBGL_lose_context')?.loseContext();
		},
	};
}
