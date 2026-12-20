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
	['Mediunidade de Cura', 'Hercílio Maes, pelo espírito Ramatís', mediunidadeDeCura, [
		'É o livro para quem quer entender o que acontece por trás de um passe ou de um tratamento espiritual. Ramatís explica a cura passo a passo: como a energia age no duplo etérico, o corpo sutil que envolve o corpo físico, e que papel os chacras têm nisso.',
		'O ponto forte é tratar a cura como um mecanismo que se pode estudar, com causa e efeito. Por isso é tido como um manual clássico do assunto. A leitura é densa e pede calma: rende mais lido aos poucos, capítulo por capítulo.',
	]],
	['Jung na Fronteira do Espírito', 'José Carlos Leal', jungNaFronteiraDoEspirito, [
		'Jung nunca afirmou em público que o espírito sobrevive nem que existe reencarnação. Mesmo assim, a vida dele foi cheia de sonhos, visões e fatos que o espiritismo chamaria de mediúnicos. José Carlos Leal reúne esses episódios e mostra como eles marcaram a obra do psicólogo.',
		'A tese é que Jung chegou até a fronteira e parou ali: viu muito, na própria vida e no consultório, e não deu o último passo. O livro vale para quem gosta de psicologia e de espiritualidade e quer ver as duas conversando com honestidade, sem forçar Jung a dizer o que ele não disse.',
	]],
	['O Livro dos Espíritos', 'Allan Kardec', oLivroDosEspiritos, [
		'É onde o espiritismo começa. Publicado em 1857, o livro é montado em perguntas e respostas: Kardec pergunta, os espíritos respondem, e ele comenta. Passa por Deus, pela alma, pela vida depois da morte, pela reencarnação e pelas leis morais.',
		'O formato ajuda muito. Dá para abrir em qualquer página, ler uma pergunta e ficar com ela o dia inteiro. É mais do que um livro de consulta: a segunda metade, sobre as leis morais e sobre esperanças e consolações, é das que mudam o jeito de olhar a própria vida. Quem quer estudar a espiritualidade com base começa por aqui.',
	]],
	['Nosso Lar', 'Chico Xavier, pelo espírito André Luiz', nossoLar, [
		'André Luiz foi médico no Rio de Janeiro e conta o que encontrou depois de morrer: primeiro anos de sofrimento numa região escura, depois o socorro e a chegada a uma colônia espiritual organizada, com casas, hospitais, trabalho e estudo.',
		'O começo é pesado e pode cansar; depois a leitura flui e fica bonita. O que marca não é a descrição da cidade, e sim a lição: ninguém vira santo por ter morrido, e o título que se tinha na Terra não vale lá. André Luiz precisa reaprender tudo, a começar pela humildade. Saiu em 1944, abre uma série inteira e ainda é a melhor porta de entrada para ela.',
	]],
	['Do Sistema Nervoso à Mediunidade', 'Ary Lex', doSistemaNervosoAMediunidade, [
		'Ary Lex era médico e escreve como médico. Começa pelo corpo, com o sistema nervoso e as glândulas, e só depois sobe para o perispírito, o transe, os fluidos e as operações espirituais. O caminho é o do título: do que a ciência descreve ao que a mediunidade mostra.',
		'O mérito maior é separar as coisas. O capítulo sobre animismo ensina a distinguir o que vem do espírito comunicante do que vem do próprio médium, e isso poupa muito engano. É leitura para quem trabalha com mediunidade e não quer aceitar tudo sem exame.',
	]],
	['Saúde e Ectoplasma', 'Matthieu Tubino', saudeEEctoplasma, [
		'Matthieu Tubino é químico e professor universitário, e olha para o ectoplasma com esse olhar. Parte do que observou em tratamentos espirituais e levanta uma hipótese: essa energia, produzida pelo próprio corpo, pode se acumular e pesar na saúde física e emocional.',
		'O que agrada é a honestidade: ele diz o que viu, o que supõe e o que ainda não sabe explicar. O livro deve ser lido assim, como hipótese de trabalho de um pesquisador, e não como palavra final. Para quem dá passe ou sente o corpo reagir em trabalhos espirituais, traz perguntas boas e cuidados práticos.',
	]],
	['Violetas na Janela', 'Vera Lúcia Marinzeck de Carvalho, pelo espírito Patrícia', violetasNaJanela, [
		'Patrícia morreu jovem e conta, com simplicidade, como foi acordar do outro lado: a casa em que passou a morar, a saudade da família, as primeiras aulas, a vontade de ser útil. Quem escreveu foi a tia dela, a médium Vera Lúcia.',
		'É um livro leve, e essa é a força dele. Não tem teoria pesada nem cena de medo: mostra a morte como mudança de endereço, vista por alguém que foi bem recebida. Consola muito quem perdeu uma pessoa querida e serve de primeiro livro para quem nunca leu nada sobre o assunto. É o começo de uma série de quatro.',
	]],
	['Série Psicológica', 'Divaldo Franco, pelo espírito Joanna de Ângelis', seriePsicologica, [
		'São dezesseis livros em que Joanna de Ângelis aproxima a psicologia da doutrina espírita. Os assuntos são os de consultório: ansiedade, culpa, medo, vazio, conflitos de relacionamento, o encontro consigo mesmo. A base é a psicologia transpessoal, que considera o ser humano também como espírito.',
		'A linguagem é mais elevada e pede atenção, mas cada capítulo é curto e fechado em si. Não precisa ler na ordem: O Homem Integral, Autodescobrimento e Conflitos Existenciais são bons começos. É leitura de vida inteira, para voltar sempre que a questão aparecer.',
	]],
	['A Vida no Mundo Espiritual', 'Geraldo Campetti Sobrinho (coordenação)', aVidaNoMundoEspiritual, [
		'Não é um livro de André Luiz, e sim um guia para estudar os treze volumes da coleção dele. Feito em equipe, traz o resumo de cada capítulo, uma pequena biografia dos personagens e os temas organizados para consulta.',
		'São mais de setecentas páginas, e ninguém lê de uma vez. O uso é outro: ter ao lado enquanto se lê a coleção, para lembrar quem é quem e achar depressa onde cada assunto foi tratado. Ajuda muito quem estuda em grupo ou quer rever a série sem reler tudo.',
	]],
	['O Livro dos Médiuns', 'Allan Kardec', oLivroDosMediuns, [
		'É o manual da mediunidade. Kardec publicou em 1861 e nele organizou tudo o que observou: os tipos de médium, como a faculdade se desenvolve, como as comunicações acontecem e, principalmente, o que pode dar errado.',
		'A parte mais útil é a dos riscos: a obsessão, a mistificação, a vaidade do médium que acredita em tudo o que recebe. Kardec ensina a examinar cada comunicação pelo conteúdo e não pela assinatura. É mais técnico que O Livro dos Espíritos, e quem sente a mediunidade aflorar deveria ler antes de qualquer prática.',
	]],
	['Nos Domínios da Mediunidade', 'Chico Xavier, pelo espírito André Luiz', nosDominiosDaMediunidade, [
		'André Luiz acompanha, do lado espiritual, o trabalho de um grupo mediúnico e descreve o que os encarnados não veem: quem se aproxima, como o pensamento do médium interfere, por que uma mesma mensagem chega limpa por um e turva por outro.',
		'Cada capítulo trata de uma situação: psicofonia, psicografia, vidência, desdobramento, possessão, mediunidade usada sem preparo. O livro valoriza o médium fiel ao compromisso e alerta, sem assustar, para o intercâmbio mal conduzido. É o par ideal de O Livro dos Médiuns: Kardec dá a regra, André Luiz mostra a cena.',
	]],
	['O Guardião da Meia-Noite', 'Rubens Saraceni', oGuardiaoDaMeiaNoite, [
		'Um barão poderoso, dono de terras e de escravos, morre e descobre que tudo o que fez o espera do outro lado. O livro acompanha a queda dele, o longo tempo de sofrimento e o caminho que o leva a se tornar um guardião.',
		'Lê-se como romance, depressa. Por trás da história está uma pergunta séria: existe só castigo ou existe também saída? A resposta desfaz muito preconceito sobre os guardiões e os exus, que aparecem como trabalhadores da Lei e não como figuras do mal. As cenas das regiões sombrias são fortes e devem ser lidas como ensinamento, não ao pé da letra.',
	]],
	['Mãos de Luz', 'Barbara Ann Brennan', maosDeLuz, [
		'Barbara Brennan era física antes de ser terapeuta, e o livro tem esse cuidado. Descreve o campo de energia que envolve o corpo, camada por camada, os chacras e a ligação entre o que a pessoa sente e a doença que aparece, sempre com casos atendidos, desenhos e exercícios.',
		'É grande e detalhado, mais para estudar do que para ler de uma vez. Os desenhos da aura ajudam a entender o que o texto descreve, e os exercícios permitem experimentar em vez de só acreditar. Virou a referência para quem trabalha com cura energética, e continua sendo.',
	]],
	['Mediunidade sem Lágrimas', 'Eliseu Rigonatti', mediunidadeSemLagrimas, [
		'O título já diz a proposta: a mediunidade não precisa ser sofrimento. Rigonatti explica o básico em linguagem de conversa, como a faculdade aparece, como se educa e como levar a doutrina para o dia a dia, sem medo e sem mistério.',
		'A edição atual junta três livros dele. O último é uma curiosidade útil: ensina a falar em público, do tom de voz ao preparo do texto. É dos mais fáceis da lista, bom para quem está começando e se assusta com os livros mais técnicos.',
	]],
	['Missionários da Luz', 'Chico Xavier, pelo espírito André Luiz', missionariosDaLuz, [
		'É o terceiro livro de André Luiz e o mais denso dos primeiros. O centro dele é a reencarnação vista de perto: o planejamento feito antes, a escolha da família, a preparação dos pais e o trabalho dos espíritos que acompanham cada etapa.',
		'Depois dele fica difícil olhar um nascimento como acaso. O livro também trata da mediunidade e dos cuidados com o pensamento, sempre com casos do cotidiano. Pede mais atenção que Nosso Lar, e rende mais para quem já leu os dois anteriores.',
	]],
	['Os Mensageiros', 'Chico Xavier, pelo espírito André Luiz', osMensageiros, [
		'Continua a história de Nosso Lar. André Luiz passa a estudar num centro que prepara espíritos para voltar à Terra com tarefas, e depois desce com um instrutor para acompanhar o trabalho junto dos encarnados.',
		'A parte que mais ensina são os depoimentos de quem voltou sem cumprir o que prometeu: médiuns e trabalhadores que tiveram tudo para acertar e se perderam por vaidade, medo ou dinheiro. Ninguém ali é condenado, mas todos se explicam. É leitura que faz pensar no que cada um veio fazer.',
	]],
	['Sexo e Destino', 'Chico Xavier e Waldo Vieira, pelo espírito André Luiz', sexoEDestino, [
		'É um romance sobre famílias comuns e as escolhas afetivas que amarram umas pessoas às outras: traição, ciúme, desejo, culpa. André Luiz acompanha o drama dos dois lados da vida e mostra o quanto os desencarnados participam do que acontece dentro de uma casa.',
		'O livro não julga. Trata o sexo como força séria, que constrói ou fere conforme o uso, e mostra que toda dor causada pede reparação, nesta vida ou em outra. É dos mais maduros da coleção, escrito a quatro mãos por Chico Xavier e Waldo Vieira, e ganha muito se for lido depois dos primeiros.',
	]],
	['Renúncia', 'Chico Xavier, pelo espírito Emmanuel', renuncia, [
		'A história se passa na França do século XVII. Alcíone é um espírito elevado que escolhe voltar à Terra para ficar perto de quem ama e ajudar quem ficou para trás. A primeira parte apresenta as famílias; na segunda ela se torna o centro de tudo.',
		'É um romance longo, de época, que pede paciência no começo e devolve em emoção. Ensina o que a palavra do título quer dizer de verdade: não é se anular, é amar sem cobrar. Alcíone abre mão do que quer, vez após vez, e nunca se faz de vítima. Poucos livros mostram tão bem o perdão posto em prática.',
	]],
	['Memórias de um Suicida', 'Yvonne A. Pereira', memoriasDeUmSuicida, [
		'Quem narra é um escritor português que tirou a própria vida e conta o que encontrou depois: a dor que não acabou, o longo tempo de perturbação, o socorro e os anos de tratamento e de estudo num hospital do plano espiritual.',
		'O começo é duro, dos mais duros da literatura espírita. Mas o livro não é sobre castigo: a maior parte dele trata da recuperação, e a mensagem é que a vida continua e que ninguém é abandonado. É extenso e denso, bom de ler com calma e, se o momento for difícil, em companhia de alguém.',
	]],
	['No Mundo Maior', 'Chico Xavier, pelo espírito André Luiz', noMundoMaior, [
		'Aqui o assunto é a mente. André Luiz acompanha o instrutor Calderaro em casos de desequilíbrio: obsessão, ideia fixa, depressão, loucura. Em cada um, o livro mostra como o pensamento adoece o corpo e o que há de espiritual por trás do quadro.',
		'É o volume da coleção que mais conversa com a psicologia, e explica de forma simples como o passado, o presente e o ideal convivem dentro de cada pessoa. Tem também um dos momentos mais tocantes da série, o reencontro de André Luiz com o avô. Para quem cuida de gente, é leitura obrigatória.',
	]],
	['Entre a Terra e o Céu', 'Chico Xavier, pelo espírito André Luiz', entreATerraEOCeu, [
		'Tudo começa com a prece de uma pessoa aflita, e dela se abre a história de uma família comum, com ciúme, culpa e mágoas antigas que atravessam mais de uma vida. André Luiz mostra como o socorro espiritual trabalha sobre esse nó, devagar e sem mágica.',
		'É um dos livros mais humanos da coleção. A reencarnação aparece como chance concreta de consertar o que ficou torto entre as mesmas pessoas, e a lição que fica é simples: soltar a mágoa de ontem e fazer o bem de hoje. Bom para quem vive um conflito de família que parece não ter saída.',
	]],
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
