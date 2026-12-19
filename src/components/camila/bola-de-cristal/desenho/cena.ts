import type { Medidas } from '../medidas';
import { BRILHO, CHAMA, FUMO } from './enfeites';
import { anis, cartas, circuloDeGiz, laranja, madeira, petalas } from './mesa';
import { almofariz, drusa, folhagem, incenso, lavanda, pedrinhas, peneira, rolha, samambaia, tinteiro, vela } from './objetos';
import { elipse, lim, n1, n3, TRACO, type Objeto, type Ponto } from './tinta';
import { GLOBO, pedestal } from './vidro';

type Chato = Objeto & { x: number; y: number; g: number; e: number };
type EmPe = Objeto & { x: number; y: number; s: number; espelho: boolean };
type Vela = EmPe & { chama: Ponto };

/** O tampo (desenhado de cima, deitado em perspectiva na hora de montar a imagem) e os objetos. */
export function cena(m: Medidas) {
    const { W, H, util, cx, cy, R, emPe, u, y0, yb, vy, q0 } = m, zl = cx - R;
    const sDe = (y: number) => (y - vy) / (y0 - vy), qDe = (y: number) => q0 * sDe(y), Z0 = (y0 - vy) / q0;
    const V = (k: number) => yb + (util - yb) * k, E = (k: number) => zl * k, D = (k: number) => W - zl * k, X = (k: number) => W * k;

    // O tampo visto de cima. "Xm" é a meia largura e "Zf" o fundo: é com eles que a imagem deita depois.
    const borda = 30, Xm = Math.max(cx, W - cx) / sDe(yb) + borda, Zf = Z0 / sDe(yb) + borda, Zn = Z0 / sDe(H) - borda, TW = Xm * 2, TH = Zf - Zn;
    const noTampo = (x: number, y: number): Ponto => { const s = sDe(y); return [(x - cx) / s + Xm, Zf - Z0 / s]; };
    const chatos: Chato[] = [];
    const c = (o: Objeto, x: number, y: number, giro = 0, escala = 1) => { const [tx, ty] = noTampo(x, y); chatos.push({ ...o, x: tx, y: ty, g: giro, e: escala * u }); };
    const chato = (i: Chato, dentro: string, dx = 0, dy = 0) => `<g transform="translate(${n1(i.x + dx)} ${n1(i.y + dy)}) rotate(${i.g}) scale(${n3(i.e)})">${dentro}</g>`;

    // Os objetos em pé: quanto mais perto de quem olha (mais embaixo na tela), maiores.
    const itens: EmPe[] = [];
    const p = <T extends Objeto>(feito: (q: number) => T, x: number, y: number, escala = 1, espelho = false) => { const i = { ...feito(qDe(y)), x, y, s: sDe(y) * u * escala, espelho }; itens.push(i); return i; };
    const noLugar = (i: EmPe, dentro: string, dx = 0, dy = 0) => `<g transform="translate(${n1(i.x + dx)} ${n1(i.y + dy)}) scale(${n3(i.espelho ? -i.s : i.s)} ${n3(i.s)})">${dentro}</g>`;
    const noMundo = (i: EmPe, [px, py]: Ponto): Ponto => [i.x + px * i.s * (i.espelho ? -1 : 1), i.y + py * i.s];
    const escura = ['#4a2d52', '#6a4474', '#33203a'], clara = ['#f1e4c6', '#fbf3dd', '#d6c399'];
    let velaA: Vela, velaB: Vela | null = null, inc: EmPe & { brasa: Ponto }, pedras: EmPe & { brilhos: Ponto[] }, tinta: (EmPe & { brilho: Ponto }) | null = null;

    if (emPe) {
        velaA = p((q) => vela(q, 3, clara, 76), X(0.11), V(0.5), 0.95);
        pedras = p((q) => drusa(q, 5), X(0.87), V(0.42), 0.86, true);
        inc = p((q) => incenso(q), X(0.74), V(0.92), 0.54);
        p((q) => pedrinhas(q, 8), X(0.47), V(1.0), 0.6);
        c(cartas(), X(0.3), V(0.8), -8, 0.66);
        c(petalas(15), X(0.62), V(0.62), 10, 0.6);
    } else {
        p((q) => samambaia(q, 11), E(0.08), V(0.08), 1.2);
        velaA = p((q) => vela(q, 3, clara, 100), E(0.62), V(0.3), 1.04);
        p((q) => almofariz(q, 6), E(0.27), V(0.4), 0.9);
        p((q) => lavanda(q, 24, 4), E(0.8), V(0.62), 0.7);
        pedras = p((q) => drusa(q, 5), E(0.13), V(0.98), 0.74);
        p((q) => pedrinhas(q, 8), cx - R * 0.86, V(1.0), 0.8);
        tinta = p((q) => tinteiro(q), D(0.47), V(0.3), 0.96);
        p((q) => rolha(q), D(0.26), V(0.37), 1);
        inc = p((q) => incenso(q), D(0.86), V(0.56), 0.84);
        velaB = p((q) => vela(q, 9, escura, 56), D(0.2), V(0.62), 0.9);
        p((q) => peneira(q, 7), D(0.6), V(0.98), 0.9);
        itens.push({ ...folhagem(13), x: W + 34 * u, y: util + 86 * u, s: 1.24 * u, espelho: false });
        c(cartas(), E(0.6), V(0.9), 4, 0.62);
        c(petalas(15), cx + R * 0.5, V(1.02), 4, 0.7);
        c(laranja(), D(0.52), V(0.62), 0, 0.6);
        c(anis(), D(0.36), V(0.75), 20, 0.5);
    }
    itens.sort((a, b) => a.y - b.y);

    const centro = noTampo(cx, y0);
    const tampo = `<defs>
            <filter id="bc-veio" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.0018 0.17" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .12  0 0 0 0 .06  0 0 0 0 .02  .8 0 0 0 -.35"/></filter>
            <filter id="bc-veio-claro" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.0045 0.14" numOctaves="3" seed="21"/><feColorMatrix values="0 0 0 0 .8  0 0 0 0 .52  0 0 0 0 .3  0 1.3 0 0 -.56"/></filter>
            <filter id="bc-mao" filterUnits="userSpaceOnUse" x="-30" y="-30" width="${n1(TW + 60)}" height="${n1(TH + 60)}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="3" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="${n1(3.4 * Math.max(u, 0.7))}" xChannelSelector="R" yChannelSelector="G"/></filter>
            <filter id="bc-giz" filterUnits="userSpaceOnUse" x="-30" y="-30" width="${n1(TW + 60)}" height="${n1(TH + 60)}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11" result="po"/><feColorMatrix in="po" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.9" result="falhas"/><feComposite in="SourceGraphic" in2="falhas" operator="in"/></filter>
            <filter id="bc-sombra" filterUnits="userSpaceOnUse" x="-30" y="-30" width="${n1(TW + 60)}" height="${n1(TH + 60)}"><feGaussianBlur stdDeviation="${n1(6 * u)}"/></filter>
            <pattern id="bc-trama" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#243257"/><path d="M0 6L6 0L12 6L6 12Z" fill="none" stroke="#3f558c" stroke-width="1.2"/></pattern>
        </defs>
        <g filter="url(#bc-mao)"><g transform="matrix(0 1 1 0 0 0)">${madeira(TH, TW, 2, lim(R * 0.6, 90, 230))}</g>
            ${circuloDeGiz(centro[0], centro[1], R * 1.06, u)}
            <g filter="url(#bc-sombra)" fill="#070302" opacity=".5">${chatos.map((i) => chato(i, i.vulto, 3 * u, -5 * u)).join('')}</g>
            ${chatos.map((i) => chato(i, i.corpo)).join('')}
        </g>`;

    const pe = pedestal(cx, cy, R, q0);
    const chamas = [velaA, velaB].filter((v) => v !== null).map((v) => ({ lugar: noMundo(v, v.chama), pe: [v.x, v.y], t: 31 * v.s, q: qDe(v.y) }));
    const atras = itens.filter((i) => i.y < y0), adiante = itens.filter((i) => i.y >= y0);
    const frente = `<defs>
            ${itens.map((i) => i.defs || '').join('')}
            <filter id="bc-mao" filterUnits="userSpaceOnUse" x="-30" y="-30" width="${W + 60}" height="${H + 60}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="3" result="r"/><feDisplacementMap in="SourceGraphic" in2="r" scale="${n1(3.2 * Math.max(u, 0.7))}" xChannelSelector="R" yChannelSelector="G"/></filter>
            <filter id="bc-sombra" filterUnits="userSpaceOnUse" x="-30" y="-30" width="${W + 60}" height="${H + 60}"><feGaussianBlur stdDeviation="${n1(6 * u)}"/></filter>
            <radialGradient id="bc-latao" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f3d98f"/><stop offset=".55" stop-color="#c79a3f"/><stop offset="1" stop-color="#8a6322"/></radialGradient>
            <linearGradient id="bc-bronze" gradientUnits="userSpaceOnUse" x1="${n1(cx - R * 0.62)}" y1="0" x2="${n1(cx + R * 0.62)}" y2="0"><stop offset="0" stop-color="#6f4c1a"/><stop offset=".2" stop-color="#c79a3f"/><stop offset=".4" stop-color="#f6e3a4"/><stop offset=".54" stop-color="#d2a548"/><stop offset=".82" stop-color="#8a6322"/><stop offset="1" stop-color="#5c3f14"/></linearGradient>
            <linearGradient id="bc-barro" x1="0" x2="1"><stop offset="0" stop-color="#8f4a2a"/><stop offset=".3" stop-color="#c97a50"/><stop offset=".62" stop-color="#b3613a"/><stop offset="1" stop-color="#7a3d22"/></linearGradient>
            <radialGradient id="bc-luz"><stop offset="0" stop-color="#ffc878" stop-opacity=".5"/><stop offset=".45" stop-color="#ffb060" stop-opacity=".17"/><stop offset="1" stop-color="#ffa040" stop-opacity="0"/></radialGradient>
            <radialGradient id="bc-poca"><stop offset="0" stop-color="#8f7dff" stop-opacity=".42"/><stop offset=".5" stop-color="#7a66f0" stop-opacity=".16"/><stop offset="1" stop-color="#7a66f0" stop-opacity="0"/></radialGradient>
            <radialGradient id="bc-halo"><stop offset=".64" stop-color="#8274ff" stop-opacity="0"/><stop offset=".67" stop-color="#8274ff" stop-opacity=".42"/><stop offset=".8" stop-color="#6c5cf0" stop-opacity=".14"/><stop offset="1" stop-color="#6c5cf0" stop-opacity="0"/></radialGradient>
            <radialGradient id="bc-globo" cx=".5" cy=".46" r=".5">${GLOBO}</radialGradient>
            <linearGradient id="bc-fundo-da-mesa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0503" stop-opacity=".66"/><stop offset="1" stop-color="#0b0503" stop-opacity="0"/></linearGradient>
        </defs>
        <rect x="0" y="${n1(yb)}" width="${W}" height="${n1(R * 0.5)}" fill="url(#bc-fundo-da-mesa)"/>
        <ellipse ${elipse(R * 1.9, R * 1.9 * q0, cx, y0 + R * 0.04)} fill="url(#bc-poca)"/>
        ${chamas.map(({ pe: [x, y], t, q }) => `<ellipse ${elipse(t * 8, t * 8 * q * 1.2, x, y)} fill="url(#bc-luz)"/>`).join('')}
        <g filter="url(#bc-mao)">
            <path d="M-10 ${n1(yb)}H${W + 10}" stroke="#150b06" stroke-width="${n1(Math.max(3, 4.4 * u))}"/><path d="M-10 ${n1(yb + 3.4 * u)}H${W + 10}" stroke="#a06b40" stroke-width="${n1(Math.max(1, 1.4 * u))}" opacity=".5"/>
            <g filter="url(#bc-sombra)" fill="#070302" opacity=".5">${itens.map((i) => noLugar(i, i.vulto, 5 * u, 2 * u)).join('')}${pe.sombra}</g>
            ${atras.map((i) => noLugar(i, i.corpo)).join('')}
            ${pe.tras}
        </g>
        ${chamas.map(({ lugar: [x, y], t }) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(t * 7)}" fill="url(#bc-luz)"/>`).join('')}
        <circle cx="${cx}" cy="${cy}" r="${n1(R * 1.5)}" fill="url(#bc-halo)"/>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#bc-globo)" stroke="#0d0716" stroke-width="${n1(Math.max(2.6, R * 0.012))}"/>
        <g filter="url(#bc-mao)">${pe.frente}${adiante.map((i) => noLugar(i, i.corpo)).join('')}</g>`;
    // Só pega onde já há mesa e objeto: em volta é céu.
    const acabamento = `<defs>
            <filter id="bc-pintura" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
                <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="3" seed="5" result="a"/><feColorMatrix in="a" values="0 0 0 0 .06  0 0 0 0 .03  0 0 0 0 .01  0 0 1.1 0 -.46" result="mancha"/>
                <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="9" result="b"/><feColorMatrix in="b" values="0 0 0 0 1  0 0 0 0 .94  0 0 0 0 .82  0 0 0 .26 -.07" result="grao"/>
                <feMerge><feMergeNode in="mancha"/><feMergeNode in="grao"/></feMerge>
            </filter>
            <radialGradient id="bc-escuro" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${n1(cy + R * 0.3)}" r="${n1(Math.hypot(W, H) * 0.64)}"><stop offset=".42" stop-color="#07030f" stop-opacity="0"/><stop offset="1" stop-color="#07030f" stop-opacity=".8"/></radialGradient>
        </defs>
        <rect width="${W}" height="${H}" filter="url(#bc-pintura)"/>
        <rect width="${W}" height="${H}" fill="url(#bc-escuro)"/>`;

    let enfeites = '';
    const ponto = ([x, y]: Ponto, t: number, dentro: string) => { enfeites += `<div class="bc-ponto" style="left:${n1(x)}px;top:${n1(y)}px;--t:${n1(t)}px">${dentro}</div>`; };
    chamas.forEach(({ lugar, t }, i) => ponto(lugar, t, `<i class="bc-clarao" style="animation-delay:${-i * 1.3}s"></i><i class="bc-chama" style="animation-delay:${-i * 0.9}s">${CHAMA}</i>`));
    ponto(noMundo(inc, inc.brasa), 34 * inc.s, `${[0, 1, 2].map((k) => `<i class="bc-fumo" style="animation-delay:${-k * 2.4}s">${FUMO[k % 2]}</i>`).join('')}<i class="bc-brasa"></i>`);
    const brilhos: [Ponto, number][] = pedras.brilhos.map((b) => [noMundo(pedras, b), 26 * pedras.s]);
    if (tinta) brilhos.push([noMundo(tinta, tinta.brilho), 20 * tinta.s]);
    brilhos.push([[cx - R * 0.3, cy + R * 1.04], Math.max(14, R * 0.1)]);
    brilhos.forEach(([lugar, t], i) => ponto(lugar, t, `<i class="bc-brilho" style="animation-delay:${n1(-i * 1.9)}s">${BRILHO}</i>`));

    return { tampo: { svg: tampo, w: TW, h: TH, Xm, Zf, Z0, sDe, sMax: sDe(H) }, frente, acabamento, enfeites };
}
