// O que todo desenho da cena usa: as contas e as formas feitas à mão. O cenário é texto de SVG, sem nenhum dado da conta.

export type Ponto = [number, number];

/** Um objeto da mesa, desenhado com o pé em (0, 0). `vulto` é a sombra dele no tampo. */
export type Objeto = { vulto: string; corpo: string; defs?: string };

export const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const n1 = (v: number) => Math.round(v * 10) / 10;
export const n3 = (v: number) => Math.round(v * 1000) / 1000;
export const rad = Math.PI / 180;

// Nada é sorteado a cada visita: a mesma semente dá sempre o mesmo desenho.
export function semeado(semente: number) {
    let s = semente | 0;
    return () => {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function fechada(p: Ponto[]) {
    let d = `M${n1(p[0][0])} ${n1(p[0][1])}`;
    for (let i = 0; i < p.length; i++) {
        const a = p[(i - 1 + p.length) % p.length], b = p[i], c = p[(i + 1) % p.length], e = p[(i + 2) % p.length];
        d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`;
    }
    return `${d}Z`;
}

// Uma mancha fechada e meio torta: cera, pedra, pétala, borrão.
export function bolha(cx: number, cy: number, rx: number, ry: number, torto: number, semente: number, n = 9) {
    const r = semeado(semente), p: Ponto[] = [];
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, k = 1 + (r() - 0.5) * 2 * torto;
        p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    return fechada(p);
}

export function estrela(cx: number, cy: number, R: number, r: number, pontas: number, giro = -90) {
    let d = '';
    for (let i = 0; i < pontas * 2; i++) {
        const a = (giro + (i * 180) / pontas) * rad, q = i % 2 ? r : R;
        d += `${i ? 'L' : 'M'}${n1(cx + Math.cos(a) * q)} ${n1(cy + Math.sin(a) * q)}`;
    }
    return `${d}Z`;
}

export const elipse = (rx: number, ry: number, cx = 0, cy = 0) => `cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}"`;

export const TRACO = 'stroke="#1b100a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
