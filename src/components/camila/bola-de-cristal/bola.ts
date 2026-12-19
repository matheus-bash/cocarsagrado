import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ligarCenario } from './cenario';
import { ligarFumaca, type Estado } from './fumaca';
import { medidasDoPalco, type Medidas } from './medidas';

gsap.registerPlugin(ScrollTrigger);

const QUADRO = 1000 / 30;

/** A fumaça sobe, toma a tela e se abre, conforme a página rola, com a bola e a mesa no meio dela. */
export function ligarBola(passagem: HTMLElement) {
    const peca = <T extends HTMLElement = HTMLElement>(classe: string) => passagem.querySelector<T>(`.${classe}`)!;
    const palco = peca('bc-palco');
    const mundo = peca('bc-mundo');
    const desenhar = ligarCenario(palco);
    const fumaca = ligarFumaca(peca<HTMLCanvasElement>('bc-fumaca--frente'), peca<HTMLCanvasElement>('bc-fumaca--fundo'), peca<HTMLCanvasElement>('bc-bruma'));
    const estado: Estado = { sobe: 0, abre: 0 };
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

        rolar
            .to(estado, { sobe: 1, duration: 0.42 }, 0)
            .fromTo(mundo, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.4)
            .to(estado, { abre: 1, duration: 0.43, ease: 'sine.inOut' }, 0.43)
            .fromTo(mundo, { scale: 1.12 }, { scale: 1, duration: 0.46, ease: 'power2.out' }, 0.42)
            .to({}, { duration: 0.12 }, 0.88);

        gsap.fromTo(palco, { '--bc-some': '0%' }, { '--bc-some': '34%', ease: 'none', scrollTrigger: { trigger: passagem, start: 'bottom bottom', end: 'bottom 60%', scrub: true } });

        function rodar(agora: number) {
            quadro = requestAnimationFrame(rodar);
            if (agora - ultimo < QUADRO - 2) return;
            ultimo = agora;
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
