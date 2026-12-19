import { glifos } from './objetos';
import { bolha, estrela, lim, n1, n3, rad, semeado, TRACO, type Objeto } from './tinta';

// O que é chato fica no próprio tampo, desenhado de cima: a perspectiva da mesa deita junto.
function carta(deFrente: boolean) {
    const forma = '<rect x="-46" y="-75" width="92" height="150" rx="9"';
    if (!deFrente) {
        return `${forma} fill="#1c2745" ${TRACO}/><rect x="-38" y="-67" width="76" height="134" rx="5" fill="url(#bc-trama)" stroke="#d1aa55" stroke-width="2"/>
            <circle r="21" fill="#1c2745" stroke="#d1aa55" stroke-width="2"/><path d="${estrela(0, 0, 15, 6, 8)}" fill="#d1aa55"/>
            <path d="${estrela(0, -48, 6, 2.4, 4)}${estrela(0, 48, 6, 2.4, 4)}" fill="#d1aa55"/>`;
    }
    return `${forma} fill="#f0e2bf" ${TRACO}/><rect x="-38" y="-67" width="76" height="134" rx="4" fill="none" stroke="#33210f" stroke-width="1.6"/>
        <path d="${estrela(0, -16, 27, 10, 8)}" fill="#dba33c" stroke="#33210f" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="${estrela(-24, -48, 6, 2.2, 4)}${estrela(25, -50, 5, 2, 4)}${estrela(-27, 8, 4.5, 1.8, 4)}${estrela(27, 10, 5, 2, 4)}" fill="#33210f"/>
        <path d="M-29 32q7 -6 14.5 0t14.5 0t14.5 0t14.5 0M-29 42q7 -6 14.5 0t14.5 0t14.5 0t14.5 0" fill="none" stroke="#3f6f8c" stroke-width="2" stroke-linecap="round"/>
        <path d="M-16 57h32" stroke="#33210f" stroke-width="2.2" stroke-linecap="round"/>`;
}

// O monte do baralho (com a espessura virada pra quem olha) e três cartas puxadas dele.
export function cartas(): Objeto {
    const sombra = '<rect x="-46" y="-75" width="92" height="150" rx="9"';
    const giros: [number, boolean, number, number][] = [[-34, false, -70, 40], [-8, false, 10, 64], [22, true, 96, 44]];
    let monte = '';
    for (let k = 5; k >= 0; k--) monte += `<g transform="translate(${n1(-150 + k * 0.8)} ${n1(-20 + k * 4.6)}) rotate(-16)">${k ? `${sombra} fill="${k % 2 ? '#e9dcc0' : '#c9b88f'}" stroke="#1b100a" stroke-width="1.6"/>` : carta(false)}</g>`;
    return {
        vulto: `<g transform="translate(-146 -4) rotate(-16)">${sombra}/></g>${giros.map(([g, , x, y]) => `<g transform="translate(${x} ${y}) rotate(${g})">${sombra}/></g>`).join('')}`,
        corpo: `${monte}${giros.map(([g, frente, x, y]) => `<g transform="translate(${x} ${y}) rotate(${g})">${carta(frente)}</g>`).join('')}`,
    };
}

export function anis(): Objeto {
    let p = '';
    for (let i = 0; i < 8; i++) p += `<g transform="rotate(${i * 45})"><path d="M5 0C12 -10 27 -9 32 0C27 9 12 10 5 0Z" fill="#6f3f22" ${TRACO}/><ellipse cx="19" cy="0" rx="6.4" ry="3.2" fill="#c98b4c" stroke="#3a1f10" stroke-width="1"/></g>`;
    return { vulto: '<circle r="31"/>', corpo: `${p}<circle r="5" fill="#4a2814" ${TRACO}/>` };
}

export function laranja(): Objeto {
    let gomos = '';
    for (let i = 0; i < 9; i++) {
        const a = (i * 40 + 5) * rad, b = (i * 40 + 35) * rad;
        gomos += `<path d="M${n1(Math.cos((i * 40 + 20) * rad) * 4)} ${n1(Math.sin((i * 40 + 20) * rad) * 4)}L${n1(Math.cos(a) * 24)} ${n1(Math.sin(a) * 24)}A24 24 0 0 1 ${n1(Math.cos(b) * 24)} ${n1(Math.sin(b) * 24)}Z" fill="#f4b955" stroke="#c9741c" stroke-width="1.1" stroke-linejoin="round"/>`;
    }
    return { vulto: '<circle r="32"/>', corpo: `<circle r="31" fill="#d8781d" ${TRACO}/><circle r="27" fill="#fbe6ae"/>${gomos}<path d="M-18 -14A24 24 0 0 1 -4 -23" fill="none" stroke="#fff6d6" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>` };
}

export function petalas(semente: number): Objeto {
    const r = semeado(semente), cores = ['#b8324a', '#d6607a', '#9c2440'];
    let p = '';
    for (let i = 0; i < 9; i++) p += `<path d="${bolha(-90 + r() * 180, -50 + r() * 100, 7 + r() * 5, 5 + r() * 4, 0.25, semente + i, 7)}" fill="${cores[i % 3]}" stroke="#1b100a" stroke-width="1.5"/>`;
    return { vulto: '', corpo: p };
}

function luaDeGiz(fase: number) {
    const c = 'fill="#efe4cb" stroke="none"';
    if (fase === 0) return '<circle r="10"/><circle r="6.4"/>';
    if (fase === 2) return '<circle r="10"/><circle r="2" fill="#efe4cb"/>';
    return `<path d="M0 -10A10 10 0 1 1 0 10A6.5 10 0 1 0 0 -10Z" ${c} transform="scale(${fase === 1 ? 1 : -1} 1)"/>`;
}

// O círculo riscado a giz em volta do pé da bola.
export function circuloDeGiz(cx: number, cy: number, raio: number, u: number) {
    const faixa = lim(raio * 0.15, 30 * u, 82 * u), dentro = raio - faixa, meio = raio - faixa / 2, k = faixa / 46;
    const quantos = Math.max(12, Math.round((2 * Math.PI * meio) / (faixa * 1.7) / 4) * 4);
    let d = `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(raio)}"/><circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(dentro)}"/>
        <circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(dentro - 8 * u)}" stroke-width="${n1(1.4 * u)}"/>
        <circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(raio + 10 * u)}" stroke-width="${n1(3.6 * u)}" stroke-dasharray="0.1 ${n1(13 * u)}"/>`;
    for (let i = 0; i < quantos; i++) {
        const a = (i / quantos) * Math.PI * 2 - Math.PI / 2 + Math.PI / quantos, x = cx + Math.cos(a) * meio, y = cy + Math.sin(a) * meio, giro = a / rad + 90;
        const lugar = `transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(giro)}) scale(${n3(k)})" stroke-width="${n1((3.3 * u) / k)}"`;
        d += i % 4 === 0 ? `<g ${lugar}>${luaDeGiz((i / 4) % 4)}</g>` : `<path d="${glifos[(i * 5 + 3) % glifos.length]}" ${lugar}/>`;
    }
    return `<g fill="none" stroke="#efe4cb" stroke-width="${n1(3.3 * u)}" stroke-linecap="round" stroke-linejoin="round" opacity=".88" filter="url(#bc-giz)">${d}</g>`;
}

// As tábuas correm pra o fundo: a madeira é desenhada deitada e virada de lado.
export function madeira(WW: number, H: number, semente: number, alt: number) {
    const r = semeado(semente), tons = ['#6b442a', '#754a2d', '#633e26', '#7b5032', '#6e472c'];
    let tabuas = '', juntas = '', nos = '', veios = '', y = -alt * 0.4, i = 0;
    while (y < H + 30) {
        const h = alt * (0.85 + r() * 0.3);
        tabuas += `<rect x="-30" y="${n1(y)}" width="${n1(WW + 60)}" height="${n1(h + 1)}" fill="${tons[i % 5]}"/>`;
        juntas += `M-30 ${n1(y + h)}H${n1(WW + 30)}`;
        for (let x = WW * (0.1 + r() * 0.5); x < WW; x += WW * (0.45 + r() * 0.5)) juntas += `M${n1(x)} ${n1(y)}V${n1(y + h)}`;
        for (let v = 0, quantos = 5 + Math.floor(r() * 4); v < quantos; v++) {
            let x = -30 + r() * WW * 0.5, vy = y + h * (0.08 + r() * 0.84);
            const ate = x + WW * (0.25 + r() * 0.8);
            veios += `M${n1(x)} ${n1(vy)}`;
            while (x < ate) {
                const passo = 70 + r() * 110, novo = lim(vy + (r() - 0.5) * 7, y + 5, y + h - 5);
                veios += `Q${n1(x + passo / 2)} ${n1(vy + (r() - 0.5) * 9)} ${n1(x + passo)} ${n1(novo)}`;
                x += passo;
                vy = novo;
            }
        }
        if (r() < 0.7) {
            const nx = r() * WW, ny = y + h * (0.3 + r() * 0.4), q = 9 + r() * 10;
            nos += `<g transform="translate(${n1(nx)} ${n1(ny)})"><ellipse rx="${n1(q * 2.6)}" ry="${n1(q * 1.2)}" fill="none" stroke="#2b170c" stroke-width="1.6" opacity=".5"/><ellipse rx="${n1(q * 1.8)}" ry="${n1(q * 0.85)}" fill="none" stroke="#2b170c" stroke-width="1.8" opacity=".6"/><ellipse rx="${n1(q)}" ry="${n1(q * 0.55)}" fill="#2b170c" opacity=".8"/></g>`;
        }
        y += h;
        i++;
    }
    return `${tabuas}<rect x="-30" y="-30" width="${n1(WW + 60)}" height="${n1(H + 60)}" filter="url(#bc-veio)"/><rect x="-30" y="-30" width="${n1(WW + 60)}" height="${n1(H + 60)}" filter="url(#bc-veio-claro)"/><path d="${veios}" fill="none" stroke="#2b170c" stroke-width="1.5" stroke-linecap="round" opacity=".34"/>${nos}
        <path d="${juntas}" stroke="#150b06" stroke-width="3.4" fill="none"/><path d="${juntas}" transform="translate(0 2.6)" stroke="#a06b40" stroke-width="1" opacity=".32" fill="none"/>`;
}
