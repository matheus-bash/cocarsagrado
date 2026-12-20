import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ligarCenario } from './cenario';
import { ligarFumaca, type Estado } from './fumaca';
import { medidasDoPalco, type Medidas } from './medidas';

gsap.registerPlugin(ScrollTrigger);

const QUADRO = 1000 / 30;

/** A fumaça vem presa na página. Com o palco preso na tela, ela sobe, toma tudo e se abre na bola; depois toma a tela de novo e se abre no que vem `depois`. Na volta ela desce do alto, toma a tela e se abre na bola. */
export function ligarBola(passagem: HTMLElement, depois: HTMLElement) {
    const peca = <T extends HTMLElement = HTMLElement>(classe: string) => passagem.querySelector<T>(`.${classe}`)!;
    const palco = peca('bc-palco');
    const mundo = peca('bc-mundo');
    const frente = peca<HTMLCanvasElement>('bc-fumaca--frente');
    const fundo = peca<HTMLCanvasElement>('bc-fumaca--fundo');
    const desenhar = ligarCenario(palco);
    const fumaca = ligarFumaca(frente, fundo, peca<HTMLCanvasElement>('bc-bruma'));
    const estado: Estado = { sobe: 0, abre: 0, fecha: 0, some: 0 };
    let medidas: Medidas | null = null;
    let comMesa = false;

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
        if (comMesa) void desenhar(medidas);
    }

    function porMesa() {
        if (comMesa) return;
        comMesa = true;
        if (medidas) void desenhar(medidas);
    }

    let espera = 0;
    const tamanho = new ResizeObserver(() => {
        clearTimeout(espera);
        espera = window.setTimeout(medir, medidas ? 180 : 0);
    });

    const telas = gsap.matchMedia();

    telas.add('(prefers-reduced-motion: reduce)', () => {
        estado.sobe = estado.abre = 1;
        porMesa();
        tamanho.observe(palco);
    });

    telas.add('(prefers-reduced-motion: no-preference)', () => {
        let ultimo = 0;
        let sobePintado = 0;

        const curso = () => passagem.offsetHeight - palco.offsetHeight;
        const rolar = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: passagem, start: 'top top', end: () => `+=${curso()}`, scrub: 0.6 },
        });

        // Os tempos são em alturas de tela (lvh), a partir de quando o palco prende: somam a altura da seção menos a do palco.
        rolar
            .to(estado, { sobe: 1, duration: 26 }, 0)
            .fromTo([mundo, fundo], { autoAlpha: 0 }, { autoAlpha: 1, duration: 6 }, 26)
            .to(estado, { abre: 1, duration: 54, ease: 'sine.inOut' }, 29)
            .fromTo(mundo, { scale: 1.12 }, { scale: 1, duration: 57, ease: 'power2.out' }, 26)
            .to(estado, { fecha: 1, duration: 33 }, 94)
            .to([mundo, fundo], { autoAlpha: 0, duration: 1 }, 127)
            .fromTo(depois, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 128)
            .to(estado, { some: 1, duration: 38 }, 129)
            .to({}, { duration: 5 }, 167);

        // Subindo depressa, a cena não pode soltar da tela ainda atrasada: quanto mais perto de soltar, menor o atraso, e 8 lvh antes ela já está no começo.
        function alcancar() {
            const rolado = (-passagem.getBoundingClientRect().top / curso()) * rolar.duration();
            const limite = Math.max(0, (rolado - 8) * 1.45);

            if (rolar.time() > limite) rolar.time(limite);
        }

        function rodar() {
            const agora = performance.now();

            alcancar();
            if (!medidas || (agora - ultimo < QUADRO - 2 && estado.sobe === sobePintado)) return;
            ultimo = agora;
            sobePintado = estado.sobe;
            fumaca?.pintar(agora / 1000, estado);
        }

        // Longe da tela, nada roda.
        const olho = new IntersectionObserver(([entrada]) => {
            palco.classList.toggle('bc-parado', !entrada.isIntersecting);
            if (entrada.isIntersecting) gsap.ticker.add(rodar);
            else gsap.ticker.remove(rodar);
        });

        const altura = new ResizeObserver(() => depois.style.setProperty('--bc-altura', `${depois.offsetHeight}px`));

        altura.observe(depois);
        olho.observe(passagem);
        tamanho.observe(palco);
        gsap.from(frente, { opacity: 0, duration: 1.5, ease: 'sine.inOut' });

        // Desenhar a mesa pesa: fica pra depois que as cartas caíram, ou pra quando a pessoa começa a rolar.
        const relogio = window.setTimeout(porMesa, 3600);

        window.addEventListener('scroll', porMesa, { once: true, passive: true });

        return () => {
            clearTimeout(relogio);
            gsap.ticker.remove(rodar);
            olho.disconnect();
            altura.disconnect();
        };
    });
}
