import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ligarCenario } from './cenario';
import { ligarFumaca, type Estado } from './fumaca';
import { medidasDoPalco, type Medidas } from './medidas';

gsap.registerPlugin(ScrollTrigger);

const QUADRO = 1000 / 30;

/** Em alturas de tela (lvh), a partir de quando o palco prende: onde a fumaça da saída acaba de tomar a tela, onde o palco solta e até onde a volta pode começar. */
const COBERTA = 129;
const SOLTA = 172;
const ALCANCE = SOLTA + 45;

let avisar: () => void;

/** A mesa desenhada e a cena pronta pra aparecer. Desenhar trava a página por um instante: o que se mexe na entrada espera por isto. */
export const mesaPronta = new Promise<void>((pronta) => (avisar = pronta));

const esperar = (ms: number) => new Promise((passou) => setTimeout(passou, ms));

/** A fumaça vem presa na página. Com o palco preso na tela, ela sobe, toma tudo e se abre na bola; depois toma a tela de novo e se abre no que vem `depois`. Na volta ela desce do alto, toma a tela e se abre na bola. */
export function ligarBola(passagem: HTMLElement, depois: HTMLElement) {
    const peca = <T extends HTMLElement = HTMLElement>(classe: string) => passagem.querySelector<T>(`.${classe}`)!;
    const palco = peca('bc-palco');
    const mundo = peca('bc-mundo');
    const frente = peca<HTMLCanvasElement>('bc-fumaca--frente');
    const fundo = peca<HTMLCanvasElement>('bc-fumaca--fundo');
    const desenhar = ligarCenario(palco);
    const fumaca = ligarFumaca(frente, fundo, peca<HTMLCanvasElement>('bc-bruma'));
    const estado: Estado = { sobe: 0, abre: 0, fecha: 0, some: 0, volta: null };
    let medidas: Medidas | null = null;

    function medir() {
        const { clientWidth: W, clientHeight: H } = palco;

        if (medidas?.W === W && medidas.H === H) return;

        medidas = medidasDoPalco(W, H, 0);
        palco.style.setProperty('--bc-d', `${medidas.D}px`);
        palco.style.setProperty('--bc-x', `${medidas.cx - medidas.R}px`);
        palco.style.setProperty('--bc-y', `${medidas.cy - medidas.R}px`);
        palco.style.setProperty('--bc-letra', `${medidas.letra}px`);
        fumaca?.medir(medidas);
        fumaca?.pintar(performance.now() / 1000, estado);
        void desenhar(medidas).then(aquecer).then(avisar);
    }

    /** Mostra por um instante, quase transparente, o que ainda não aparece: o navegador já deixa pintado, em vez de pintar no meio da rolagem. */
    async function aquecer() {
        const apagados = [mundo, depois].filter((peca) => getComputedStyle(peca).opacity === '0');

        apagados.forEach((peca) => peca.classList.add('bc-aquecendo'));
        await esperar(150);
        apagados.forEach((peca) => peca.classList.remove('bc-aquecendo'));
    }

    let espera = 0;
    const tamanho = new ResizeObserver(() => {
        clearTimeout(espera);
        espera = window.setTimeout(medir, medidas ? 180 : 0);
    });

    const telas = gsap.matchMedia();

    telas.add('(prefers-reduced-motion: reduce)', () => {
        estado.sobe = estado.abre = 1;
        tamanho.observe(palco);
    });

    telas.add('(prefers-reduced-motion: no-preference)', () => {
        let ultimo = 0;
        let sobePintado = 0;

        const curso = () => ((passagem.offsetHeight - palco.offsetHeight) * ALCANCE) / SOLTA;
        const rolar = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: passagem, start: 'top top', end: () => `+=${curso()}`, scrub: 0.6 },
        });

        // Os tempos são em alturas de tela (lvh), a partir de quando o palco prende: somam a altura da seção menos a do palco.
        // A cena fica transparente, e não escondida: escondida, o navegador joga fora o que pintou e trava pra pintar tudo de novo.
        rolar
            .to(estado, { sobe: 1, duration: 26 }, 0)
            .fromTo([mundo, fundo], { opacity: 0 }, { opacity: 1, duration: 6 }, 26)
            .to(estado, { abre: 1, duration: 54, ease: 'sine.inOut' }, 29)
            .fromTo(mundo, { scale: 1.12 }, { scale: 1, duration: 57, ease: 'power2.out' }, 26)
            .to(estado, { fecha: 1, duration: 33 }, 94)
            .to([mundo, fundo], { opacity: 0, duration: 1 }, 127)
            .fromTo(depois, { opacity: 0 }, { opacity: 1, duration: 1 }, 128)
            .to(estado, { some: 1, duration: 38 }, COBERTA)
            .to({}, { duration: ALCANCE - 167 }, 167);

        // Subindo depressa, a cena não pode soltar da tela ainda atrasada: quanto mais perto de soltar, menor o atraso, e 8 lvh antes ela já está no começo.
        function alcancar() {
            const rolado = (-passagem.getBoundingClientRect().top / curso()) * rolar.duration();
            // Na volta, a fumaça que desce segue o dedo de perto.
            const limite = rolado > COBERTA ? rolado + 8 : Math.max(0, (rolado - 8) * 1.45);

            if (rolar.time() > limite) rolar.time(limite);
        }

        // Subindo, a fumaça começa a descer um pouco antes de a página prender: presa e sem nada se mexendo, parece travada. Com a barra do celular à vista, ela prende antes.
        let partida = 0;

        function voltar() {
            const lugar = rolar.time();

            if (estado.some === 0) partida = 0;
            if (estado.some === 1) {
                const barra = 1 + parseFloat(getComputedStyle(passagem).marginBottom) / palco.offsetHeight;

                partida = Math.max(partida, Math.min(lugar, SOLTA + 15 + barra * 100, ALCANCE));
            }

            estado.volta = partida ? gsap.utils.clamp(0, 1, (partida - lugar) / (partida - COBERTA)) : null;
        }

        function rodar() {
            const agora = performance.now();

            alcancar();
            voltar();
            if (!medidas || (agora - ultimo < QUADRO - 2 && estado.sobe === sobePintado)) return;
            ultimo = agora;
            sobePintado = estado.sobe;
            // Sem a cena à vista, os enfeites dela não se mexem.
            palco.classList.toggle('bc-parado', estado.abre === 0 || estado.fecha === 1);
            fumaca?.pintar(agora / 1000, estado);
        }

        // Longe da tela, nada roda.
        const olho = new IntersectionObserver(([entrada]) => {
            if (entrada.isIntersecting) return gsap.ticker.add(rodar);
            gsap.ticker.remove(rodar);
            palco.classList.add('bc-parado');
        });

        const altura = new ResizeObserver(() => depois.style.setProperty('--bc-altura', `${depois.offsetHeight}px`));

        altura.observe(depois);
        olho.observe(passagem);
        tamanho.observe(palco);

        const surge = gsap.from(frente, { opacity: 0, duration: 1.5, ease: 'sine.inOut', paused: true });

        void mesaPronta.then(() => surge.play());

        return () => {
            gsap.ticker.remove(rodar);
            olho.disconnect();
            altura.disconnect();
        };
    });
}
