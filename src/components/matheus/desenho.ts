/** Os bordados do estandarte, desenhados aqui. As linhas (prata, ouro, folha) vêm dos moldes do Estandarte.astro. */

/** A peça bordada e, por baixo, a sombra dela no pano. "c" é forma cheia e "t" é traço. */
const bordar = (formas: string) => `<g class="mt-sombra" transform="translate(2.5 3.5)">${formas}</g><g class="mt-fio">${formas}</g>`;

const OLHO = '<circle class="t" stroke-width="4.2" cx="0" cy="7" r="6.5"/>';
const cabo = (ate: number) => `<path class="c" d="M-4.4 12H4.4V${ate}H-4.4Z"/>`;

/** As sete ferramentas da penca, cada uma pendurada pela argola (0,0) e caindo pra baixo. */
const FERRAMENTAS = [
	// foice
	`${OLHO}<path class="c" d="M-4.4 12H4.4V112C6 150-16 176-47 168C-60 164-60 148-50 147C-31 153-9 141-4.4 112Z"/>`,
	// pá
	`${OLHO}${cabo(146)}<path class="c" d="M0 134C20 148 24 182 0 212C-24 182-20 148 0 134Z"/>`,
	// martelo
	`${OLHO}${cabo(140)}<path class="c" d="M-24 136H24L21 162H-21Z"/>`,
	// talhadeira
	`${OLHO}<path class="c" d="M-4.4 12H4.4L6 124L19 216H-19L-6 124Z"/>`,
	// facão
	`${OLHO}<path class="c" d="M-4.4 12H4.4V62C18 78 24 122 18 178L2 200C-13 150-13 98-4.4 62Z"/>`,
	// enxada
	`${OLHO}${cabo(138)}<path class="c" d="M-9 132H9L22 178H-22Z"/>`,
	// machado
	`${OLHO}${cabo(196)}<path class="c" d="M4.4 146L36 124C48 140 48 168 36 184L4.4 164Z"/>`,
];

const ARGOLAS = [80, 120, 160, 200, 240, 280, 320];

/** A penca de Ogum: o arco, a lança no alto e as sete ferramentas de ferro penduradas na barra. */
export function penca() {
	const armacao = `<path class="t" stroke-width="13" d="M60 250A140 140 0 0 1 340 250"/>
		<path class="t" stroke-width="12" d="M200 250V74"/>
		<path class="c" d="M200 8C213 30 223 52 214 67L206 86H194L186 67C177 52 187 30 200 8Z"/>
		<path class="t" stroke-width="13" stroke-linecap="round" d="M48 250H352"/>
		${ARGOLAS.map((x) => `<circle class="t" stroke-width="4.6" cx="${x}" cy="265" r="8"/>`).join('')}`;

	const ferros = FERRAMENTAS.map(
		(f, i) => `<g transform="translate(${ARGOLAS[i]} 270)"><g class="mt-ferro" style="--volta:${3.6 + ((i * 7) % 5) * 0.45}s;--atraso:${-i * 0.7}s">${bordar(f)}</g></g>`,
	).join('');

	return `<svg class="mt-penca" viewBox="0 0 400 492" role="img" aria-label="A penca de Ogum bordada em prata: um arco com uma lança no alto e sete ferramentas de ferro penduradas.">${ferros}${bordar(armacao)}</svg>`;
}

const FOLHA = 'M0 0C-23-58-31-150-20-238C-15-300-6-352 0-388C7-352 17-300 22-238C32-150 23-58 0 0Z';

/** Um pé de espada-de-são-jorge: três folhas em leque, só a borda em ouro. */
export function espadas() {
	const folhas = [
		[-17, 0.84],
		[13, 0.72],
		[-2, 1],
	].map(([giro, tamanho]) => `<path d="${FOLHA}" transform="rotate(${giro}) scale(${tamanho})"/>`).join('');

	return `<svg class="mt-espadas" viewBox="-92 -400 184 406" aria-hidden="true"><g class="mt-sombra-folha" transform="translate(2.5 3.5)">${folhas}</g><g class="mt-folhas">${folhas}</g></svg>`;
}

/** O nome da casa em arco no alto do pano, como nos estandartes. */
export function nomeEmArco() {
	const estrela = 'M0-7L1.9-2.2L7-1.9L3 1.3L4.3 6.3L0 3.5L-4.3 6.3L-3 1.3L-7-1.9L-1.9-2.2Z';

	return `<svg class="mt-nome" viewBox="0 0 400 112" role="img" aria-label="Cocar Sagrado"><path id="mt-arco-do-nome" d="M34 106A226 226 0 0 1 366 106" fill="none"/>
		<text class="mt-sombra-nome" transform="translate(1.6 2.6)" aria-hidden="true"><textPath href="#mt-arco-do-nome" startOffset="50%" text-anchor="middle">COCAR SAGRADO</textPath></text>
		<text class="mt-letras" aria-hidden="true"><textPath href="#mt-arco-do-nome" startOffset="50%" text-anchor="middle">COCAR SAGRADO</textPath></text>
		${[[14, 104], [386, 104]].map(([x, y]) => `<g transform="translate(${x} ${y})">${bordar(`<path class="c" d="${estrela}"/>`)}</g>`).join('')}</svg>`;
}

/** Duas espadas cruzadas, pro meio da faixa. */
export function espadasCruzadas() {
	const espada = '<path class="c" d="M0-58C5-40 5 10 3.4 30H-3.4C-5 10-5-40 0-58Z"/><path class="c" d="M-13 30H13V36H-13Z"/><path class="c" d="M-2.6 36H2.6V52H-2.6Z"/><circle class="c" cx="0" cy="56" r="4.6"/>';

	return `<svg class="mt-cruzadas" viewBox="-60 -66 120 132" aria-hidden="true">${bordar(`<g transform="rotate(-38)">${espada}</g>`)}${bordar(`<g transform="rotate(38)">${espada}</g>`)}</svg>`;
}

const emFundo = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

const PRATA = '#d5dae5';
const PRATA_ESCURA = '#8a94a9';
const OURO = '#d9a441';

/** O galão da borda: losangos de linha prata com um ponto de ouro no meio. "deitado" é o da faixa e do pé do pano. */
export function galao(deitado = false) {
	const pontos = `<g fill="none" stroke-linecap="round"><path d="M2 0V40M18 0V40" stroke="${PRATA_ESCURA}" stroke-width="1.6"/><path d="M2.6 0V40M18.6 0V40" stroke="${PRATA}" stroke-width="1" stroke-dasharray="3 2"/><path d="M10 0L15 10L10 20L15 30L10 40M10 0L5 10L10 20L5 30L10 40" stroke="${PRATA}" stroke-width="1.5"/></g><circle cx="10" cy="10" r="1.7" fill="${OURO}"/><circle cx="10" cy="30" r="1.7" fill="${OURO}"/>`;

	return emFundo(
		deitado
			? `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"><g transform="matrix(0 1 1 0 0 0)">${pontos}</g></svg>`
			: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="40">${pontos}</svg>`,
	);
}

/** A franja do pé do pano: os fios de prata presos de três em três, cada um com o seu comprimento. */
export function franja() {
	const cores = ['#e6eaf1', '#aeb6c7', '#f6f8fc', '#8a94a9'];
	let fios = '';

	for (let i = 0; i < 18; i++) {
		const x = 1.5 + i * 3;
		const no = Math.floor(i / 3) * 9 + 4.5;
		const comprido = 70 + ((i * 37) % 23);
		const cai = ((i * 53) % 7) - 3;

		fios += `<path d="M${no} 9Q${x} 16 ${x} 30T${x + cai * 0.5} ${comprido}" stroke="${cores[i % 4]}" stroke-width="1.3"/>`;
	}

	const nos = [0, 1, 2, 3, 4, 5].map((n) => `<ellipse cx="${n * 9 + 4.5}" cy="6" rx="3.2" ry="4.2" fill="#dfe4ee" stroke="#7c869c" stroke-width=".8"/>`).join('');

	return emFundo(`<svg xmlns="http://www.w3.org/2000/svg" width="54" height="100" viewBox="0 0 54 100"><g fill="none" stroke-linecap="round">${fios}</g>${nos}</svg>`);
}

/** A trama do pano: fio de um lado e do outro, bem de leve. */
export const trama = emFundo(
	`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".06 1.1" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .75  0 0 0 0 .82  0 0 0 0 1  0 0 0 .34 -.13"/></filter><filter id="b" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1 .06" numOctaves="2" seed="9" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 .02  0 0 0 0 .1  0 0 0 .55 -.2"/></filter><rect width="320" height="320" filter="url(#a)"/><rect width="320" height="320" filter="url(#b)"/></svg>`,
);
