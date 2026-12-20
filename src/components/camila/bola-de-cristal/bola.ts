import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ligarCenario } from './cenario';
import { ligarFumaca, type Estado } from './fumaca';
import { medidasDoPalco, type Medidas } from './medidas';

gsap.registerPlugin(ScrollTrigger);

const QUADRO = 1000 / 30;

/** Conforme a página rola, a fumaça sobe, toma a tela e se abre na bola; depois toma a tela de novo e se abre no que vem `depois`. */
export function ligarBola(passagem: HTMLElement, depois: HTMLElement) {
    const peca = <T extends HTMLElement = HTMLElement>(classe: string) => passagem.querySelector<T>(`.${classe}`)!;
    const palco = peca('bc-palco');
    const mundo = peca('bc-mundo');
    const fundo = peca<HTMLCanvasElement>('bc-fumaca--fundo');
    const desenhar = ligarCenario(palco);
    const fumaca = ligarFumaca(peca<HTMLCanvasElement>('bc-fumaca--frente'), fundo, peca<HTMLCanvasElement>('bc-bruma'));
    const estado: Estado = { sobe: 0, abre: 0, fecha: 0, some: 0, preso: 1, chao: 1, convida: 0 };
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
        void desenhar(medidas);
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
        let quadro = 0;
        let ultimo = 0;

        const rolar = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: passagem, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });

        // Os tempos são em alturas de tela (lvh): somam a altura da seção.
        rolar
            .to(estado, { sobe: 1, duration: 126 }, 0)
            .fromTo(mundo, { autoAlpha: 0 }, { autoAlpha: 1, duration: 24 }, 120)
            .to(estado, { abre: 1, duration: 129, ease: 'sine.inOut' }, 129)
            .fromTo(mundo, { scale: 1.12 }, { scale: 1, duration: 138, ease: 'power2.out' }, 126)
            .to(estado, { fecha: 1, duration: 65 }, 280)
            .to([mundo, fundo], { autoAlpha: 0, duration: 3 }, 345)
            .fromTo(depois, { autoAlpha: 0 }, { autoAlpha: 1, duration: 3 }, 348)
            .to(estado, { some: 1, duration: 76, ease: 'sine.inOut' }, 350)
            .to({}, { duration: 14 }, 426);

        // Lido da tela, e não da rolagem amaciada: a barra do navegador do celular muda a altura dela no meio do caminho.
        function situar() {
            const altura = palco.clientHeight;

            estado.preso = gsap.utils.clamp(0, 1, -passagem.getBoundingClientRect().top / altura / 0.18);
            estado.chao = (window.innerHeight - palco.getBoundingClientRect().top) / altura;
        }

        function rodar(agora: number) {
            quadro = requestAnimationFrame(rodar);
            if (agora - ultimo < QUADRO - 2) return;
            ultimo = agora;
            situar();
            fumaca?.pintar(agora / 1000, estado);
        }

        // Longe da tela, nada roda.
        const olho = new IntersectionObserver(([entrada]) => {
            cancelAnimationFrame(quadro);
            palco.classList.toggle('bc-parado', !entrada.isIntersecting);
            if (entrada.isIntersecting) quadro = requestAnimationFrame(rodar);
        });

        olho.observe(passagem);

        // Desenhar a mesa pesa: fica pra depois que as cartas caíram, ou pra quando a pessoa começa a rolar.
        let comecou = false;
        const comecar = () => {
            if (comecou) return;
            comecou = true;
            tamanho.observe(palco);
            gsap.to(estado, { convida: 1, duration: 2.5, ease: 'sine.inOut' });
        };

        const relogio = window.setTimeout(comecar, 3600);

        window.addEventListener('scroll', comecar, { once: true, passive: true });

        return () => {
            clearTimeout(relogio);
            cancelAnimationFrame(quadro);
            olho.disconnect();
        };
    });
}
