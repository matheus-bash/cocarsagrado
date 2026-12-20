import type { Medidas } from './medidas';

const VERTICE = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

// As distâncias são em alturas da tela, com o y crescendo pra baixo.
const FRAGMENTO = `
precision highp float;
uniform vec2 uTela;
uniform float uTempo, uSobe, uAbre, uFecha, uSome, uPreso, uChao, uConvida, uMesa, uProporcao;
uniform vec3 uBola;
uniform int uCamada;

float sorte(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p){
    vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(sorte(i), sorte(i + vec2(1, 0)), f.x), mix(sorte(i + vec2(0, 1)), sorte(i + vec2(1, 1)), f.x), f.y);
}
float nuvem(vec2 p){
    float s = 0., a = .5;
    for (int i = 0; i < 5; i++) { s += a * ruido(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 11.3; a *= .5; }
    return s;
}
// A fumaça se dobra sobre ela mesma enquanto sobe.
float campo(vec2 p){
    float t = uTempo;
    vec2 q = vec2(nuvem(p + vec2(0., t * .05)), nuvem(p + vec2(5.2, 1.3 + t * .04)));
    vec2 r = vec2(nuvem(p + 1.1 * q + vec2(1.7, 9.2 + t * .06)), nuvem(p + 1.1 * q + vec2(8.3, 2.8)));
    return smoothstep(.2, .8, nuvem(p * .9 + 1.25 * r + vec2(0., t * .08)));
}

void main(){
    vec2 uv = vec2(gl_FragCoord.x / uTela.x, 1. - gl_FragCoord.y / uTela.y);

    if (uCamada == 2) {
        vec2 p = uv * 2. - 1.;
        float r = dot(p, p);
        if (r > 1.) { gl_FragColor = vec4(0.); return; }
        float g = .25 * sin(uTempo * .05) + r * .5, c = cos(g), s = sin(g);
        vec2 e = mat2(c, -s, s, c) * p * (.62 + .5 * r);
        float d = campo(e * 1.5 + 30.), d2 = campo(e * 1.5 + 30. + vec2(-.08, -.16));
        float luz = clamp(.45 + (d - d2) * 1.7, 0., 1.);
        vec3 cor = mix(vec3(.15, .08, .36), vec3(.80, .66, 1.), luz * d);
        cor += vec3(.55, .32, .85) * .35 * exp(-r * 3.5);
        float a = (.18 + .72 * d) * (1. - smoothstep(.45, 1., r));
        gl_FragColor = vec4(cor * a, a);
        return;
    }

    vec2 p = vec2(uv.x * uProporcao, uv.y), b = uBola.xy;
    vec2 escala = vec2(1.9, 2.3);
    float d = campo(p * escala + (uCamada == 1 ? 0. : 14.));
    vec2 ate = b - p;
    float longe = length(ate);
    float d2 = campo((p + ate / max(longe, .15) * .07) * escala + (uCamada == 1 ? 0. : 14.));
    float luz = clamp(.45 + (d - d2) * 1.1, 0., 1.);
    float clarao = exp(-longe * 2.1);
    float cheia;
    // A altura acima da borda de baixo da tela, e o quanto a pessoa já rolou desde a tela inicial, onde uSobe já vale 22/112 (a beirada da seção que aparece nela).
    float altura = uChao - uv.y, rolou = clamp((uSobe - .196) / .804, 0., 1.), entra = smoothstep(0., .5, rolou);
    // Rente à borda de baixo da tela o grão dela é mais miúdo: não abre buraco nem junta num tufo de um lado só.
    float corpo = d;
    if (uCamada == 1) {
        float miudo = nuvem(p * vec2(3.4, 5.4) + 61.7 + vec2(uTempo * .02, uTempo * .06)), rente = 1. - smoothstep(.02, .38, altura);
        corpo = mix(d, .24 + .16 * d + .5 * smoothstep(.25, .7, miudo), rente);
        luz = clamp(luz + (miudo - .5) * 1.1 * rente, 0., 1.);
    }
    // Enquanto o palco ainda entra na tela, o alto dele fica limpo, sem linha de corte.
    float beira = mix(smoothstep(0., mix(.08, .4, entra), uv.y), 1., uPreso);

    if (uCamada == 1) {
        // Uma fumaça só: espera rala na borda de baixo da tela inicial, sobe com a rolagem até tomar tudo e se abre a partir da bola.
        float beirada = .14 - .3 * (1. - uConvida), ralo = .54;
        float alcance = beirada + .35 * rolou + 1.2 * rolou * rolou * rolou, macia = mix(.1, .45, entra);
        cheia = 1. - smoothstep(alcance - macia, alcance + macia, altura - (corpo - .5) * mix(.26, .3, entra));
        cheia *= mix(ralo, 1., smoothstep(0., .35, rolou));
        vec2 q = (p - b) / vec2(max(uProporcao * .5, uBola.z * 1.2), .62);
        float raio = mix(-.85, 1.55, uAbre);
        cheia *= mix(1., smoothstep(raio - .45, raio + .55, length(q) + (d - .5) * .5), smoothstep(0., .12, uAbre));
        // Aberta, sobra um fio de fumaça rente ao fundo da mesa, fora da bola.
        float fio = (uv.y - uMesa) / .085;
        cheia = max(cheia, .42 * exp(-fio * fio) * uAbre * smoothstep(uBola.z * .95, uBola.z * 1.5, longe));
        // Na saída sobe outra vez até tomar a tela e torna a se abrir, do meio pra fora, até não sobrar nada.
        float volta = mix(1.2, -1., uFecha), vao = mix(-.85, 1.55, uSome);
        cheia = max(cheia, smoothstep(volta, volta + .8, uv.y + (d - .5) * .3));
        cheia *= mix(1., smoothstep(vao - .45, vao + .55, length(q) + (d - .5) * .5), smoothstep(0., .12, uSome));
        cheia *= 1. - smoothstep(.75, 1., uSome);
        // Na borda de baixo ela nunca sai de todo, até a lista aparecer: é o que avisa que a página continua.
        cheia = max(cheia, ralo * (1. - smoothstep(beirada - .1, beirada + .1, altura - (corpo - .5) * .26)) * (1. - smoothstep(0., .4, uSome)));
    } else {
        // Atrás da mesa: densa perto do tampo, rala no alto.
        cheia = exp(-max(0., uMesa - uv.y) * 1.5) * smoothstep(0., .3, uSobe);
        cheia = max(cheia, .95 * smoothstep(uBola.z * 2.8, uBola.z * .7, longe) * uSobe);
    }

    cheia *= beira;
    float corte = 1. - cheia * 1.9;
    float a = smoothstep(corte, corte + .95, corpo) * smoothstep(0., .25, cheia) * (uCamada == 1 ? 1. : .82);
    float piso = uCamada == 1 ? mix(.6, .30, smoothstep(0., .6, altura)) : .30;
    vec3 cor = mix(vec3(.105, .065, .155), vec3(.68, .585, .80), (.35 * corpo + .65 * luz) * (piso + .85 * clarao));
    cor += vec3(.34, .22, .50) * clarao * .28;
    cor += (sorte(gl_FragCoord.xy + fract(uTempo)) - .5) * .012;
    gl_FragColor = vec4(cor * a, a);
}`;

export type Estado = {
    /** 0 a 1: a fumaça sobe do pé da tela até tomar tudo. */
    sobe: number;
    /** 0 a 1: a fumaça da frente se abre a partir da bola. */
    abre: number;
    /** 0 a 1: na saída, a fumaça da frente sobe de novo e cobre a bola. */
    fecha: number;
    /** 0 a 1: a fumaça que cobriu a bola se abre e deixa ver o que vem depois. */
    some: number;
    /** 0 a 1: o palco já encostou no alto da tela e ficou preso. */
    preso: number;
    /** Onde fica a borda de baixo da tela, em alturas do palco. */
    chao: number;
    /** 0 a 1: a fumaça que fica na borda de baixo da tela. */
    convida: number;
};

/** A fumaça é macia: basta conta pequena, que o navegador estica sem ninguém ver. */
const LADO_MAIOR = 420;
const LADO_DA_BRUMA = 220;

/** Uma placa de vídeo só, que pinta as três camadas. Sem ela devolve null, e a cena aparece sem fumaça. */
export function ligarFumaca(frente: HTMLCanvasElement, fundo: HTMLCanvasElement, bruma: HTMLCanvasElement) {
    const tela = document.createElement('canvas');
    const gl = tela.getContext('webgl', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });

    if (!gl) return null;

    const programa = gl.createProgram()!;

    for (const [tipo, codigo] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
        const parte = gl.createShader(tipo)!;

        gl.shaderSource(parte, codigo);
        gl.compileShader(parte);
        gl.attachShader(programa, parte);
    }

    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;

    gl.useProgram(programa);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const canto = gl.getAttribLocation(programa, 'a');

    gl.enableVertexAttribArray(canto);
    gl.vertexAttribPointer(canto, 2, gl.FLOAT, false, 0, 0);

    const u = (nome: string) => gl.getUniformLocation(programa, nome);
    const [uTela, uTempo, uSobe, uAbre, uFecha, uSome, uPreso, uChao, uConvida, uMesa, uProporcao, uBola, uCamada] = ['uTela', 'uTempo', 'uSobe', 'uAbre', 'uFecha', 'uSome', 'uPreso', 'uChao', 'uConvida', 'uMesa', 'uProporcao', 'uBola', 'uCamada'].map(u);

    bruma.width = bruma.height = LADO_DA_BRUMA;

    function camada(qual: number, destino: HTMLCanvasElement) {
        const { width, height } = destino;
        const ctx = destino.getContext('2d')!;

        if (tela.width !== width || tela.height !== height) {
            tela.width = width;
            tela.height = height;
        }

        gl!.viewport(0, 0, width, height);
        gl!.uniform2f(uTela, width, height);
        gl!.uniform1i(uCamada, qual);
        gl!.clear(gl!.COLOR_BUFFER_BIT);
        gl!.drawArrays(gl!.TRIANGLES, 0, 3);
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(tela, 0, 0);
    }

    return {
        medir(m: Medidas) {
            const k = LADO_MAIOR / Math.max(m.W, m.H);

            for (const destino of [frente, fundo]) {
                destino.width = Math.round(m.W * k);
                destino.height = Math.round(m.H * k);
            }

            gl.uniform1f(uProporcao, m.W / m.H);
            gl.uniform1f(uMesa, m.yb / m.H);
            gl.uniform3f(uBola, m.cx / m.H, m.cy / m.H, m.R / m.H);
        },
        pintar(segundos: number, { sobe, abre, fecha, some, preso, chao, convida }: Estado) {
            gl.uniform1f(uTempo, segundos);
            gl.uniform1f(uSobe, sobe);
            gl.uniform1f(uAbre, abre);
            gl.uniform1f(uFecha, fecha);
            gl.uniform1f(uSome, some);
            gl.uniform1f(uPreso, preso);
            gl.uniform1f(uChao, chao);
            gl.uniform1f(uConvida, convida);
            camada(1, frente);
            camada(0, fundo);
            if (abre > 0) camada(2, bruma);
        },
    };
}
