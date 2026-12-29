import { COSTAS, FRENTE } from './buzio';
import { ALTURA_DA_MESA } from './cena';

/*
 * A jogada é sempre a mesma e abre em Oxê: 5 búzios abertos e 11 fechados.
 * Cada linha é onde um deles para: a porcentagem da largura e da altura da tela, o giro em graus e se caiu aberto.
 */
type Parada = [x: number, y: number, giro: number, aberto?: true];

const DEITADA: Parada[] = [
	[29.2, 54.4, 168, true], [66.9, 39.3, 275], [58.1, 66.7, 355, true], [29.3, 26, 189],
	[76.1, 64.7, 221], [45.4, 44.6, 92], [81.8, 39.4, 207, true], [38.2, 81.3, 105],
	[19, 35.9, 94], [26.8, 75.3, 36], [41.6, 25.4, 174, true], [16.5, 60.8, 154],
	[63, 14.4, 240], [43.1, 64.6, 51], [88.7, 63.9, 5], [57, 30.6, 182, true],
];

const EM_PE: Parada[] = [
	[17, 53.5, 168, true], [84, 46.5, 275], [66, 61.5, 355, true], [35, 21.5, 189],
	[86, 70.5, 221], [36, 43.5, 100], [83, 27, 207, true], [35, 86.5, 105],
	[13, 32.5, 94], [15, 75.5, 36], [14, 14.5, 164, true], [36, 65.5, 144],
	[64, 13, 240], [64, 82, 51], [87, 90, 12], [64, 36, 182, true],
];

/** O tempo de cada búzio no ar, nos três pulos e no resto do rolar, em segundos, e a velocidade em cada parte. */
const PARTES = [0.46, 0.31, 0.2, 0.12, 0.62];
const VELOCIDADES = [1, 0.52, 0.34, 0.24, 0.2];
const DE_ONDE = 7.4;
const GRAVIDADE = (2 * DE_ONDE) / PARTES[0] ** 2;

/** Um número que parece sorteado mas é sempre o mesmo. */
const sorte = (semente: number) => {
	const n = Math.sin(semente * 127.1 + 311.7) * 43758.5453;

	return n - Math.floor(n);
};

type Matriz = number[];

const girar = ([x, y, z]: number[], angulo: number): Matriz => {
	const [c, s] = [Math.cos(angulo), Math.sin(angulo)];
	const k = 1 - c;

	return [c + x * x * k, x * y * k + z * s, x * z * k - y * s, x * y * k - z * s, c + y * y * k, y * z * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k];
};

const juntar = (a: Matriz, b: Matriz): Matriz => Array.from({ length: 9 }, (_, i) => {
	const [coluna, linha] = [Math.floor(i / 3) * 3, i % 3];

	return a[linha] * b[coluna] + a[3 + linha] * b[coluna + 1] + a[6 + linha] * b[coluna + 2];
});

export function jogar(proporcao: number) {
	const emPe = proporcao < 0.9;
	const largura = ALTURA_DA_MESA * proporcao;
	const tamanho = Math.min(ALTURA_DA_MESA * 0.088, largura * (emPe ? 0.115 : 0.06));

	const buzios = (emPe ? EM_PE : DEITADA).map(([px, py, graus, aberto], i) => {
		const r = (n: number) => sorte(i * 7.13 + n);
		const para = [(px / 100 - 0.5) * largura, (0.5 - py / 100) * ALTURA_DA_MESA];
		// Saem todos da mesma mão, logo abaixo da tela e perto dos olhos.
		const sai = [0.5 + (r(1) - 0.5) * 1.5, -2.35 - r(2) * 0.8];
		const [dx, dy] = [para[0] - sai[0], para[1] - sai[1]];
		const caminho = Math.hypot(dx, dy);
		const [cx, cy] = [dx / caminho, dy / caminho];
		const giro = (graus * Math.PI) / 180;
		const deitado = juntar(girar([0, 0, 1], giro), juntar(girar([1, 0, 0], (aberto ? 0 : Math.PI) + (r(3) - 0.5) * 0.24), girar([0, 1, 0], (r(4) - 0.5) * 0.12)));

		return {
			aberto,
			sai,
			dx,
			dy,
			desvio: (r(5) - 0.5) * 1.1,
			lateral: [-cy, cx],
			/** Cambalhota: o eixo é atravessado no caminho. */
			cambalhota: [-cy, cx, 0],
			/** Rolar: o eixo é o comprimento do búzio. */
			comprido: [Math.cos(giro), Math.sin(giro), 0],
			deitado,
			espera: 0.02 + r(6) * 0.34,
			ritmo: 0.9 + r(7) * 0.28,
			voltas: 5.5 + r(8) * 5,
			rolagem: (r(9) < 0.5 ? -1 : 1) * (3.2 + r(10) * 3.4),
		};
	});

	const passo = PARTES.map((dura, i) => dura * VELOCIDADES[i] * (i === 4 ? 0.5 : 1));
	const total = passo.reduce((a, b) => a + b);
	const inteiro = PARTES.reduce((a, b) => a + b);
	const poses = buzios.map(() => new Float32Array(16));

	/** O quanto do caminho já andou e a altura do pulo, no tempo de um búzio. */
	const andar = (t: number) => {
		let [andado, comeco] = [0, 0];

		for (let i = 0; i < PARTES.length; i++) {
			const dentro = t - comeco;

			if (dentro < PARTES[i] || i === PARTES.length - 1) {
				const f = Math.min(1, dentro / PARTES[i]);
				const altura = i === 0 ? DE_ONDE - (GRAVIDADE * dentro ** 2) / 2 : i < 4 ? (GRAVIDADE * dentro * (PARTES[i] - dentro)) / 2 : 0;

				return { andado: (andado + passo[i] * (i === 4 ? f * (2 - f) : f)) / total, altura: Math.max(0, altura) };
			}

			andado += passo[i];
			comeco += PARTES[i];
		}

		return { andado: 1, altura: 0 };
	};

	return {
		dura: Math.max(...buzios.map(({ espera, ritmo }) => espera + inteiro * ritmo)),
		/** Onde está cada búzio neste instante, na conta que a cena pinta. */
		em(segundos: number) {
			buzios.forEach((buzio, i) => {
				const t = Math.max(0, (segundos - buzio.espera) / buzio.ritmo);
				const { andado, altura } = andar(t);
				const [ar, primeiro, segundo] = PARTES;
				const falta = Math.max(0, 1 - t / (ar + primeiro + segundo)) ** 1.5;
				const resto = Math.max(0, 1 - Math.max(0, t - ar) / (inteiro - ar));
				// No fim ele balança: o aberto, apoiado nas costas redondas, bem mais que o fechado.
				const balanco = t > inteiro - 0.75 ? (buzio.aberto ? 0.3 : 0.09) * Math.exp(-(t - inteiro + 0.75) * 4.6) * Math.sin((t - inteiro + 0.75) * (buzio.aberto ? 15 : 26)) : 0;
				const m = juntar(
					girar(buzio.cambalhota, -buzio.voltas * falta),
					juntar(girar(buzio.comprido, buzio.rolagem * resto ** 2.4 + balanco), buzio.deitado),
				);
				const grossura = m[8] > 0.3 ? COSTAS : m[8] < -0.3 ? FRENTE : FRENTE + ((COSTAS - FRENTE) * (m[8] + 0.3)) / 0.6;
				const apoio = Math.hypot(m[2], m[5] * 0.6, m[8] * grossura);
				const torto = buzio.desvio * Math.sin(Math.PI * Math.min(1, andado ** 1.6));

				poses[i].set([
					m[0] * tamanho, m[1] * tamanho, m[2] * tamanho, 0,
					m[3] * tamanho, m[4] * tamanho, m[5] * tamanho, 0,
					m[6] * tamanho, m[7] * tamanho, m[8] * tamanho, 0,
					buzio.sai[0] + buzio.dx * andado + buzio.lateral[0] * torto, buzio.sai[1] + buzio.dy * andado + buzio.lateral[1] * torto, apoio * tamanho + altura, 1,
				]);
			});

			return poses;
		},
	};
}
