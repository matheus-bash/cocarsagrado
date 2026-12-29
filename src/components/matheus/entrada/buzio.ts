/** O búzio desenhado ganha volume: o contorno sai do próprio desenho e infla dos dois lados, e a fenda afunda. */
const VOLTA = 96;
const ANEIS = 14;

/** Até onde cada metade incha, em relação a meio comprimento do búzio. */
export const FRENTE = 0.24;
export const COSTAS = 0.54;

type Ponto = [number, number];

const pontos = (tela: OffscreenCanvasRenderingContext2D) => tela.getImageData(0, 0, tela.canvas.width, tela.canvas.height).data;

function acharContorno(desenho: ImageBitmap, cor: Uint8ClampedArray): Ponto[] {
	const { width: w, height: h } = desenho;

	const raios = Array.from({ length: VOLTA }, (_, i) => {
		const angulo = (i / VOLTA) * 2 * Math.PI;
		let raio = 0;

		for (let r = 0; r < w; r += 0.5) {
			const x = Math.floor(w / 2 + Math.cos(angulo) * r);
			const y = Math.floor(h / 2 + Math.sin(angulo) * r);

			if (x < 0 || y < 0 || x >= w || y >= h) break;
			if (cor[(y * w + x) * 4 + 3] > 128) raio = r;
		}

		return raio;
	});

	return raios.map((_, i) => {
		const angulo = (i / VOLTA) * 2 * Math.PI;
		const raio = (raios.at(i - 1)! + 2 * raios[i] + raios[(i + 1) % VOLTA]) / 4;

		return [Math.cos(angulo) * raio, Math.sin(angulo) * raio];
	});
}

/** O zip só tem o lado da fenda. O outro lado é este: o mesmo contorno, com os mesmos traços e brilhos. */
function desenharCostas({ width: w, height: h }: ImageBitmap, contorno: Ponto[]) {
	const tela = new OffscreenCanvas(w, h).getContext('2d')!;

	const anel = (fx: number, fy: number, de = 0, ate = VOLTA) => {
		tela.beginPath();
		for (let i = de; i <= ate; i++) {
			const [x, y] = contorno[((i % VOLTA) + VOLTA) % VOLTA];

			tela.lineTo(x * fx, y * fy);
		}
	};

	const arco = (fx: number, fy: number, de: number, ate: number, cor: string, grossura: number, pontilhado: number[]) => {
		anel(fx, fy, Math.round(de * VOLTA), Math.round(ate * VOLTA));
		tela.strokeStyle = cor;
		tela.lineWidth = (grossura / 730) * w;
		tela.setLineDash(pontilhado.map((n) => (n / 730) * w));
		tela.stroke();
		tela.setLineDash([]);
	};

	tela.translate(w / 2, h / 2);
	tela.lineCap = tela.lineJoin = 'round';
	anel(1.02, 1.02);
	tela.fillStyle = '#e4e4e4';
	tela.fill();

	arco(0.8, 0.76, 0.55, 0.84, '#fff', 13, [150, 26, 34, 28]);
	arco(0.6, 0.5, 0.6, 0.76, '#fff', 10, [60, 24, 12, 26]);
	arco(0.82, 0.78, 0.09, 0.33, '#fff', 11, [90, 28, 16, 30]);
	arco(0.88, 0.1, 0.53, 0.94, '#000', 7, [46, 20, 90, 18, 20, 22]);

	tela.fillStyle = '#000';
	for (const [x, y, r] of [[-0.62, 0.36, 6], [-0.5, 0.5, 5], [-0.7, 0.12, 5], [0.66, -0.3, 6], [0.56, -0.46, 5], [0.74, -0.08, 5], [0.3, 0.52, 5], [0.12, 0.6, 4], [-0.16, 0.58, 5]]) {
		tela.beginPath();
		tela.ellipse((x * w) / 2, (y * h) / 2, (r * 1.5 * w) / 730, (r * w) / 730, x, 0, 7);
		tela.fill();
	}

	return tela.canvas;
}

/** Quanto de fenda há em volta de cada ponto: o de dentro do búzio é a parte com cor. */
function medirFenda({ width: w, height: h }: ImageBitmap, cor: Uint8ClampedArray) {
	const dentro = new Uint8Array(w * h);

	for (let i = 0; i < w * h; i++) {
		const [r, g, b] = [cor[i * 4], cor[i * 4 + 1], cor[i * 4 + 2]];

		dentro[i] = Number(cor[i * 4 + 3] > 128 && Math.max(r, g, b) - Math.min(r, g, b) > 14);
	}

	return (x: number, y: number) => {
		let soma = 0;

		for (let dy = -6; dy <= 6; dy += 3) for (let dx = -6; dx <= 6; dx += 3) soma += dentro[Math.round(y + dy) * w + Math.round(x + dx)] ?? 0;

		return soma / 25;
	};
}

export function modelarBuzio(desenho: ImageBitmap) {
	const { width: w, height: h } = desenho;
	const tela = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true })!;

	tela.drawImage(desenho, 0, 0);

	const cor = pontos(tela);
	const contorno = acharContorno(desenho, cor);
	const fenda = medirFenda(desenho, cor);
	const escala = 2 / w;
	const lugar: number[] = [];
	const pele: number[] = [];
	const lado: number[] = [];
	const faces: number[] = [];

	for (const frente of [true, false]) {
		for (let i = 0; i <= ANEIS; i++) {
			const t = ((i / ANEIS) * Math.PI) / 2;
			const [s, c] = [Math.sin(t), Math.cos(t)];

			for (const [px, py] of contorno) {
				const meio = px * 0.5;
				const x = meio + (px - meio) * s;
				const y = py * s;
				const ponta = Math.sqrt(Math.max(0, 1 - Math.abs(x * escala) ** 2.6));
				// Perto da beirada a pele estica menos, senão o contorno preto do desenho toma a lateral.
				const estica = s > 0.9 ? (0.9 + (s - 0.9) * 0.35) / s : 1;
				const [u, v] = [w / 2 + meio + (px - meio) * s * estica, h / 2 + py * s * estica];

				lugar.push(x * escala, -y * escala, frente ? FRENTE * c ** 0.75 * ponta - 0.15 * fenda(u, v) : -COSTAS * c ** 0.92 * ponta);
				pele.push(u / w, v / h);
				lado.push(Number(frente));
			}
		}
	}

	const metade = (ANEIS + 1) * VOLTA;

	for (const base of [0, metade]) {
		for (let i = 0; i < ANEIS; i++) {
			for (let k = 0; k < VOLTA; k++) {
				const a = base + i * VOLTA + k;
				const b = base + i * VOLTA + ((k + 1) % VOLTA);

				faces.push(...(base ? [a, a + VOLTA, b, b, a + VOLTA, b + VOLTA] : [a, b, a + VOLTA, b, b + VOLTA, a + VOLTA]));
			}
		}
	}

	const normal = new Float32Array(lugar.length);

	for (let f = 0; f < faces.length; f += 3) {
		const [a, b, c] = [faces[f] * 3, faces[f + 1] * 3, faces[f + 2] * 3];
		const [ux, uy, uz] = [0, 1, 2].map((q) => lugar[b + q] - lugar[a + q]);
		const [vx, vy, vz] = [0, 1, 2].map((q) => lugar[c + q] - lugar[a + q]);

		for (const ponta of [a, b, c]) {
			normal[ponta] += uy * vz - uz * vy;
			normal[ponta + 1] += uz * vx - ux * vz;
			normal[ponta + 2] += ux * vy - uy * vx;
		}
	}

	// Onde a pele se encontra com ela mesma a luz é uma só, sem risco: na beirada das duas metades e na linha do meio de cada uma.
	for (let k = 0; k < VOLTA * 3; k++) {
		const [a, b] = [ANEIS * VOLTA * 3 + k, (metade + ANEIS * VOLTA) * 3 + k];

		normal[a] = normal[b] = normal[a] + normal[b];
		if (k % 3 === 1) normal[k] = normal[metade * 3 + k] = 0;
	}

	return {
		lugar: new Float32Array(lugar),
		pele: new Float32Array(pele),
		lado: new Float32Array(lado),
		normal,
		faces: new Uint16Array(faces),
		costas: desenharCostas(desenho, contorno),
	};
}
