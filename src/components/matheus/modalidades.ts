import type { Modalidade } from '../camila/modalidades';
import type { Desenho } from './desenhos';

export type ModalidadeDoMatheus = Modalidade & {
	/** Como a leitura chega, em letra pequena acima do nome. */
	formatos: string[];
	/** Na lista da página dele: o que se conta, uma e várias. */
	conta: [string, string];
	/** Os desenhos da modalidade. O primeiro é o principal. */
	desenhos: Desenho[];
	/** O que a pessoa precisa ler antes de chegar no botão de pedir. */
	antes?: { frase: string; textos: { titulo: string; paragrafos: string[] }[] };
};

export const modalidades: ModalidadeDoMatheus[] = [
	{
		slug: 'jogo-de-buzios',
		nome: 'Jogo de búzios',
		titulo: 'Jogo de Búzios Online — Consulta e Leitura em Áudio | Cocar Sagrado',
		descricao: 'Consulta de Jogo de Búzios online com o Matheus: conselho dos orixás, Cabala de Odu, confirmação de Orixás e de Exu. Você agenda pelo site e recebe a leitura sem sair de casa.',
		formatos: ['Áudio gravado', 'PDF', 'Videochamada'],
		conta: ['leitura', 'leituras'],
		desenhos: ['buzio', 'ofa', 'penca', 'ossain', 'serpentes'],
		perguntas: [
			{
				pergunta: 'O que é o jogo de búzios?',
				resposta: [
					'O jogo de búzios é um dos oráculos mais antigos das tradições de matriz africana. Por meio dele, os orixás respondem sobre caminhos, decisões e a sua própria energia.',
				],
			},
			{
				pergunta: 'O que posso perguntar aos búzios?',
				resposta: [
					'O búzios é um jogo de direcionamento: ele aponta o que está acontecendo, o que deve ser feito e quais caminhos estão abertos ou fechados, no amor, no trabalho, na saúde espiritual e nas decisões do dia a dia. Também é pelo búzios que se identificam os orixás que regem a sua cabeça e as entidades que caminham com você.',
					'O búzios dá direção, não profecia. Ele não sorteia número da sorte, não promete milagre e não substitui médico, terapeuta nem advogado.',
				],
			},
			{
				pergunta: 'A previsão do jogo',
				resposta: [
					'O jogo dá a direção, e a previsão vale pra quem caminha por ela. Seguir ou não é escolha sua. Se você escolhe outro caminho, o jogo não te acompanha. Os consulentes que seguiram a orientação e voltaram pra contar relatam bons resultados.',
				],
			},
			{
				pergunta: 'Quem joga os búzios?',
				resposta: [
					'Quem joga os búzios no Cocar Sagrado é o Matheus. É ele quem recebe o seu pedido, realiza o jogo no dia marcado e grava a leitura com a própria voz, ou se encontra com você, na Consulta ao Vivo.',
				],
			},
			{
				pergunta: 'Como funciona o jogo de búzios online?',
				resposta: [
					'Você escolhe a leitura no catálogo, informa nome e data de nascimento (na Pergunta aos Búzios, também as suas perguntas) e agenda o dia. No dia marcado o Matheus realiza o jogo e você recebe a leitura completa em áudio gravado, sem precisar estar online na hora. Na Confirmação de Entidade vem também o documento em PDF, e na Cabala de Odu a imagem da sua cruz. A Consulta ao Vivo é a exceção: acontece por videochamada, com você presente.',
				],
			},
			{
				pergunta: 'A leitura online tem a mesma validade que a presencial?',
				resposta: [
					'Sim. O jogo é realizado da mesma forma, pela mesma pessoa, com o seu nome e a sua data de nascimento em mãos. A distância não interfere na consulta: o que muda é só a forma de entrega, gravada, para ouvir quantas vezes quiser, ou ao vivo, na Consulta ao Vivo.',
				],
			},
			{
				pergunta: 'O que preciso enviar para a consulta?',
				resposta: [
					'Seu nome completo e a data de nascimento e, na Pergunta aos Búzios, as suas perguntas, escritas do seu jeito. Tudo é informado no próprio agendamento pelo site. Para a Consulta ao Vivo, tenha um lugar tranquilo e internet estável na hora.',
				],
			},
			{
				pergunta: 'Qual a diferença entre o búzios, o baralho cigano e o tarô?',
				resposta: [
					'O búzios não é jogo de cartas: é a voz dos orixás. As conchas caem abertas ou fechadas e formam um odu, que já vem com os ensinamentos dos próprios orixás, e só abre o jogo quem passou pelo preparo espiritual para isso. É indicado quando você quer a palavra do orixá sobre o seu destino, uma decisão grande ou uma encruzilhada da vida.',
					'O baralho cigano é direto e prático: são 36 cartas com imagens do dia a dia que contam o que vai acontecer no amor, no dinheiro, numa viagem. O tarô tem 78 cartas cheias de símbolo e olha pra dentro: mostra o momento que você vive, os padrões que se repetem e as escolhas que estão com você.',
				],
			},
			{
				pergunta: 'O que é a cabala de odu?',
				resposta: [
					'A cabala de odu é conta de calendário: da data de nascimento saem seis números, de 1 a 16, e cada número tem nome. A cruz é conta de calendário, não é jogo. O que esse odu diz sobre você é o que o Matheus lê na consulta, com os búzios na mão.',
				],
			},
		],
		leituras: [
			{
				slug: 'conselho',
				nome: 'Conselho',
				entrega: 'Áudio gravado',
				texto: ['Você não faz pergunta nenhuma: os búzios dizem o que precisa ser dito sobre o seu momento.'],
			},
			{
				slug: 'pergunta-aos-buzios',
				nome: 'Pergunta aos Búzios',
				entrega: 'Áudio gravado, 1 a 3 perguntas',
				texto: ['Para decidir com clareza: você pergunta, o jogo diz o que fazer e o que evitar.'],
			},
			{
				slug: 'confirmacao-de-orixas',
				nome: 'Confirmação de Orixás',
				entrega: 'Áudio gravado',
				texto: ['Descubra quem são os seus orixás e como cada um age na sua vida.'],
			},
			{
				slug: 'cabala-de-odu',
				nome: 'Cabala de Odu',
				entrega: 'Áudio gravado e imagem da cruz',
				texto: ['O mapa do seu odu: personalidade, saúde, por onde você ganha e por onde perde.'],
			},
			{
				slug: 'confirmacao-de-entidade',
				nome: 'Confirmação de Entidade',
				entrega: 'Áudio gravado e PDF',
				texto: ['Confirma o seu Exu ou Pombagira, com orientação escrita de como cuidar.'],
			},
			{
				slug: 'consulta-ao-vivo',
				nome: 'Consulta ao Vivo',
				entrega: 'Videochamada',
				texto: ['Uma hora com o Matheus ao vivo, com o jogo aberto pra tudo que você quiser perguntar.'],
			},
		],
		fecho: 'Os búzios respondem. O dia quem marca é você.',
	},
	{
		slug: 'tarot',
		nome: 'Tarot',
		titulo: 'Tarot Online — Pergunta ao Tarot com o Matheus | Cocar Sagrado',
		descricao: 'Suas perguntas respondidas pelo tarô, olhando pra dentro: o momento que você vive, os padrões que se repetem e as escolhas que estão na sua mão.',
		formatos: ['Áudio gravado', '1 a 3 perguntas'],
		conta: ['leitura', 'leituras'],
		desenhos: ['louco', 'espelho', 'coruja'],
		perguntas: [
			{
				pergunta: 'Para que serve uma leitura de tarot?',
				resposta: [
					'Suas perguntas respondidas pelo tarô, olhando pra dentro: o momento que você vive, os padrões que se repetem e as escolhas que estão na sua mão.',
					'É pra quem está numa fase de mudança e quer entender o próprio momento, não só saber o que vai acontecer. Pra quem sente que repete os mesmos padrões e quer enxergar de onde eles vêm. Pra quem tem uma escolha pela frente e quer ver o caminho de cada lado.',
				],
			},
			{
				pergunta: 'Como funciona a leitura de tarot online?',
				resposta: [
					'O Matheus abre uma tiragem de tarô pra cada pergunta. São 78 cartas cheias de símbolo, e cada uma mostra uma camada do que você está vivendo por dentro. Ele grava a resposta explicando carta a carta, e você recebe o áudio no dia agendado, até o fim do dia.',
				],
			},
			{
				pergunta: 'O tarot prevê o futuro?',
				resposta: [
					'A resposta do tarô vai além do "vai acontecer ou não". Ela mostra o caminho, os padrões que se repetem e as escolhas que estão na sua mão.',
				],
			},
			{
				pergunta: 'Tarô, baralho cigano ou búzios?',
				resposta: [
					'O baralho cigano é direto: responde o que vai acontecer no amor, no dinheiro, numa viagem. O tarô olha pra dentro: mostra o momento que você vive e as escolhas que estão com você. E o búzios é a palavra do orixá, pra orientação espiritual e as decisões maiores da vida.',
				],
			},
			{
				pergunta: 'O que preciso enviar?',
				resposta: ['Nome completo, data de nascimento e as suas perguntas, escritas do seu jeito.'],
			},
		],
		leituras: [
			{
				slug: 'pergunta-ao-tarot',
				nome: 'Pergunta ao Tarot',
				entrega: 'Áudio gravado, 1 a 3 perguntas',
				texto: ['O Matheus abre uma tiragem pra cada pergunta e grava a resposta explicando carta a carta.'],
			},
		],
	},
	{
		slug: 'trabalhos-espirituais',
		nome: 'Trabalhos espirituais',
		titulo: 'Trabalhos Espirituais com o Matheus | Cocar Sagrado',
		descricao: 'Adoçamento com a Pombagira Cigana, abertura de caminhos para Ogum, magia de prosperidade com o povo cigano, descarrego e desmanche de feitiço com o Matheus: produtos naturais, sem corte animal, e só o que traz bem pra todos os envolvidos.',
		formatos: ['Fotos', 'Vídeo'],
		conta: ['trabalho', 'trabalhos'],
		desenhos: ['ervas', 'pilao', 'alfazema', 'caracol'],
		perguntas: [
			{
				pergunta: 'O que é um trabalho espiritual?',
				resposta: [
					'Quando uma parte da sua vida precisa de mais força, um trabalho espiritual ajuda. Um trabalho soma força ao que você já está fazendo: ajuda a destravar o que está parado, a proteger o que é seu e a limpar o que pesa.',
					'O Matheus só faz trabalho que traga bem pra todos os envolvidos, inclusive pra você. Trabalho pra prejudicar alguém, a casa não faz.',
					'Trabalho não faz milagre: ele ajuda. E não substitui médico, terapeuta nem advogado.',
				],
			},
			{
				pergunta: 'O que você recebe',
				resposta: [
					'O andamento. Mensagens pelo WhatsApp contando como o trabalho está indo, etapa por etapa.',
					'Fotos e vídeo, no dia. Um vídeo em que o seu nome completo é dito, pra você ver que o trabalho foi feito pra você.',
					'O pós-trabalho. As orientações do que fazer depois: banho de ervas, firmezas ou outra prática, quando o trabalho pedir.',
				],
			},
			{
				pergunta: 'Como funciona',
				resposta: [
					'No site. Escolha o trabalho, preencha seus dados e pague por Pix ou cartão.',
					'No WhatsApp. Você combina com o Matheus o dia do trabalho.',
					'No dia combinado. O Matheus faz o trabalho e te manda as fotos e o vídeo.',
				],
			},
			{
				pergunta: 'O trabalho tem corte animal?',
				resposta: ['Não. Nenhum animal é sacrificado pra fazer um trabalho.'],
			},
			{
				pergunta: 'Quais dados eu preciso mandar?',
				resposta: [
					'Seu nome completo e sua data de nascimento, e os da outra pessoa, se o trabalho envolver alguém. Em casos bem específicos, o Matheus pode pedir mais algum dado.',
				],
			},
			{
				pergunta: 'A outra pessoa precisa saber do trabalho?',
				resposta: ['Não precisa: o trabalho só traz bem, pra você e pra ela. Mas, se ela souber, também não tem problema.'],
			},
			{
				pergunta: 'Posso me prejudicar se eu fizer algum trabalho?',
				resposta: [
					'Não. O trabalho é feito com o máximo de responsabilidade sobre os efeitos causados na vida do consulente e as inclinações que ele oferece. Por isso o Matheus nunca faz trabalhos que causem malefícios.',
				],
			},
		],
		antes: {
			frase: 'A leitura lê a energia. O trabalho mexe nela.',
			textos: [
				{
					titulo: 'O trabalho tem garantia? Em quanto tempo faz efeito?',
					paragrafos: [
						'Ninguém honesto garante resultado de trabalho espiritual, nem dá prazo. O Matheus também não. Ele garante o que está na mão dele: o trabalho é feito, com produtos naturais e frescos, e você recebe as fotos e um vídeo em que o seu nome completo é dito. Quando e como o efeito chega, ele não tem como saber. Se alguém te prometer data e resultado, desconfie.',
					],
				},
				{
					titulo: 'O que o trabalho faz',
					paragrafos: [
						'O trabalho mexe a favor do que é bom pra todos os envolvidos, o que nem sempre é o que foi pedido. Um adoçamento feito em cima de uma obsessão pode afastar as duas pessoas, porque era isso que fazia bem a elas.',
						'Depois do trabalho, a sua parte continua. O casal que fez um adoçamento e ignora as orientações pode voltar a brigar. Quem cortou um laço pode atá-lo de novo. O trabalho abre o caminho, e andar por ele é com você.',
					],
				},
			],
		},
		leituras: [
			{
				slug: 'adocamento',
				nome: 'Adoçamento',
				entrega: 'Fotos e vídeo',
				texto: ['Feito com a Pombagira Cigana, pra casais que estão juntos e querem melhorar a relação e acalmar os conflitos. Se já houve separação, é o de reconciliação.'],
			},
			{
				slug: 'adocamento-para-reconciliacao',
				nome: 'Adoçamento para reconciliação',
				entrega: 'Fotos e vídeo',
				texto: ['Feito com a Pombagira Cigana, pra casais que se separaram ou brigaram e terminaram, e buscam a reconciliação.'],
			},
			{
				slug: 'abertura-de-caminhos',
				nome: 'Abertura de caminhos',
				entrega: 'Fotos e vídeo',
				texto: ['Feita para Ogum, pra abrir o que está travado: trabalho, dinheiro, projetos que não andam.'],
			},
			{
				slug: 'magia-de-prosperidade',
				nome: 'Magia de prosperidade',
				entrega: 'Fotos e vídeo',
				texto: ['Feita com o povo cigano, pra atrair dinheiro e prosperidade pra sua vida.'],
			},
			{
				slug: 'descarrego',
				nome: 'Descarrego',
				entrega: 'Fotos e vídeo',
				texto: ['Pra tirar as energias pesadas: cansaço sem motivo, a sensação de que nada dá certo.'],
			},
			{
				slug: 'desmanche-de-feitico',
				nome: 'Desmanche de feitiço',
				entrega: 'Fotos e vídeo',
				texto: ['Pros casos mais complexos: desfaz feitiço e quebra demanda feitos contra você.'],
			},
			{
				slug: 'corte-de-lacos',
				nome: 'Corte de laços',
				entrega: 'Fotos e vídeo',
				texto: ['Pra se desligar de uma pessoa, energia ou relação que já acabou, mas continua te prendendo.'],
			},
			{
				slug: 'agrado-para-exu-ou-pombagira',
				nome: 'Agrado para Exu ou Pombagira',
				entrega: 'Fotos e vídeo',
				texto: ['Um agrado pro Exu ou pra Pombagira que caminha com você, pra agradecer e fortalecer essa ligação.'],
			},
		],
		fecho: 'Você escolhe, o Matheus faz, e você vê cada etapa.',
	},
];
