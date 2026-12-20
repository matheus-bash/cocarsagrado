import type { Medidas } from './medidas';

const VERTICE = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

// As distâncias são em alturas da tela, com o y crescendo pra baixo.
const FRAGMENTO = `
precision highp float;
uniform vec2 uTela;
uniform float uTempo, uSobe, uAbre, uFecha, uReabre, uSome, uDesce, uMesa, uProporcao;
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
// A fumaça se dobra sobre ela mesma enquanto sobe. O miúdo (0 a 1) desmancha as manchas grandes, que deixariam um lado da tela vazio e o outro cheio.
float campo(vec2 p, float miudo){
    float t = uTempo;
    vec2 q = vec2(nuvem(p + vec2(0., t * .05)), nuvem(p + vec2(5.2, 1.3 + t * .04)));
    vec2 r = vec2(nuvem(p + 1.1 * q + vec2(1.7, 9.2 + t * .06)), nuvem(p + 1.1 * q + vec2(8.3, 2.8)));
    float n = nuvem(p * .9 + 1.25 * r + vec2(0., t * .08));
    return miudo > 0. ? mix(n, nuvem(p * 2.6 + 1.7 * r + vec2(17.1, 3.4 + t * .12)), miudo) : n;
}

// O vão que se abre do meio pra fora: 0 é a fumaça inteira.
float vao(float quanto, float distancia){
    float raio = mix(-.85, 1.55, quanto);
    return mix(1., smoothstep(raio - .45, raio + .55, distancia), smoothstep(0., .12, quanto));
}

void main(){
    vec2 uv = vec2(gl_FragCoord.x / uTela.x, 1. - gl_FragCoord.y / uTela.y);

    vec2 p = vec2(uv.x * uProporcao, uv.y), b = uBola.xy;
    // Longe da origem: perto dela o sorteio zera e a fumaça some.
    vec2 g = p * vec2(2.8, 3.7) + (uCamada == 1 ? 7.3 : 21.3), vizinho = vec2(.07, -.26);
    float miudo = .65, r = 0.;

    if (uCamada == 2) {
        vec2 m = uv * 2. - 1.;
        r = dot(m, m);
        if (r > 1.) { gl_FragColor = vec4(0.); return; }
        float giro = .25 * sin(uTempo * .05) + r * .5, c = cos(giro), s = sin(giro);
        g = mat2(c, -s, s, c) * m * (.62 + .5 * r) * 1.5 + 30.;
        vizinho = vec2(-.08, -.16);
        miudo = 0.;
    }

    // Uma conta só pras três camadas, e em volta: cada cópia dela no código é mais tempo de página parada na chegada, enquanto o navegador prepara a fumaça.
    float aqui = 0., ali = 0.;
    for (int i = 0; i < 2; i++) { aqui = ali; ali = campo(i == 0 ? g : g + vizinho, miudo); }

    if (uCamada == 2) {
        float d = smoothstep(.2, .8, aqui), d2 = smoothstep(.2, .8, ali);
        float luz = clamp(.45 + (d - d2) * 1.7, 0., 1.);
        vec3 cor = mix(vec3(.15, .08, .36), vec3(.80, .66, 1.), luz * d);
        cor += vec3(.55, .32, .85) * .35 * exp(-r * 3.5);
        float a = (.18 + .72 * d) * (1. - smoothstep(.45, 1., r));
        gl_FragColor = vec4(cor * a, a);
        return;
    }

    float d = smoothstep(0., .84, aqui);
    float luz = clamp(.5 + (d - smoothstep(0., .84, ali)) * .75, 0., 1.);
    float longe = length(b - p), cheia;

    if (uCamada == 1) {
        // Uma massa só, presa na página: desfiada no alto e mais densa quanto mais fundo. Com o palco preso, ela sobe até tomar tudo e se abre a partir da bola.
        float fundura = uv.y + uSobe;
        cheia = .54 * smoothstep(0., .27, fundura) + .46 * smoothstep(.2, .95, fundura);
        vec2 q = (p - b) / vec2(max(uProporcao * .5, uBola.z * 1.2), .62);
        float distancia = length(q) + (d - .5) * .5, ondas = (d - .5) * .3;
        cheia *= vao(uAbre, distancia);
        // Aberta, sobra um fio de fumaça rente ao fundo da mesa, fora da bola.
        float fio = (uv.y - uMesa) / .085;
        cheia = max(cheia, .42 * exp(-fio * fio) * uAbre * smoothstep(uBola.z * .95, uBola.z * 1.5, longe));
        // Na saída sobe outra vez até tomar a tela e torna a se abrir, do meio pra fora, até não sobrar nada.
        // Na volta, desce do alto até tomar a tela e se abre na bola.
        float volta = mix(1.2, -1., uFecha), descida = mix(-.2, 2., uDesce);
        float desceu = 1. - smoothstep(descida - .8, descida, uv.y - ondas);
        cheia = max(cheia, smoothstep(volta, volta + .8, uv.y + ondas) * vao(uReabre, distancia) * (1. - smoothstep(.75, 1., uReabre)));
        cheia *= vao(uSome, distancia) * (1. - smoothstep(.75, 1., uSome)) * desceu;
        // No pé do palco ela nunca sai de todo, até a lista aparecer: é o que avisa que a página continua.
        cheia = max(cheia, .5 * smoothstep(.78, .98, uv.y + (d - .5) * .26) * (1. - smoothstep(0., .4, uSome)) * desceu);
        // E no alto fica a mesma da tela inicial, de cabeça pra baixo: é o que avisa que, subindo, a bola está lá.
        cheia = max(cheia, .54 * smoothstep(0., .27, .27 - uv.y) * smoothstep(0., .3, max(uSome, 1. - uDesce)));
    } else {
        // Atrás da mesa: densa perto do tampo, rala no alto.
        cheia = exp(-max(0., uMesa - uv.y) * 1.5);
        cheia = max(cheia, .95 * smoothstep(uBola.z * 2.8, uBola.z * .7, longe));
    }

    float corte = 1. - cheia * 1.9;
    float a = smoothstep(corte, corte + .95, d) * smoothstep(0., .25, cheia) * (uCamada == 1 ? 1. : .6);
    vec3 cor = mix(vec3(.17, .11, .25), vec3(.66, .55, .81), .3 * d + .55 * luz);
    cor += (sorte(gl_FragCoord.xy + fract(uTempo)) - .5) * .012;
    gl_FragColor = vec4(cor * a, a);
}`;

export type Estado = {
    /** 0 a 1: com o palco preso, o alto da fumaça sobe até tomar a tela. */
    sobe: number;
    /** 0 a 1: a fumaça da frente se abre a partir da bola. */
    abre: number;
    /** 0 a 1: na saída, a fumaça da frente sobe de novo e cobre a bola. Na volta, de 1 a 0, ela se abre na bola. */
    fecha: number;
    /** 0 a 1: a fumaça que cobriu a bola se abre e deixa ver o que vem depois. Na volta, de 1 a 0, ela desce do alto e cobre. */
    some: number;
};

/** A fumaça é macia: basta conta pequena, que o navegador estica sem ninguém ver. */
const LADO_MAIOR = 420;
const LADO_DA_BRUMA = 220;

const macio = (x: number) => (1 - Math.cos(Math.PI * x)) / 2;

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
    const [uTela, uTempo, uSobe, uAbre, uFecha, uReabre, uSome, uDesce, uMesa, uProporcao, uBola, uCamada] = ['uTela', 'uTempo', 'uSobe', 'uAbre', 'uFecha', 'uReabre', 'uSome', 'uDesce', 'uMesa', 'uProporcao', 'uBola', 'uCamada'].map(u);

    bruma.width = bruma.height = LADO_DA_BRUMA;

    // Cada trecho da saída tem um desenho pra descer a página e outro pra subir. Só troca numa das pontas dele, onde os dois são iguais: virar no meio do caminho não dá pulo.
    let reabrindo = false;
    let descendo = false;

    function camada(qual: number, destino: HTMLCanvasElement) {
        const { width, height } = destino;
        const ctx = destino.getContext('2d')!;

        gl!.viewport(0, 0, width, height);
        gl!.uniform2f(uTela, width, height);
        gl!.uniform1i(uCamada, qual);
        gl!.clear(gl!.COLOR_BUFFER_BIT);
        gl!.drawArrays(gl!.TRIANGLES, 0, 3);
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(tela, 0, tela.height - height, width, height, 0, 0, width, height);
    }

    return {
        medir(m: Medidas) {
            const k = LADO_MAIOR / Math.max(m.W, m.H);

            for (const destino of [frente, fundo]) {
                destino.width = Math.round(m.W * k);
                destino.height = Math.round(m.H * k);
            }

            // Uma medida só, que serve às três camadas: trocar a cada pintura faz a página parar e esperar a placa de vídeo.
            tela.width = Math.max(frente.width, LADO_DA_BRUMA);
            tela.height = Math.max(frente.height, LADO_DA_BRUMA);

            gl.uniform1f(uProporcao, m.W / m.H);
            gl.uniform1f(uMesa, m.yb / m.H);
            gl.uniform3f(uBola, m.cx / m.H, m.cy / m.H, m.R / m.H);
        },
        pintar(segundos: number, { sobe, abre, fecha, some }: Estado) {
            gl.uniform1f(uTempo, segundos);
            gl.uniform1f(uSobe, sobe);
            gl.uniform1f(uAbre, abre);
            if (fecha === 0 || fecha === 1) reabrindo = fecha === 1;
            if (some === 0 || some === 1) descendo = some === 1;
            gl.uniform1f(uFecha, reabrindo ? 1 : fecha);
            gl.uniform1f(uReabre, reabrindo ? macio(1 - fecha) : 0);
            gl.uniform1f(uSome, descendo ? 0 : macio(some));
            gl.uniform1f(uDesce, descendo ? 1 - some : 1);
            camada(1, frente);
            if (abre === 0) return;
            camada(0, fundo);
            camada(2, bruma);
        },
    };
}
