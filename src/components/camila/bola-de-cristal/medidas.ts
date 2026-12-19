import { lim } from './desenho/tinta';

export type Medidas = {
    W: number;
    H: number;
    /** A altura que sobra acima do rodapé. */
    util: number;
    emPe: boolean;
    /** O diâmetro, o raio e o centro da bola. */
    D: number;
    R: number;
    cx: number;
    cy: number;
    letra: number;
    /** A escala dos objetos da mesa. */
    u: number;
    /** O pé da bola no tampo, a beira de trás da mesa e a altura do olhar de quem está sentado. */
    y0: number;
    yb: number;
    vy: number;
    /** O quanto um círculo no tampo achata na altura do pé da bola. */
    q0: number;
};

/** O degradê do rodapé que passa por cima da mesa. */
const FOLGA_DO_RODAPE = 16;

/** A bola toma uns dois terços da altura na tela deitada e quase a largura toda em pé. */
export function medidasDoPalco(W: number, H: number, rodape: number): Medidas {
    const util = H - Math.max(0, rodape - FOLGA_DO_RODAPE);
    const emPe = H > W * 1.05;
    let D: number;
    let alto: number;

    if (emPe) {
        D = Math.min(W * 0.92, H * 0.6, (util - 16) / 1.36);

        const livre = util - D * 1.15;

        alto = Math.max(Math.min(H * 0.17, livre * 0.6), livre * 0.52);
    } else {
        D = Math.min(W * 0.92, Math.max(H * 0.66, Math.min(330, util)), (util - 20) / 1.14);
        alto = Math.max(8, (util - D * 1.14) * 0.24);
    }

    D = Math.max(200, Math.round(D / 2) * 2);

    const R = D / 2;
    const cx = Math.round(W / 2);
    const cy = Math.round(alto + R);

    return {
        W,
        H,
        util,
        emPe,
        D,
        R,
        cx,
        cy,
        letra: lim(R / 12, 14, 30),
        u: (R / 253) * (emPe ? 1.12 : 1),
        y0: cy + R * 1.2,
        yb: cy + R * 0.62,
        vy: cy - R * 0.3,
        q0: 0.33,
    };
}
