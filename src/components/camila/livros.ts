import type { ImageMetadata } from 'astro';
import exemplo1 from '../../assets/camila/livros/exemplo-1.webp';
import exemplo2 from '../../assets/camila/livros/exemplo-2.webp';
import exemplo3 from '../../assets/camila/livros/exemplo-3.webp';
import exemplo4 from '../../assets/camila/livros/exemplo-4.webp';
import exemplo5 from '../../assets/camila/livros/exemplo-5.webp';
import exemplo6 from '../../assets/camila/livros/exemplo-6.webp';
import exemplo7 from '../../assets/camila/livros/exemplo-7.webp';
import clarividencia from '../../assets/camila/livros/o-despertar-espiritual-pela-clarividencia.webp';

export type Peca = {
	nome: string;
	detalhe: string;
	imagem: ImageMetadata;
	alt: string;
	/** A resenha da Camila, um parágrafo por item. */
	texto?: string[];
	baixar?: { href: string; rotulo: string };
};

// Provisórios, só pra ver a carreira cheia: saem quando vier a lista de livros da Camila.
const exemplos: Peca[] = [exemplo1, exemplo2, exemplo3, exemplo4, exemplo5, exemplo6, exemplo7].map((imagem, i) => ({
	nome: `Livro de exemplo ${i + 1}`,
	detalhe: 'Nome do autor',
	imagem,
	alt: `Capa do livro de exemplo ${i + 1}`,
	texto: [
		'Aqui entra a resenha da Camila: o que é o livro, em que momento ela leu e o que ficou dele.',
		...(i === 4 ? Array<string>(6).fill('Este exemplo tem a resenha comprida, pra ver como a tela se comporta quando o texto passa do que cabe nela. Conforme a pessoa rola, a capa vai sumindo e o texto toma o lugar dela.') : []),
	],
}));

export const livros: Peca[] = [
	{
		nome: 'O Despertar Espiritual pela Clarividência',
		detalhe: 'Camila Feital Delgado',
		imagem: clarividencia,
		alt: 'Capa do e-book O Despertar Espiritual pela Clarividência',
		texto: ['Um guia delicado para você despertar e desenvolver a sua clarividência. PDF, 44 páginas, gratuito.'],
		baixar: { href: '/downloads/ebook-clarividencia.pdf', rotulo: 'Baixar o e-book' },
	},
	...exemplos,
];
