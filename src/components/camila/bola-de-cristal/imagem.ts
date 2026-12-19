import { n1 } from './desenho/tinta';

export const nitidezDaTela = () => Math.min(devicePixelRatio || 1, 2);

/**
 * O que é parado vira uma imagem só, do tamanho em que aparece na tela: soltas na página seriam milhares de
 * peças. Os filtros de pintura só custam aqui, uma vez.
 */
export function emImagem(desenho: string, W: number, H: number, nitidez = nitidezDaTela()): Promise<HTMLCanvasElement> {
    const tela = document.createElement('canvas');

    tela.width = Math.round(W * nitidez);
    tela.height = Math.round(H * nitidez);
    tela.style.width = `${W}px`;
    tela.style.height = `${H}px`;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tela.width}" height="${tela.height}" viewBox="0 0 ${n1(W)} ${n1(H)}" preserveAspectRatio="none">${desenho}</svg>`;
    const imagem = new Image();
    const endereco = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));

    return new Promise((pronto, falhou) => {
        imagem.onload = () => {
            tela.getContext('2d')!.drawImage(imagem, 0, 0);
            URL.revokeObjectURL(endereco);
            pronto(tela);
        };
        imagem.onerror = () => {
            URL.revokeObjectURL(endereco);
            falhou(new Error('o desenho não virou imagem'));
        };
        imagem.src = endereco;
    });
}

/** O mesmo desenho num endereço `blob:`, pra servir de fundo no CSS. Quem pediu solta o endereço. */
export async function emEndereco(desenho: string, W: number, H: number, nitidez?: number): Promise<string> {
    const tela = await emImagem(desenho, W, H, nitidez);

    return new Promise((pronto, falhou) =>
        tela.toBlob((arquivo) => (arquivo ? pronto(URL.createObjectURL(arquivo)) : falhou(new Error('a imagem não saiu')))),
    );
}
