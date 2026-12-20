import type { ImageMetadata } from 'astro';
import aVidaNoMundoEspiritual from '../../assets/camila/livros/a-vida-no-mundo-espiritual.webp';
import doSistemaNervosoAMediunidade from '../../assets/camila/livros/do-sistema-nervoso-a-mediunidade.webp';
import entreATerraEOCeu from '../../assets/camila/livros/entre-a-terra-e-o-ceu.webp';
import jungNaFronteiraDoEspirito from '../../assets/camila/livros/jung-na-fronteira-do-espirito.webp';
import maosDeLuz from '../../assets/camila/livros/maos-de-luz.webp';
import mediunidadeDeCura from '../../assets/camila/livros/mediunidade-de-cura.webp';
import mediunidadeSemLagrimas from '../../assets/camila/livros/mediunidade-sem-lagrimas.webp';
import memoriasDeUmSuicida from '../../assets/camila/livros/memorias-de-um-suicida.webp';
import missionariosDaLuz from '../../assets/camila/livros/missionarios-da-luz.webp';
import noMundoMaior from '../../assets/camila/livros/no-mundo-maior.webp';
import nosDominiosDaMediunidade from '../../assets/camila/livros/nos-dominios-da-mediunidade.webp';
import nossoLar from '../../assets/camila/livros/nosso-lar.webp';
import clarividencia from '../../assets/camila/livros/o-despertar-espiritual-pela-clarividencia.webp';
import oGuardiaoDaMeiaNoite from '../../assets/camila/livros/o-guardiao-da-meia-noite.webp';
import oLivroDosEspiritos from '../../assets/camila/livros/o-livro-dos-espiritos.webp';
import oLivroDosMediuns from '../../assets/camila/livros/o-livro-dos-mediuns.webp';
import osMensageiros from '../../assets/camila/livros/os-mensageiros.webp';
import renuncia from '../../assets/camila/livros/renuncia.webp';
import saudeEEctoplasma from '../../assets/camila/livros/saude-e-ectoplasma.webp';
import seriePsicologica from '../../assets/camila/livros/serie-psicologica.webp';
import sexoEDestino from '../../assets/camila/livros/sexo-e-destino.webp';
import violetasNaJanela from '../../assets/camila/livros/violetas-na-janela.webp';

export type Peca = {
	nome: string;
	detalhe: string;
	imagem: ImageMetadata;
	alt: string;
	/** A resenha da Camila, um parágrafo por item. */
	texto?: string[];
	baixar?: { href: string; rotulo: string };
};

/** Os que a Camila já leu e indica. A resenha de cada um entra em `texto`. */
const indicados: [nome: string, detalhe: string, imagem: ImageMetadata, texto?: string[]][] = [
	['Mediunidade de Cura', 'Hercílio Maes, pelo espírito Ramatís', mediunidadeDeCura],
	['Jung na Fronteira do Espírito', 'José Carlos Leal', jungNaFronteiraDoEspirito],
	['O Livro dos Espíritos', 'Allan Kardec', oLivroDosEspiritos],
	['Nosso Lar', 'Chico Xavier, pelo espírito André Luiz', nossoLar],
	['Do Sistema Nervoso à Mediunidade', 'Ary Lex', doSistemaNervosoAMediunidade],
	['Saúde e Ectoplasma', 'Matthieu Tubino', saudeEEctoplasma],
	['Violetas na Janela', 'Vera Lúcia Marinzeck de Carvalho, pelo espírito Patrícia', violetasNaJanela],
	['Série Psicológica', 'Divaldo Franco, pelo espírito Joanna de Ângelis', seriePsicologica],
	['A Vida no Mundo Espiritual', 'Geraldo Campetti Sobrinho (coordenação)', aVidaNoMundoEspiritual],
	['O Livro dos Médiuns', 'Allan Kardec', oLivroDosMediuns],
	['Nos Domínios da Mediunidade', 'Chico Xavier, pelo espírito André Luiz', nosDominiosDaMediunidade],
	['O Guardião da Meia-Noite', 'Rubens Saraceni', oGuardiaoDaMeiaNoite],
	['Mãos de Luz', 'Barbara Ann Brennan', maosDeLuz],
	['Mediunidade sem Lágrimas', 'Eliseu Rigonatti', mediunidadeSemLagrimas],
	['Missionários da Luz', 'Chico Xavier, pelo espírito André Luiz', missionariosDaLuz],
	['Os Mensageiros', 'Chico Xavier, pelo espírito André Luiz', osMensageiros],
	['Sexo e Destino', 'Chico Xavier e Waldo Vieira, pelo espírito André Luiz', sexoEDestino],
	['Renúncia', 'Chico Xavier, pelo espírito Emmanuel', renuncia],
	['Memórias de um Suicida', 'Yvonne A. Pereira', memoriasDeUmSuicida],
	['No Mundo Maior', 'Chico Xavier, pelo espírito André Luiz', noMundoMaior],
	['Entre a Terra e o Céu', 'Chico Xavier, pelo espírito André Luiz', entreATerraEOCeu],
];

export const livros: Peca[] = [
	{
		nome: 'O Despertar Espiritual pela Clarividência',
		detalhe: 'Camila Feital Delgado',
		imagem: clarividencia,
		alt: 'Capa do e-book O Despertar Espiritual pela Clarividência',
		texto: ['Um guia delicado para você despertar e desenvolver a sua clarividência. PDF, 44 páginas, gratuito.'],
		baixar: { href: '/downloads/ebook-clarividencia.pdf', rotulo: 'Baixar o e-book' },
	},
	...indicados.map(([nome, detalhe, imagem, texto]) => ({ nome, detalhe, imagem, alt: `Capa do livro ${nome}`, texto })),
];
