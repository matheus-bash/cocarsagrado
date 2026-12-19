// A forma do livro, ponto por ponto. A lombada corre no z, as páginas saem dela no x, e o y é a altura.
// A página tem 1 de largura e 1,36 de altura.

export const CAMPOS: [string, number][] = [['aPonto', 3], ['aNormal', 3], ['aUv', 2], ['aTipo', 3]];

/** Uma folha no ar: vira de 0 (deitada na direita) a 1 (deitada na esquerda). */
export type Folha = { vira: number };

type Ponto = [number, number, number];

const MEIA = 0.68;
const MEIA_CAPA = 0.72;
const LARGURA_CAPA = 1.045;
const CAPA = 0.03;
const MIOLO = 0.2;
const PASSOS = 26;
const FAIXAS = 6;

/** Sem filete: o meio do forro, pra grossura da tábua. */
const LISO: [number, number][] = [[0.5, 0.5], [0.5, 0.5], [0.5, 0.5], [0.5, 0.5]];

const vertices = new Float32Array(11 * 24000);
let total = 0;

function vertice(p: Ponto, n: Ponto, u: number, v: number, tipo: number, a = 0, b = 0) {
	vertices.set([p[0], p[1], p[2], n[0], n[1], n[2], u, v, tipo, a, b], total * 11);
	total++;
}

function quadro(p: [Ponto, Ponto, Ponto, Ponto], n: [Ponto, Ponto, Ponto, Ponto], uv: [number, number][], tipo: number, a = 0, b = 0) {
	for (const i of [0, 1, 2, 0, 2, 3]) vertice(p[i], n[i], uv[i][0], uv[i][1], tipo, a, b);
}

/** Altura do miolo a `u` da lombada: sobe depressa na dobra, faz uma barriga e desce até a beirada. */
function altura(u: number, grosso: number, aberto: number) {
	const dobra = 1 - (1 - u) ** 9;
	const barriga = 0.075 * aberto * Math.sin(Math.PI * Math.min(u * 1.05, 1) ** 0.62);

	return grosso * (1 - aberto + aberto * dobra) + barriga * Math.min(grosso / (MIOLO / 2), 1);
}

/** Um lado do miolo: a página de cima, os dois cortes e a beirada. */
function lado(sinal: 1 | -1, grosso: number, aberto: number, linha: number) {
	const perfil = Array.from({ length: PASSOS + 1 }, (_, i) => {
		const u = (i / PASSOS) ** 1.5;
		const y = altura(u, grosso, aberto);
		const e = 0.004;
		const inclina = (altura(Math.min(u + e, 1), grosso, aberto) - altura(Math.max(u - e, 0), grosso, aberto)) / (Math.min(u + e, 1) - Math.max(u - e, 0));
		const m = Math.hypot(inclina, 1);

		return { u, x: sinal * (u - 0.003), y, n: [(-sinal * inclina) / m, 1 / m, 0] as Ponto };
	});

	for (let i = 0; i < PASSOS; i++) {
		const a = perfil[i];
		const b = perfil[i + 1];

		quadro(
			[[a.x, a.y, -MEIA], [b.x, b.y, -MEIA], [b.x, b.y, MEIA], [a.x, a.y, MEIA]],
			[a.n, b.n, b.n, a.n],
			[[a.u, 0], [b.u, 0], [b.u, 1], [a.u, 1]],
			sinal > 0 ? 0 : 1,
			linha,
		);

		for (const z of [-MEIA, MEIA]) {
			const n: Ponto = [0, 0, Math.sign(z)];

			quadro([[a.x, 0, z], [b.x, 0, z], [b.x, b.y, z], [a.x, a.y, z]], [n, n, n, n], [[a.u, 0], [b.u, 0], [b.u, 1], [a.u, 1]], 3);
		}
	}

	const fim = perfil[PASSOS];
	const n: Ponto = [sinal, 0, 0];

	quadro([[fim.x, 0, -MEIA], [fim.x, 0, MEIA], [fim.x, fim.y, MEIA], [fim.x, fim.y, -MEIA]], [n, n, n, n], [[0, 0], [1, 0], [1, 1], [0, 1]], 3);
}

/** Uma tábua que sai de `de` na direção do ângulo, com a grossura pro lado de fora do livro. */
function tabua(de: [number, number], angulo: number, comprido: number, fora: 1 | -1, tipoDeFora: number, espelha: boolean) {
	const d = [Math.cos(angulo), Math.sin(angulo)];
	const n = [-d[1] * fora, d[0] * fora];
	const canto = (s: number, f: number, z: number): Ponto => [de[0] + d[0] * comprido * s + n[0] * CAPA * f, de[1] + d[1] * comprido * s + n[1] * CAPA * f, z * MEIA_CAPA];
	const nFora: Ponto = [n[0], n[1], 0];
	const nDentro: Ponto = [-n[0], -n[1], 0];
	const nPonta: Ponto = [d[0], d[1], 0];
	const [u0, u1] = espelha ? [1, 0] : [0, 1];

	quadro([canto(0, 1, -1), canto(1, 1, -1), canto(1, 1, 1), canto(0, 1, 1)], [nFora, nFora, nFora, nFora], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]], tipoDeFora);
	quadro([canto(0, 0, -1), canto(1, 0, -1), canto(1, 0, 1), canto(0, 0, 1)], [nDentro, nDentro, nDentro, nDentro], [[0, 0], [1, 0], [1, 1], [0, 1]], 5);
	quadro([canto(1, 0, -1), canto(1, 1, -1), canto(1, 1, 1), canto(1, 0, 1)], [nPonta, nPonta, nPonta, nPonta], LISO, 5);

	for (const z of [-1, 1]) {
		const nz: Ponto = [0, 0, z];

		quadro([canto(0, 0, z), canto(1, 0, z), canto(1, 1, z), canto(0, 1, z)], [nz, nz, nz, nz], LISO, 5);
	}
}

const suave = (x: number) => {
	const t = Math.min(Math.max(x, 0), 1);

	return t * t * (3 - 2 * t);
};

/** A folha se dobra enquanto vira: a ponta fica pra trás, e o canto de baixo vai na frente. */
function folha(vira: number, direita: number, esquerda: number, linha: number) {
	const grade: { p: Ponto; n: Ponto; u: number; v: number }[][] = [];

	for (let j = 0; j <= FAIXAS; j++) {
		const v = j / FAIXAS;
		const p = Math.min(Math.max(vira + 0.07 * (v - 0.5) * Math.sin(Math.PI * vira), 0), 1);
		const ida = suave(1 - p * 2.2);
		const volta = suave(p * 2.2 - 1.2);
		const pontos: { p: Ponto; n: Ponto; u: number; v: number }[] = [];
		let x = 0;
		let y = 0;
		let antes = 0;

		for (let i = 0; i <= PASSOS; i++) {
			const u = (i / PASSOS) ** 1.5;
			const atraso = 0.62 * Math.sin(Math.PI * p);
			const angulo = Math.PI * Math.min(Math.max(suave(p) + atraso * (0.42 - u) * 0.8, 0), 1);

			x += Math.cos(angulo) * (u - antes);
			y += Math.sin(angulo) * (u - antes);
			antes = u;

			const apoio = altura(u, direita, 1) * ida + altura(u, esquerda, 1) * volta + 0.06 * (1 - ida - volta) * Math.min(u * 12, 1);

			// Nunca atravessa a página que está embaixo.
			const chao = altura(Math.min(Math.abs(x), 1), x > 0 ? direita : esquerda, 1);

			pontos.push({ p: [x, Math.max(y + apoio, chao) + 0.004, (v * 2 - 1) * MEIA], n: [0, 1, 0], u, v });
		}

		for (let i = 0; i <= PASSOS; i++) {
			const a = pontos[Math.max(i - 1, 0)].p;
			const b = pontos[Math.min(i + 1, PASSOS)].p;
			const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;

			pontos[i].n = [-(b[1] - a[1]) / m, (b[0] - a[0]) / m, 0];
		}

		grade.push(pontos);
	}

	for (let j = 0; j < FAIXAS; j++) {
		for (let i = 0; i < PASSOS; i++) {
			const c = [grade[j][i], grade[j][i + 1], grade[j + 1][i + 1], grade[j + 1][i]] as const;

			for (const k of [0, 1, 2, 0, 2, 3]) vertice(c[k].p, c[k].n, c[k].u, c[k].v, 2, linha, 1 - linha);
		}
	}

	return grade[FAIXAS >> 1][PASSOS].p;
}

/** Monta o livro inteiro. `sombra` é o alcance e a força da sombra da folha na página da direita e na da esquerda. */
export function montarLivro({ abre, passou, folhas, viradas }: { abre: number; passou: number; folhas: Folha[]; viradas: number }) {
	total = 0;

	const noAr = folhas.filter(({ vira }) => vira > 0 && vira < 1);
	const esquerda = Math.max((MIOLO / 2) * passou, 0.002);
	const direita = MIOLO - esquerda;
	const aberto = suave(abre * 1.6 - 0.6);
	const linha = viradas % 2;
	const naDireita = folhas.some(({ vira }) => vira > 0) ? 1 - linha : linha;
	const pousou = folhas.some(({ vira }) => vira >= 1);
	const naEsquerda = pousou ? 1 - linha : linha;

	// A lombada deita enquanto a capa da frente gira e cai do outro lado.
	const giro = Math.PI * abre;
	const deita = Math.PI / 2 + (Math.PI / 2) * suave(abre);
	const lombada = MIOLO + 0.012 - (MIOLO - 0.05) * suave(abre);
	const dobra: [number, number] = [-0.012 + Math.cos(deita) * lombada, Math.sin(deita) * lombada];

	tabua([-0.012, 0], 0, LARGURA_CAPA, -1, 5, false);
	tabua([-0.012, 0], deita, lombada, 1, 5, false);
	tabua(dobra, giro, LARGURA_CAPA, 1, 4, false);
	lado(1, direita, aberto, naDireita);
	// Antes de a primeira folha pousar, do lado esquerdo só há a capa.
	if (pousou || viradas > 0) lado(-1, esquerda, 1, naEsquerda);

	const sombra: [number, number, number, number] = [0, 0, 0, 0];

	for (const { vira } of noAr) {
		const ponta = folha(vira, direita, esquerda, linha);
		const rente = 1 - Math.min(ponta[1], 1) * 0.65;

		if (ponta[0] > sombra[0]) [sombra[0], sombra[1]] = [ponta[0], rente * suave(vira * 14)];
		if (ponta[0] < sombra[2]) [sombra[2], sombra[3]] = [ponta[0], rente * suave((1 - vira) * 14)];
	}

	return { vertices, total, sombra };
}
