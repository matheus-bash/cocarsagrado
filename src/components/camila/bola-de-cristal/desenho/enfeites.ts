import { n1, rad } from './tinta';

// As peças vivas, movidas só pelo CSS. As referências url(#bc-…) estão nos moldes do palco.

export const CHAMA = '<svg viewBox="0 0 40 68"><path d="M20 2C30 20 37 32 37 46A17 17 0 0 1 3 46C3 32 12 22 20 2Z" fill="#f59a2a" stroke="#a8481a" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 18C26 30 31 38 31 47A11 11 0 0 1 9 47C9 38 15 31 20 18Z" fill="#ffd257"/><path d="M20 36C23 42 25 46 25 50A5 5 0 0 1 15 50C15 46 17.5 42 20 36Z" fill="#fff6d0"/></svg>';
export const FUMO = [
    '<svg viewBox="0 0 60 140"><g fill="none" stroke="url(#bc-fio)" stroke-linecap="round" filter="url(#bc-fumaca)"><path d="M30 138C18 118 44 104 30 84C16 64 46 50 30 26C24 16 30 8 30 2" stroke-width="5"/><path d="M30 138C40 120 20 100 34 80C46 62 22 44 34 20" stroke-width="2.4"/></g></svg>',
    '<svg viewBox="0 0 60 140"><g fill="none" stroke="url(#bc-fio)" stroke-linecap="round" filter="url(#bc-fumaca)"><path d="M30 138C42 116 14 100 30 80C44 62 16 46 28 24C32 14 26 8 30 2" stroke-width="4.4"/><path d="M30 138C22 118 42 102 28 84C18 70 40 52 30 30" stroke-width="2"/></g></svg>',
];
export const BRILHO = '<svg viewBox="-12 -12 24 24"><path d="M0 -11Q1.6 -1.6 11 0Q1.6 1.6 0 11Q-1.6 1.6 -11 0Q-1.6 -1.6 0 -11Z" fill="#fffbe8"/></svg>';
const FIAPO = '<svg viewBox="0 0 520 100" preserveAspectRatio="none"><path d="M24 22Q260 176 496 22" fill="none" stroke="#d9d2ff" stroke-width="15" stroke-linecap="round" opacity=".6" filter="url(#bc-fiapo)"/><path d="M120 62Q262 132 410 56" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".45" filter="url(#bc-fiapo)"/></svg>';

/** A luz do alto, em centésimos do raio: o arco afinado que acompanha o vidro, três estrelas e os grãos que caem. */
export function luzDoAlto() {
    const fio = (r: number, meia: number, gordo: number) => {
        const p = (a: number, raio: number) => `${n1(100 + raio * Math.cos(a * rad))} ${n1(100 + raio * Math.sin(a * rad))}`, corda = r * Math.sin(meia * rad), fundo = r * (1 - Math.cos(meia * rad)) - gordo;
        return `M${p(-90 - meia, r)}A${r} ${r} 0 0 1 ${p(-90 + meia, r)}A${n1((corda * corda + fundo * fundo) / (2 * fundo))} ${n1((corda * corda + fundo * fundo) / (2 * fundo))} 0 0 0 ${p(-90 - meia, r)}Z`;
    };
    const noVidro = (a: number, r: number) => `left:${n1(50 + 50 * r * Math.cos(a * rad))}%;top:${n1(50 + 50 * r * Math.sin(a * rad))}%`;
    const estrelas = [[-111, 0.87, 0.026, -1.2], [-91, 0.845, 0.046, 0], [-72, 0.875, 0.032, -2.6]];
    const graos = [[-104, 0.86, 0, 0.9], [-97, 0.83, -2.3, -0.8], [-84, 0.84, -4.1, 1.1], [-77, 0.87, -5.6, -0.6], [-90, 0.8, -3.2, 0.4]];
    return `<i class="bc-lume-clarao"></i>
        <i class="bc-lume-arco"><svg viewBox="0 0 200 100"><defs><linearGradient id="bc-ouro-do-arco" x1="0" x2="1"><stop offset="0" stop-color="#ffdf9a" stop-opacity="0"/><stop offset=".3" stop-color="#ffe9b8" stop-opacity=".8"/><stop offset=".5" stop-color="#fffdf2"/><stop offset=".7" stop-color="#ffe9b8" stop-opacity=".8"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></linearGradient><filter id="bc-arco-luz" x="-20%" y="-80%" width="140%" height="320%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>
            <path d="${fio(95, 40, 4.4)}" fill="#ffd98c" opacity=".75" filter="url(#bc-arco-luz)"/><path d="${fio(95, 38, 1.9)}" fill="url(#bc-ouro-do-arco)"/></svg></i>
        ${estrelas.map(([a, r, tam, atraso]) => `<i class="bc-lume-estrela" style="${noVidro(a, r)};--t:${tam};animation-delay:${atraso}s">${BRILHO}</i>`).join('')}
        ${graos.map(([a, r, atraso, vai]) => `<i class="bc-lume-grao" style="${noVidro(a, r)};--vai:${vai}em;animation-delay:${atraso}s"></i>`).join('')}`;
}

/** O que se mexe no vidro: uma faísca e o fiapo de névoa na beirada. */
export function vivosDoVidro(R: number) {
    return `<i class="bc-fiapo">${FIAPO}</i>
        <div class="bc-ponto" style="left:${n1(Math.cos(214 * rad) * R * 0.87)}px;top:${n1(Math.sin(214 * rad) * R * 0.87)}px;--t:${n1(Math.max(16, R * 0.1))}px"><i class="bc-brilho" style="animation-delay:-2.6s">${BRILHO}</i></div>`;
}
