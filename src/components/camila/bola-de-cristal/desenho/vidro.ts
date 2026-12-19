import { elipse, n1, rad, TRACO } from './tinta';

// O pé de metal e o vidro da bola.

export function pedestal(cx: number, cy: number, R: number, q: number) {
    const X = (v: number) => n1(cx + v * R), Y = (v: number) => n1(cy + v * R), k = (v: number) => n1(v * R), fino = n1(Math.max(1.4, R * 0.007)), luz = n1(Math.max(2, R * 0.012));
    const perfil = (s: number) => `M${X(-0.53 * s)} ${Y(0.86)}C${X(-0.5 * s)} ${Y(0.97)} ${X(-0.3 * s)} ${Y(1)} ${X(-0.11 * s)} ${Y(1.025)}C${X(-0.1 * s)} ${Y(1.04)} ${X(-0.165 * s)} ${Y(1.045)} ${X(-0.165 * s)} ${Y(1.065)}C${X(-0.165 * s)} ${Y(1.085)} ${X(-0.1 * s)} ${Y(1.085)} ${X(-0.1 * s)} ${Y(1.1)}C${X(-0.11 * s)} ${Y(1.13)} ${X(-0.21 * s)} ${Y(1.13)} ${X(-0.26 * s)} ${Y(1.155)}`;
    const pe = 0.26 * q;
    // Um degrau redondo: a borda de frente e o tampo.
    const degrau = (r: number, y: number, alt: number) => `<path d="M${X(-r)} ${Y(y)}A${k(r)} ${k(r * q)} 0 0 0 ${X(r)} ${Y(y)}V${Y(y + alt)}A${k(r)} ${k(r * q)} 0 0 1 ${X(-r)} ${Y(y + alt)}Z" fill="#7a5620" ${TRACO}/>
        <path d="M${X(-r * 0.7)} ${Y(y + alt * 0.5 + r * q * 0.72)}A${k(r)} ${k(r * q)} 0 0 0 ${X(-r * 0.2)} ${Y(y + alt * 0.5 + r * q * 0.98)}" fill="none" stroke="#e9c877" stroke-width="${luz}" stroke-linecap="round" opacity=".6"/>
        <ellipse ${elipse(R * r, R * r * q, cx, cy + R * y)} fill="url(#bc-bronze)" ${TRACO}/>`;
    const bolinha = (x: number, y: number) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${k(0.042)}" fill="#6a4a1a" ${TRACO}/>`;
    let contas = '';
    for (let i = -4; i <= 4; i++) { const x = i * 0.105; contas += `<circle cx="${X(x)}" cy="${Y(0.86 + 0.16 * Math.sqrt(1 - (x / 0.53) ** 2))}" r="${k(0.013)}" fill="#fff3c8" opacity=".75"/>`; }
    const garra = (s: number) => `<path d="M${X(-0.535 * s)} ${Y(0.875)}C${X(-0.62 * s)} ${Y(0.82)} ${X(-0.63 * s)} ${Y(0.74)} ${X(-0.6 * s)} ${Y(0.67)}C${X(-0.55 * s)} ${Y(0.72)} ${X(-0.5 * s)} ${Y(0.78)} ${X(-0.465 * s)} ${Y(0.85)}Z" fill="url(#bc-bronze)" ${TRACO}/>`;
    return {
        sombra: `<ellipse ${elipse(R * 0.86, R * 0.86 * q, cx + R * 0.08, cy + R * 1.26)}/>`,
        tras: `${bolinha(-0.44, 1.325)}${bolinha(0.44, 1.325)}${bolinha(0, 1.41)}
            ${degrau(0.58, 1.2, 0.04)}
            <ellipse ${elipse(R * 0.51, R * 0.51 * q, cx, cy + R * 1.2)} fill="none" stroke="#5e3f17" stroke-width="${n1(Math.max(2.4, R * 0.014))}" stroke-dasharray="0.1 ${n1(Math.max(7, R * 0.045))}" stroke-linecap="round" opacity=".8"/>
            ${degrau(0.43, 1.16, 0.03)}
            <ellipse ${elipse(R * 0.36, R * 0.36 * q, cx, cy + R * 1.16)} fill="none" stroke="#5e3f17" stroke-width="${fino}" opacity=".75"/>
            <path d="${perfil(1)}A${k(0.26)} ${k(pe)} 0 0 0 ${X(0)} ${Y(1.155 + pe)}V${Y(0.86)}Z" fill="url(#bc-bronze)"/><path d="${perfil(-1)}A${k(0.26)} ${k(pe)} 0 0 1 ${X(0)} ${Y(1.155 + pe)}V${Y(0.86)}Z" fill="url(#bc-bronze)"/>
            <path d="${perfil(1)}A${k(0.26)} ${k(pe)} 0 0 0 ${X(0.26)} ${Y(1.155)}" fill="none" ${TRACO}/><path d="${perfil(-1)}" fill="none" ${TRACO}/>
            <path d="M${X(-0.165)} ${Y(1.065)}Q${X(0)} ${Y(1.085)} ${X(0.165)} ${Y(1.065)}M${X(-0.1)} ${Y(1.1)}Q${X(0)} ${Y(1.115)} ${X(0.1)} ${Y(1.1)}M${X(-0.11)} ${Y(1.03)}Q${X(0)} ${Y(1.045)} ${X(0.11)} ${Y(1.03)}" fill="none" stroke="#5e3f17" stroke-width="${fino}" stroke-linecap="round" opacity=".8"/>
            <path d="M${X(-0.065)} ${Y(1.05)}V${Y(1.08)}M${X(-0.045)} ${Y(1.11)}Q${X(-0.06)} ${Y(1.135)} ${X(-0.14)} ${Y(1.16)}" fill="none" stroke="#fff6d6" stroke-width="${luz}" stroke-linecap="round" opacity=".75"/>`,
        frente: `${garra(1)}${garra(-1)}
            <path d="M${X(-0.53)} ${Y(0.86)}A${k(0.53)} ${k(0.13)} 0 0 0 ${X(0.53)} ${Y(0.86)}A${k(0.53)} ${k(0.2)} 0 0 1 ${X(-0.53)} ${Y(0.86)}Z" fill="url(#bc-bronze)" ${TRACO}/>
            ${contas}
            <path d="M${X(-0.055)} ${Y(1.0)}C${X(-0.05)} ${Y(0.94)} ${X(0)} ${Y(0.915)} ${X(0)} ${Y(0.88)}C${X(0)} ${Y(0.915)} ${X(0.05)} ${Y(0.94)} ${X(0.055)} ${Y(1.0)}Q${X(0)} ${Y(1.03)} ${X(-0.055)} ${Y(1.0)}Z" fill="url(#bc-bronze)" ${TRACO}/>`,
    };
}

export const GLOBO = '<stop offset="0" stop-color="#241e58"/><stop offset=".6" stop-color="#1a1544"/><stop offset=".86" stop-color="#120d2e"/><stop offset="1" stop-color="#0c0820"/>';
const arco = (R: number, raio: number, de: number, ate: number) => `M${n1(R + Math.cos(de * rad) * raio)} ${n1(R + Math.sin(de * rad) * raio)}A${n1(raio)} ${n1(raio)} 0 0 1 ${n1(R + Math.cos(ate * rad) * raio)} ${n1(R + Math.sin(ate * rad) * raio)}`;

// O vidro que fica por cima da bruma: a beirada escura e os brilhos. O meio é limpo.
export function vidro(R: number) {
    return `<defs>
            <radialGradient id="b"><stop offset=".86" stop-color="#0c0820" stop-opacity="0"/><stop offset=".94" stop-color="#0c0820" stop-opacity=".8"/><stop offset=".99" stop-color="#0b071d"/></radialGradient>
            <linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2ddff" stop-opacity=".95"/><stop offset=".36" stop-color="#9a93ea" stop-opacity=".3"/><stop offset=".6" stop-color="#8d86e0" stop-opacity=".1"/><stop offset="1" stop-color="#b9adff" stop-opacity=".62"/></linearGradient>
            <filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${n1(R * 0.022)}"/></filter>
            <filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${n1(Math.max(0.6, R * 0.006))}"/></filter>
            <filter id="p" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .94  0 0 0 0 .9  0 0 0 .24 -.07"/><feComposite in2="SourceGraphic" operator="in"/></filter>
        </defs>
        <circle cx="${R}" cy="${R}" r="${R - 1}" filter="url(#p)"/>
        <circle cx="${R}" cy="${R}" r="${R - 0.5}" fill="url(#b)"/>
        <circle cx="${R}" cy="${R}" r="${n1(R * 0.955)}" fill="none" stroke="#857de6" stroke-opacity=".2" stroke-width="${n1(R * 0.05)}" filter="url(#s)"/>
        <circle cx="${R}" cy="${R}" r="${n1(R - Math.max(3.4, R * 0.016))}" fill="none" stroke="url(#a)" stroke-width="${n1(Math.max(2, R * 0.011))}"/>
        <path d="${arco(R, R * 0.975, 196, 292)}" fill="none" stroke="#f1eeff" stroke-opacity=".9" stroke-width="${n1(Math.max(1.4, R * 0.007))}" stroke-linecap="round"/>
        <g filter="url(#f)" fill="none" stroke-linecap="round">
            <path d="${arco(R, R * 0.8, 205, 232)}" stroke="#fff" stroke-opacity=".5" stroke-width="${n1(R * 0.052)}"/>
            <path d="${arco(R, R * 0.715, 212, 227)}" stroke="#fff" stroke-opacity=".26" stroke-width="${n1(R * 0.028)}"/>
            <path d="${arco(R, R * 0.9, 24, 62)}" stroke="#b7adff" stroke-opacity=".4" stroke-width="${n1(R * 0.018)}"/>
        </g>
        <path d="${arco(R, R * 0.955, 64, 116)}" fill="none" stroke="#ffbb70" stroke-opacity=".42" stroke-width="${n1(R * 0.02)}" stroke-linecap="round" filter="url(#s)"/>`;
}
