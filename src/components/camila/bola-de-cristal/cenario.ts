import { cena } from './desenho/cena';
import { luzDoAlto, vivosDoVidro } from './desenho/enfeites';
import { vidro } from './desenho/vidro';
import { emEndereco, emImagem, nitidezDaTela } from './imagem';
import type { Medidas } from './medidas';

type Tampo = ReturnType<typeof cena>['tampo'];

/**
 * O tampo foi desenhado de cima. Aqui ele deita: cada linha da tela pega a faixa do tampo que está naquela
 * distância, mais larga e mais fina quanto mais longe. É o que faz a mesa fugir pra o fundo.
 */
function deitar(tela: HTMLCanvasElement, imagem: HTMLCanvasElement, t: Tampo, m: Medidas, escala: number) {
    const ctx = tela.getContext('2d')!;
    const n = tela.width / m.W;

    ctx.imageSmoothingQuality = 'high';

    for (let j = Math.floor(m.yb * n); j < tela.height; j++) {
        const s = t.sDe((j + 0.5) / n);
        const Z = t.Z0 / s;
        const fatia = Math.max(1, (t.Z0 / (s * s * (m.y0 - m.vy)) / n) * escala);

        ctx.drawImage(imagem, (t.Xm - m.cx / s) * escala, (t.Zf - Z) * escala - fatia / 2, (m.W / s) * escala, fatia, 0, j, tela.width, 1);
    }
}

/** Pinta a mesa, os objetos e o vidro. Devolve quem refaz tudo quando a tela muda de tamanho. */
export function ligarCenario(palco: HTMLElement) {
    const peca = (classe: string) => palco.querySelector<HTMLElement>(`.${classe}`)!;
    let pedido = 0;
    let vidroPronto = '';

    peca('bc-lume').innerHTML = luzDoAlto();

    return async function desenhar(m: Medidas) {
        const vez = ++pedido;
        const c = cena(m);
        const escala = Math.min(nitidezDaTela() * c.tampo.sMax * 0.85, Math.sqrt(4.4e6 / (c.tampo.w * c.tampo.h)));

        try {
            const [tela, tampo, frente, acabamento, vidroNovo] = await Promise.all([
                emImagem('', m.W, m.H),
                emImagem(c.tampo.svg, c.tampo.w, c.tampo.h, escala),
                emImagem(c.frente, m.W, m.H),
                emImagem(c.acabamento, m.W, m.H),
                emEndereco(vidro(m.R), m.D, m.D),
            ]);

            // A janela mudou de novo enquanto a imagem se fazia: vale o desenho mais novo.
            if (vez !== pedido) return URL.revokeObjectURL(vidroNovo);

            const ctx = tela.getContext('2d')!;

            deitar(tela, tampo, c.tampo, m, escala);
            ctx.drawImage(frente, 0, 0);
            ctx.globalCompositeOperation = 'source-atop';
            ctx.drawImage(acabamento, 0, 0);

            peca('bc-cena').replaceChildren(tela);
            peca('bc-enfeites').innerHTML = c.enfeites;
            peca('bc-vivos').innerHTML = vivosDoVidro(m.R);
            peca('bc-vidro').style.backgroundImage = `url(${vidroNovo})`;
            if (vidroPronto) URL.revokeObjectURL(vidroPronto);
            vidroPronto = vidroNovo;
        } catch {
            // Sem a imagem, ficam o céu e a fumaça.
        }
    };
}
