import type { ImageMetadata } from 'astro';
import aguasDeOxum from '../../assets/camila/leituras/aguas-de-oxum.webp';
import sonhos from '../../assets/camila/leituras/interpretacao-de-sonhos.webp';
import leituraAnual from '../../assets/camila/leituras/leitura-anual.webp';
import mentores from '../../assets/camila/leituras/leitura-dos-mentores.webp';
import desaparecidos from '../../assets/camila/leituras/leitura-para-animais-ou-pessoas-desaparecidos.webp';
import desencarnados from '../../assets/camila/leituras/leitura-sobre-desencarnados.webp';
import leque from '../../assets/camila/leituras/leque.webp';
import mesaMediunica from '../../assets/camila/leituras/mesa-mediunica.webp';
import rosaDeVenus from '../../assets/camila/leituras/rosa-de-venus.webp';
import tiragemPorTexto from '../../assets/camila/leituras/tiragem-por-texto.webp';

/** O desenho no canto do cartão, pelo slug da leitura. */
export const desenhos: Partial<Record<string, ImageMetadata>> = {
	'tiragem-por-texto': tiragemPorTexto,
	'baralho-cigano': leque,
	'aguas-de-oxum': aguasDeOxum,
	'leitura-dos-mentores': mentores,
	'rosa-de-venus': rosaDeVenus,
	'mesa-mediunica': mesaMediunica,
	'leitura-anual': leituraAnual,
	'mesa-cigana-completa': leque,
	'interpretacao-de-sonhos': sonhos,
	'leitura-para-animais-ou-pessoas-desaparecidos': desaparecidos,
	'leitura-sobre-desencarnados': desencarnados,
};
