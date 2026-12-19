import type { ImageMetadata } from 'astro';
import bastaoQueFala from '../../assets/camila/caminho-sagrado/bastao-que-fala.webp';
import cocar from '../../assets/camila/caminho-sagrado/cocar.webp';
import kokopelli from '../../assets/camila/caminho-sagrado/kokopelli.webp';
import alianca from '../../assets/camila/carta-alianca.webp';
import coracao from '../../assets/camila/carta-coracao.webp';
import peixes from '../../assets/camila/carta-peixes.webp';

export type Leque = {
	cartas: { imagem: ImageMetadata; alt: string }[];
	credito: string;
	/** A letra (em larguras de carta) e a entrelinha do texto ao lado: é o que deixa ele da altura delas. */
	letra: number;
	entrelinha: number;
};

/** As três cartas que abrem a página da modalidade, pelo endereço dela. */
export const leques: Partial<Record<string, Leque>> = {
	'baralho-cigano': {
		cartas: [
			{ imagem: alianca, alt: 'Carta 25, a Aliança: um anel de ouro com flores.' },
			{ imagem: coracao, alt: 'Carta 24, o Coração: um coração entre ramos de rosas.' },
			{ imagem: peixes, alt: 'Carta 34, os Peixes: peixes no mar com um navio ao fundo.' },
		],
		credito: 'Baralho Dondorf, de Frankfurt, século XIX. Fonte: gallica.bnf.fr / Biblioteca Nacional da França.',
		letra: 0.172,
		entrelinha: 1.58,
	},
	'cartas-xamanicas': {
		cartas: [
			{ imagem: kokopelli, alt: 'Carta 14, Kokopelli: a figura curvada que toca flauta.' },
			{ imagem: cocar, alt: 'Carta 26, o Cocar: um cocar de penas de perfil.' },
			{ imagem: bastaoQueFala, alt: 'Carta 15, o Bastão que Fala: a mão que segura o bastão enfeitado.' },
		],
		credito: 'As Cartas do Caminho Sagrado, de Jamie Sams. Ilustrações de Linda Childers.',
		letra: 0.176,
		entrelinha: 1.36,
	},
};
