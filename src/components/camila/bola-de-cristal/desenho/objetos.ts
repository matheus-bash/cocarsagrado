import { bolha, elipse, fechada, n1, n3, rad, semeado, TRACO, type Objeto, type Ponto } from './tinta';

// O que fica em pé na mesa, vista de quem está sentado. "q" é o quanto um círculo no tampo achata na altura em que
// o objeto está: longe achata mais.

export function vela(q: number, semente: number, cera: string[], alt: number): Objeto & { chama: Ponto } {
    const rp = 56, rc = 30, ry = rc * q, r = semeado(semente), id = `bc-cera-${semente}`;
    let pingos = '';
    for (const [x, c] of [[-19, 0.44], [-5, 0.28], [13, 0.58], [23, 0.24]]) {
        const y = -alt + ry * Math.sqrt(1 - (x / rc) ** 2) - 1, comp = alt * c * (0.8 + r() * 0.4);
        pingos += `<path d="M${x - 4} ${n1(y)}V${n1(y + comp)}a4 4.6 0 0 0 8 0V${n1(y)}" fill="${cera[1]}" stroke="#1b100a" stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    return {
        defs: `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${cera[2]}"/><stop offset=".3" stop-color="${cera[0]}"/><stop offset=".56" stop-color="${cera[1]}"/><stop offset="1" stop-color="${cera[2]}"/></linearGradient>`,
        vulto: `<ellipse ${elipse(rp * 1.2, rp * 1.2 * q, 10, 4)}/>`,
        corpo: `<path d="M${-rp} 0A${rp} ${n1(rp * q)} 0 0 0 ${rp} 0v7A${rp} ${n1(rp * q)} 0 0 1 ${-rp} 7Z" fill="#7a5620" ${TRACO}/>
            <ellipse ${elipse(11, 14, rp + 9, -5)} fill="none" stroke="#1b100a" stroke-width="9"/><ellipse ${elipse(11, 14, rp + 9, -5)} fill="none" stroke="#b98a35" stroke-width="4.4"/>
            <ellipse ${elipse(rp, rp * q)} fill="url(#bc-latao)" ${TRACO}/>
            <ellipse ${elipse(rp * 0.8, rp * 0.8 * q)} fill="none" stroke="#5e3f17" stroke-width="1.8" opacity=".7"/>
            <path d="M${n1(-rp * 0.9)} ${n1(-rp * q * 0.4)}A${rp} ${n1(rp * q)} 0 0 1 ${n1(-rp * 0.36)} ${n1(-rp * q * 0.92)}" fill="none" stroke="#fff3c8" stroke-width="3" stroke-linecap="round" opacity=".7"/>
            <path d="${bolha(3, 1, rc + 10, (rc + 10) * q, 0.14, semente + 1, 9)}" fill="${cera[2]}" stroke="#1b100a" stroke-width="1.6"/>
            <path d="M${-rc} 0V${-alt}A${rc} ${n1(ry)} 0 0 1 ${rc} ${-alt}V0A${rc} ${n1(ry)} 0 0 1 ${-rc} 0Z" fill="url(#${id})" ${TRACO}/>
            ${pingos}
            <ellipse ${elipse(rc, ry, 0, -alt)} fill="${cera[0]}" ${TRACO}/>
            <ellipse ${elipse(rc * 0.72, ry * 0.72, 0, -alt + 1)} fill="${cera[2]}" opacity=".85"/>
            <ellipse ${elipse(rc * 0.5, ry * 0.5, 0, -alt + 1.5)} fill="#ffd98a" opacity=".9"/>
            <path d="M0 ${-alt + 1}q2.4 -6 0 -12" fill="none" stroke="#1b100a" stroke-width="3" stroke-linecap="round"/>`,
        chama: [0, -alt - 9],
    };
}

// A pena curva ao longo de uma espinha: a barba abre dos dois lados e fecha na ponta.
function pluma(P0: Ponto, P1: Ponto, P2: Ponto, larg: number) {
    const em = (t: number): Ponto => { const a = 1 - t; return [a * a * P0[0] + 2 * a * t * P1[0] + t * t * P2[0], a * a * P0[1] + 2 * a * t * P1[1] + t * t * P2[1]]; };
    const rumo = (t: number): Ponto => { const a = 1 - t, dx = 2 * a * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]), dy = 2 * a * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), c = Math.hypot(dx, dy); return [dx / c, dy / c]; };
    const N = 16, cima: Ponto[] = [], baixo: Ponto[] = [];
    let barbas = '', faixas = '';
    for (let i = 0; i <= N; i++) {
        const k = i / N, t = 0.2 + 0.8 * k, [x, y] = em(t), [tx, ty] = rumo(t), nx = ty, ny = -tx;
        const w = Math.pow(Math.sin(Math.PI * Math.min(1, 0.07 + k * 0.93)), 0.55) * larg * (1 - 0.2 * k);
        cima.push([x + nx * w, y + ny * w]);
        baixo.push([x - nx * w * 0.62, y - ny * w * 0.62]);
        if (i > 0 && i < N) barbas += `M${n1(x)} ${n1(y)}L${n1(x + nx * w * 0.95 + tx * w * 0.55)} ${n1(y + ny * w * 0.95 + ty * w * 0.55)}M${n1(x)} ${n1(y)}L${n1(x - nx * w * 0.6 + tx * w * 0.4)} ${n1(y - ny * w * 0.6 + ty * w * 0.4)}`;
        if (i >= 5 && i <= 13 && i % 2) faixas += `M${n1(x + nx * w * 1.1)} ${n1(y + ny * w * 1.1)}L${n1(x - nx * w)} ${n1(y - ny * w)}`;
    }
    const ponta = [...cima.slice(N - 3), ...baixo.slice(N - 3).reverse()].map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`).join('');
    const contorno = fechada([...cima, ...baixo.reverse()]), espinha = `M${P0[0]} ${P0[1]}Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`;
    return `<clipPath id="bc-pena"><path d="${contorno}"/></clipPath>
        <path d="${contorno}" fill="#eadcbd" ${TRACO}/>
        <g clip-path="url(#bc-pena)"><path d="${faixas}" stroke="#6c4a2c" stroke-width="${n1(larg * 0.42)}" opacity=".5"/><path d="${ponta}Z" fill="#4a3020" opacity=".62"/><path d="${barbas}" stroke="#4a3220" stroke-width="1" opacity=".45" fill="none"/></g>
        <path d="${contorno}" fill="none" ${TRACO}/>
        <path d="${espinha}" fill="none" stroke="#1b100a" stroke-width="5.6" stroke-linecap="round"/><path d="${espinha}" fill="none" stroke="#f7efda" stroke-width="2.6" stroke-linecap="round"/>`;
}

export function tinteiro(q: number): Objeto & { brilho: Ponto } {
    const r = semeado(77);
    let borroes = '';
    for (let i = 0; i < 5; i++) borroes += `<path d="${bolha(58 + r() * 46, (2 + r() * 44) * q, 3 + r() * 6, (2.5 + r() * 4) * q * 1.5, 0.25, 80 + i, 7)}" fill="#0c0a0b"/>`;
    const boca = 21 * q * 0.85 + 1.5;
    return {
        vulto: `<ellipse ${elipse(66, 66 * q, 10, 3)}/>`,
        corpo: `${borroes}
            <path d="M-42 -8Q-42 2 -32 3Q0 ${n1(3 + 22 * q)} 32 3Q42 2 42 -8V-40Q42 -52 26 -55H-26Q-42 -52 -42 -40Z" fill="#22363f" ${TRACO}/>
            <path d="M-35 -30H35V-10Q35 -3 26 -2Q0 ${n1(-2 + 18 * q)} -26 -2Q-35 -3 -35 -10Z" fill="#0b1318" opacity=".78"/>
            <path d="M-34 -43V-14" stroke="#cfeaf0" stroke-width="3.6" stroke-linecap="round" opacity=".7"/><path d="M-26 -47V-37" stroke="#cfeaf0" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>
            <path d="M34 -40V-16" stroke="#5d8794" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
            <path d="M-17 -54V-69H17V-54Z" fill="#2c4652" ${TRACO}/>
            <ellipse ${elipse(21, boca, 0, -69)} fill="#36535f" ${TRACO}/>
            <ellipse ${elipse(13.5, boca * 0.62, 0, -69)} fill="#06080b"/>
            ${pluma([3, -68], [24, -146], [100, -218], 24)}
            <path d="M-21 -69A21 ${n1(boca)} 0 0 0 21 -69" fill="none" ${TRACO}/>`,
        brilho: [-34, -46],
    };
}

export function rolha(q: number): Objeto {
    return {
        vulto: `<ellipse ${elipse(16, 16 * q, 3, 1)}/>`,
        corpo: `<path d="M-11 0V-15A12 ${n1(12 * q)} 0 0 1 12 -15V0A11 ${n1(11 * q)} 0 0 1 -11 0Z" fill="#b98a55" ${TRACO}/><ellipse ${elipse(12, 12 * q, 0.5, -15)} fill="#cfa46c" ${TRACO}/><circle cx="-3" cy="-7" r="1.4" fill="#7a5227"/><circle cx="5" cy="-4" r="1.2" fill="#7a5227"/>`,
    };
}

// Um cristal em pé: a base em (0, 0) e a ponta pra cima, com três faces (clara, média, escura).
export function ponta(c: number, l: number, cores: string[]) {
    const m = n1(l / 2), o = l * 0.82, e = n1(-l / 6), d = n1(l / 5), tx = n1(l * 0.06);
    const a = n1(-c + o), b = n1(-c + o * 0.58), f = n1(-c + o * 0.62);
    return `<path d="M${-m} 0V${a}L${tx} ${-c}L${e} ${b}V0Z" fill="${cores[0]}"/>
        <path d="M${e} 0V${b}L${tx} ${-c}L${d} ${f}V0Z" fill="${cores[1]}"/>
        <path d="M${d} 0V${f}L${tx} ${-c}L${m} ${a}V0Z" fill="${cores[2]}"/>
        <path d="M${e} 0V${b}L${tx} ${-c}L${d} ${f}V0" fill="none" stroke="#1b100a" stroke-width="1.3" opacity=".6" stroke-linejoin="round"/>
        <path d="M${-m} 0V${a}L${tx} ${-c}L${m} ${a}V0" fill="none" ${TRACO}/>
        <path d="M${n1(-m * 0.7)} ${n1(a + 7)}V${n1(-c * 0.28)}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".65"/>`;
}

// Um cristal deitado, de perfil.
function cristalDeitado(c: number, l: number, cores: string[]) {
    const p = n1(c * 0.7), h = n1(l / 2), t = n1(l / 6), forma = `M0 ${-h}L${p} ${-h}L${c} 0L${p} ${h}L0 ${h}Z`;
    return `<path d="${forma}" fill="${cores[1]}"/>
        <path d="M0 ${-h}L${p} ${-h}L${c} 0L${p} ${-t}L0 ${-t}Z" fill="${cores[0]}"/>
        <path d="M0 ${t}L${p} ${t}L${c} 0L${p} ${h}L0 ${h}Z" fill="${cores[2]}"/>
        <path d="M0 ${-t}L${p} ${-t}L${c} 0M0 ${t}L${p} ${t}L${c} 0M${p} ${-h}L${p} ${h}" fill="none" stroke="#1b100a" stroke-width="1.3" opacity=".65"/>
        <path d="${forma}" fill="none" ${TRACO}/>
        <path d="M${n1(c * 0.12)} ${n1(-h * 0.66)}L${n1(p * 0.8)} ${n1(-h * 0.66)}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
}

// Drusa de ametista em pé na pedra, com um quartzo rosa deitado e duas pedras roladas ao lado.
export function drusa(q: number, semente: number): Objeto & { brilhos: Ponto[] } {
    const ametista = ['#dfcaf4', '#9d74d4', '#5b3b96'], rosa = ['#fde6e8', '#efb3c0', '#bf7a8d'];
    const pontas = [[-46, -18, -40, 76, 24], [48, -16, 44, 70, 22], [-24, -28, -17, 112, 30], [30, -27, 23, 102, 28], [4, -32, 3, 142, 34], [-36, -8, -62, 46, 18], [42, -6, 66, 42, 17], [-8, -12, -8, 58, 22], [16, -8, 14, 44, 18]];
    return {
        vulto: `<ellipse ${elipse(98, 98 * q, 16, 4)}/>`,
        corpo: `<path d="M-72 0C-78 -20 -54 -34 -22 -37C12 -41 52 -35 68 -19C77 -9 74 0 70 0Q0 ${n1(34 * q)} -72 0Z" fill="#6d6377" ${TRACO}/>
            ${pontas.map(([x, y, g, c, l]) => `<g transform="translate(${x} ${y}) rotate(${g})">${ponta(c, l, ametista)}</g>`).join('')}
            <path d="M-60 0C-58 -12 -42 -14 -30 -10C-20 -17 -4 -15 2 -6C12 -15 30 -13 36 -4C48 -11 62 -6 64 0Q0 ${n1(30 * q)} -60 0Z" fill="#7d7388" ${TRACO}/>
            <path d="M-44 -6q8 -4 14 0M8 -3q10 -5 18 0" fill="none" stroke="#aaa0b6" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
            <g transform="translate(84 ${n1(4 + 20 * q)}) rotate(-7)">${cristalDeitado(74, 24, rosa)}</g>
            <path d="${bolha(-92, -7 + 16 * q, 14, 10, 0.14, semente + 4, 8)}" fill="#e3a93c" ${TRACO}/><path d="M-99 ${n1(-11 + 16 * q)}q5 -5 11 -3" fill="none" stroke="#fff3c8" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
            <path d="${bolha(-112, -6 + 2 * q, 11, 8, 0.14, semente + 5, 8)}" fill="#3d8f8a" ${TRACO}/><path d="M-117 ${n1(-9 + 2 * q)}q4 -4 8 -2" fill="none" stroke="#d6fff6" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
        brilhos: [[11, -174], [-57, -135], [70, -121]],
    };
}

function buzio(aberto: boolean) {
    return `<ellipse rx="15" ry="10.5" fill="#f3e8d2" ${TRACO}/>${aberto
        ? '<path d="M-10 0Q0 3.4 10 0" fill="none" stroke="#33210f" stroke-width="2.2" stroke-linecap="round"/><path d="M-7 -2.4v5M-3.5 -2.8v5.8M0 -3v6.4M3.5 -2.8v5.8M7 -2.4v5" stroke="#33210f" stroke-width="1"/>'
        : '<path d="M-9 -3Q0 -8 9 -3" fill="none" stroke="#c9a56b" stroke-width="2.6" stroke-linecap="round" opacity=".85"/><path d="M-6 4Q0 7 6 4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>'}`;
}

// Peneira de palha com os búzios jogados e a guia em volta: de lado aparece a borda e o fundo vira elipse.
export function peneira(q: number, semente: number): Objeto {
    const r = semeado(semente), R1 = 100, h = 14, ry = R1 * q, b = R1 * 0.93, f = -h + 3;
    let aros = '', conchas = '', trama = '';
    for (let k = 84; k > 10; k -= 12) aros += `<ellipse ${elipse(k, k * q, 0, f)} fill="none" stroke="#9a7636" stroke-width="1.5" stroke-dasharray="7 3" opacity=".8"/>`;
    for (let i = -9; i <= 9; i++) {
        const x = i * 10.4;
        trama += `M${n1(x)} ${n1(-h + Math.sqrt(1 - (x / R1) ** 2) * ry + 2)}L${n1(x * 0.94)} ${n1(Math.sqrt(1 - (x / R1) ** 2) * b * q - 1)}`;
    }
    [[-38, -30], [6, -46], [44, -16], [-52, 14], [-10, 2], [30, 26], [-22, 44], [58, 44], [14, 60]].forEach(([x, y]) => {
        conchas += `<g transform="translate(${x} ${n1(f + y * q)}) scale(1 ${n3(0.52 + 0.5 * q)}) rotate(${n1(r() * 180)})">${buzio(r() < 0.62)}</g>`;
    });
    const guia = (cor: string, traco: number, salto = 0) => `<ellipse ${elipse(74, 74 * q, 0, f)} fill="none" stroke="${cor}" stroke-width="${traco}" stroke-dasharray="0.1 ${salto ? 18 : 9}"${salto > 1 ? ' stroke-dashoffset="9"' : ''} stroke-linecap="round"/>`;
    return {
        vulto: `<ellipse ${elipse(R1 * 1.12, ry * 1.12, 8, 5)}/>`,
        corpo: `<path d="M${-R1} ${-h}L${-b} 0A${b} ${n1(b * q)} 0 0 0 ${b} 0L${R1} ${-h}A${R1} ${n1(ry)} 0 0 1 ${-R1} ${-h}Z" fill="#a8803c" ${TRACO}/>
            <path d="${trama}" stroke="#7a5a26" stroke-width="1.4" opacity=".7"/>
            <ellipse ${elipse(R1, ry, 0, -h)} fill="#b98f48" ${TRACO}/>
            <ellipse ${elipse(R1 - 9, (R1 - 9) * q, 0, -h + 2)} fill="#cfab66" stroke="#7a5a26" stroke-width="2"/>
            ${aros}${guia('#1b100a', 7.5)}${guia('#f4efe6', 5.2, 1)}${guia('#b8323a', 5.2, 2)}
            ${conchas}`,
    };
}

// Os sinais riscados a giz no círculo e gravados nas pedrinhas.
export const glifos = [
    'M0 -13V13M0 -9L8 -13M0 -2L8 -6',
    'M-6 13V-13L6 -5L-6 2L7 13',
    'M0 13V-13M-8 -5L0 3L8 -5',
    'M-6 -13V13M-6 -9L6 0L-6 9',
    'M0 -13V13M-7 -6L7 6',
    'M-6 -13L6 13M6 -13L-6 13',
    'M-7 13L0 -2L7 13M0 -2V-13',
    'M-6 -13L6 -4L-6 5L6 13',
    'M0 -13L8 0L0 13L-8 0Z',
    'M0 13V-13M-7 -5L0 -13L7 -5',
    'M-6 13V-13M6 13V-13M-6 -13L6 0',
    'M-7 3A7 7 0 1 1 7 3A7 7 0 1 1 -7 3M0 10V14M-4 -11L0 -14L4 -11',
];

export function pedrinhas(q: number, semente: number): Objeto {
    const r = semeado(semente), lugares = [[4, -40], [-58, -12], [26, -14], [-16, 10], [62, 12]];
    let p = '', v = '';
    lugares.forEach(([x, y], i) => {
        const yy = y * q * 1.5, giro = (r() - 0.5) * 30;
        v += `<ellipse ${elipse(22, 22 * q * 1.1, x + 4, yy + 2)}/>`;
        p += `<g transform="translate(${x} ${n1(yy)})"><path d="${bolha(0, -9, 19, 12, 0.1, semente + i, 9)}" fill="${['#59666f', '#66747f', '#505c65'][i % 3]}" ${TRACO}/>
            <path d="${bolha(0, -12.5, 15, 6 + 5 * q, 0.1, semente + i + 9, 9)}" fill="${['#7d8a95', '#8b98a3', '#75828c'][i % 3]}"/>
            <g transform="translate(0 -12.5) rotate(${n1(giro)}) scale(.58 ${n3(0.3 + 0.36 * q)})"><path d="${glifos[(i * 3 + 1) % glifos.length]}" fill="none" stroke="#f1f5f7" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
    });
    return { vulto: v, corpo: p };
}

// Quem está deitado no tampo e girado: o desenho nasce no plano da mesa e desce pra tela já achatado.
const deitado = (q: number, giro: number) => {
    const a = giro * rad, c = Math.cos(a), s = Math.sin(a);
    return (x: number, y: number, alto = 0): Ponto => [x * c - y * s, (x * s + y * c) * q - alto];
};

export function incenso(q: number): Objeto & { brasa: Ponto } {
    const P = deitado(q, -14), r = semeado(41), pt = (x: number, y: number, alto?: number) => { const [a, b] = P(x, y, alto); return `${n1(a)} ${n1(b)}`; };
    const tabua = [[-124, -10], [120, -9], [124, 0], [120, 9], [-124, 10]];
    const lados = (dy: number) => tabua.map(([x, y]) => { const [a, b] = P(x, y); return `${n1(a)} ${n1(b + dy)}`; }).join('L');
    let cinza = '';
    for (let i = 0; i < 14; i++) { const [x, y] = P(-20 + r() * 124, -5 + r() * 10); cinza += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(1 + r() * 1.5)}" fill="#cfc8bb" opacity="${n1(0.5 + r() * 0.4)}"/>`; }
    const brasa = P(86, 0, 60), pe = P(-106, 0, 8);
    const vareta = `M${n1(pe[0])} ${n1(pe[1])}L${n1(brasa[0])} ${n1(brasa[1])}`;
    const corte = [pe[0] + (brasa[0] - pe[0]) * 0.93, pe[1] + (brasa[1] - pe[1]) * 0.93];
    return {
        vulto: `<path d="M${lados(4)}Z"/>`,
        corpo: `<path d="M${lados(6)}Z" fill="#5a3a22" ${TRACO}/><path d="M${lados(0)}Z" fill="#8d5c36" ${TRACO}/>
            <path d="M${pt(-104, 0)}L${pt(108, 0)}" stroke="#74482a" stroke-width="${n1(5 + 14 * q)}" stroke-linecap="round"/>
            <path d="M${pt(-70, 7)}L${pt(-52, 7)}M${pt(-20, 8)}L${pt(-2, 8)}M${pt(30, 8)}L${pt(48, 8)}" stroke="#4d2e18" stroke-width="1.6" stroke-linecap="round"/>
            ${cinza}
            <path d="M${pt(-114, 0)}Q${pt(-134, 0, 4)} ${pt(-136, 0, 30)}" fill="none" stroke="#1b100a" stroke-width="14" stroke-linecap="round"/><path d="M${pt(-114, 0)}Q${pt(-134, 0, 4)} ${pt(-136, 0, 30)}" fill="none" stroke="#8d5c36" stroke-width="9" stroke-linecap="round"/>
            <path d="${vareta}" stroke="#1b100a" stroke-width="5.8" stroke-linecap="round"/><path d="${vareta}" stroke="#4d352a" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M${n1(corte[0])} ${n1(corte[1])}L${n1(brasa[0])} ${n1(brasa[1])}" stroke="#c9c2b5" stroke-width="3.2" stroke-linecap="round"/>
            <circle cx="${n1(brasa[0])}" cy="${n1(brasa[1])}" r="3.4" fill="#ff8a3a"/>`,
        brasa,
    };
}

export function lavanda(q: number, giro: number, semente: number): Objeto {
    const P = deitado(q, giro), r = semeado(semente), pt = (x: number, y: number, alto = 0) => { const [a, b] = P(x, y, alto); return `${n1(a)} ${n1(b)}`; };
    let hastes = '', flores = '';
    for (let i = 0; i < 9; i++) {
        const v = i - 4, no = v * 2.6, a = v * 0.07 + (r() - 0.5) * 0.04, c = 210 + r() * 50, x2 = -110 + Math.cos(a) * c, y2 = v * 3 + Math.sin(a) * c;
        const meioX = -62 + (x2 + 62) * 0.4, meioY = no + (y2 - no) * 0.3, alto = 5 + (4 - Math.abs(v)) * 2.4;
        hastes += `M${pt(-112, v * 4.4, 3)}Q${pt(-84, no, alto)} ${pt(-62, no, alto)}Q${pt(meioX, meioY, alto)} ${pt(x2, y2, alto * 0.7)}`;
        for (let k = 0; k < 8; k++) {
            const t = 1 - k * 0.05, u = 1 - t, x = u * u * -62 + 2 * u * t * meioX + t * t * x2, y = u * u * no + 2 * u * t * meioY + t * t * y2, s = 5.6 - k * 0.3, lado = k % 2 ? 1 : -1;
            const [fx, fy] = P(x, y, alto * (0.7 + 0.3 * u) + lado * s * 0.5);
            flores += `<circle cx="${n1(fx)}" cy="${n1(fy)}" r="${n1(s)}" fill="${['#8f6fc9', '#6f4daa', '#a88be0'][(i + k) % 3]}" stroke="#1b100a" stroke-width="1.1"/>`;
        }
    }
    const lacoA = P(-62, -14, 4), lacoB = P(-62, 14, 4);
    return {
        vulto: `<path d="M${pt(-118, -12)}L${pt(140, -62)}L${pt(150, 62)}L${pt(-118, 12)}Z"/>`,
        corpo: `<path d="${hastes}" fill="none" stroke="#1b100a" stroke-width="4"/><path d="${hastes}" fill="none" stroke="#6f8a52" stroke-width="2"/>${flores}
            <path d="M${n1(lacoA[0])} ${n1(lacoA[1] - 10)}L${n1(lacoB[0])} ${n1(lacoB[1] + 2)}" stroke="#1b100a" stroke-width="15" stroke-linecap="round"/><path d="M${n1(lacoA[0])} ${n1(lacoA[1] - 10)}L${n1(lacoB[0])} ${n1(lacoB[1] + 2)}" stroke="#cfb078" stroke-width="10.4" stroke-linecap="round"/>
            <path d="M${n1(lacoB[0])} ${n1(lacoB[1])}q-16 6 -20 20M${n1(lacoB[0])} ${n1(lacoB[1])}q4 12 16 16" fill="none" stroke="#1b100a" stroke-width="5" stroke-linecap="round"/><path d="M${n1(lacoB[0])} ${n1(lacoB[1])}q-16 6 -20 20M${n1(lacoB[0])} ${n1(lacoB[1])}q4 12 16 16" fill="none" stroke="#d6b87c" stroke-width="2.4" stroke-linecap="round"/>`,
    };
}

function vaso(rw: number, alt: number, q: number) {
    const rb = n1(rw * 0.66), faixa = n1(rw * 0.3), rq = n1(rw * q * 0.8);
    return `<path d="M${n1(-rw * 0.9)} ${-alt + faixa}L${-rb} 0A${rb} ${n1(rb * q)} 0 0 0 ${rb} 0L${n1(rw * 0.9)} ${-alt + faixa}Z" fill="url(#bc-barro)" ${TRACO}/>
        <path d="M${-rw} ${-alt}V${-alt + faixa}A${rw} ${rq} 0 0 0 ${rw} ${-alt + faixa}V${-alt}A${rw} ${rq} 0 0 1 ${-rw} ${-alt}Z" fill="url(#bc-barro)" ${TRACO}/>
        <ellipse ${elipse(rw, rq, 0, -alt)} fill="#c97a50" ${TRACO}/><ellipse ${elipse(rw * 0.84, rq * 0.84, 0, -alt)} fill="#22140c"/>`;
}

// Samambaia no vaso de barro: as frondes sobem, abrem e caem na ponta.
export function samambaia(q: number, semente: number): Objeto {
    const r = semeado(semente), verdes = ['#2f6a3c', '#3c7d45', '#27583a', '#468a4c'], alt = 80, n = 11;
    const frondes: [number, string][] = [];
    for (let i = 0; i < n; i++) {
        const a = (-84 + (168 * i) / (n - 1) + (r() - 0.5) * 12) * rad, c = 150 + r() * 80, sa = Math.sin(a), ca = Math.cos(a);
        const P0 = [sa * 10, -alt + 2], P1 = [sa * c * 0.42, -alt - c * (0.5 + 0.5 * ca)], P2 = [sa * c * 1.02, -alt - ca * c * 0.72 + c * (0.1 + Math.abs(sa) * 0.42)];
        let foliolos = '';
        for (let t = 0.1; t < 0.985; t += 0.052) {
            const w = 1 - t, x = w * w * P0[0] + 2 * w * t * P1[0] + t * t * P2[0], y = w * w * P0[1] + 2 * w * t * P1[1] + t * t * P2[1];
            const dx = 2 * w * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]), dy = 2 * w * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), rumo = Math.atan2(dy, dx);
            const tam = (30 * Math.sin(Math.PI * Math.pow(t, 0.6)) + 5) * (1 - t * 0.35) * (c / 190);
            for (const lado of [-1, 1]) {
                const b = rumo + lado * 68 * rad, bx = Math.cos(b), by = Math.sin(b), px = -by, py = bx;
                foliolos += `M${n1(x)} ${n1(y)}Q${n1(x + bx * tam * 0.4 + px * tam * 0.2)} ${n1(y + by * tam * 0.4 + py * tam * 0.2)} ${n1(x + bx * tam)} ${n1(y + by * tam)}Q${n1(x + bx * tam * 0.4 - px * tam * 0.2)} ${n1(y + by * tam * 0.4 - py * tam * 0.2)} ${n1(x)} ${n1(y)}Z`;
            }
        }
        frondes.push([Math.abs(sa), `<path d="${foliolos}" fill="${verdes[i % 4]}" stroke="#14210f" stroke-width="1.5" stroke-linejoin="round"/><path d="M${n1(P0[0])} ${n1(P0[1])}Q${n1(P1[0])} ${n1(P1[1])} ${n1(P2[0])} ${n1(P2[1])}" fill="none" stroke="#173016" stroke-width="2.6" stroke-linecap="round"/>`]);
    }
    frondes.sort((a, b) => a[0] - b[0]);
    return { vulto: `<ellipse ${elipse(92, 92 * q, 14, 4)}/>`, corpo: `${vaso(50, alt, q)}${frondes.map((f) => f[1]).join('')}` };
}

export function almofariz(q: number, semente: number): Objeto {
    const r = semeado(semente), boca = 50 * q * 0.85;
    let ervas = '';
    for (let i = 0; i < 12; i++) ervas += `<ellipse ${elipse(3 + r() * 4, 2, -30 + r() * 50, -60 + (r() - 0.5) * boca * 0.9)} fill="${['#5f8a4a', '#86a85e', '#3f6a38'][i % 3]}" stroke="#1b100a" stroke-width=".8"/>`;
    return {
        vulto: `<ellipse ${elipse(64, 64 * q, 10, 3)}/>`,
        corpo: `<path d="M-50 -60C-50 -24 -34 -9 -22 -7L-27 0A27 ${n1(27 * q)} 0 0 0 27 0L22 -7C34 -9 50 -24 50 -60Z" fill="#8f8b84" ${TRACO}/>
            <path d="M-42 -44C-38 -26 -30 -16 -20 -12" fill="none" stroke="#d9d5cc" stroke-width="3.4" stroke-linecap="round" opacity=".6"/>
            <path d="M40 -44C36 -26 28 -16 20 -12" fill="none" stroke="#5a5650" stroke-width="3" stroke-linecap="round" opacity=".6"/>
            <ellipse ${elipse(50, boca, 0, -60)} fill="#a5a199" ${TRACO}/><ellipse ${elipse(41, boca * 0.8, 0, -59)} fill="#4f4c47" stroke="#1b100a" stroke-width="1.6"/>${ervas}
            <path d="M4 -58L62 -118" stroke="#1b100a" stroke-width="21" stroke-linecap="round"/><path d="M4 -58L62 -118" stroke="#aaa69d" stroke-width="15.6" stroke-linecap="round"/>
            <path d="M16 -76L54 -116" stroke="#e6e2d8" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
            <path d="M-41 -59A41 ${n1(boca * 0.8)} 0 0 0 41 -59" fill="none" stroke="#1b100a" stroke-width="1.6"/>`,
    };
}

function folha(c: number, l: number, cor: string, veia: string) {
    let veias = '';
    for (let t = 0.2; t < 0.85; t += 0.16) {
        const alto = l * 0.62 * Math.sin(Math.PI * t);
        veias += `M${n1(c * t)} 0L${n1(c * (t + 0.13))} ${n1(-alto)}M${n1(c * t)} 0L${n1(c * (t + 0.13))} ${n1(alto)}`;
    }
    return `<path d="M0 0C${n1(c * 0.22)} ${n1(-l)} ${n1(c * 0.74)} ${n1(-l * 0.85)} ${c} 0C${n1(c * 0.74)} ${n1(l * 0.85)} ${n1(c * 0.22)} ${n1(l)} 0 0Z" fill="${cor}" ${TRACO}/>
        <path d="M0 0L${n1(c * 0.95)} 0" stroke="${veia}" stroke-width="2" stroke-linecap="round" fill="none"/><path d="${veias}" stroke="${veia}" stroke-width="1.1" stroke-linecap="round" fill="none" opacity=".75"/>`;
}

// As folhas do vaso que fica fora da tela, entrando pelo canto de baixo.
export function folhagem(semente: number): Objeto {
    const r = semeado(semente), verdes = [['#2d6a45', '#8fc49a'], ['#3b8050', '#a6d6a8'], ['#235538', '#7db38c']];
    let f = '';
    for (let i = 0; i < 7; i++) {
        const [cor, veia] = verdes[i % 3], c = 150 + r() * 70;
        f += `<g transform="rotate(${n1(-172 + i * 17 + (r() - 0.5) * 8)}) translate(18 0)">${folha(n1(c), n1(c * 0.23), cor, veia)}</g>`;
    }
    return { vulto: '', corpo: f };
}
