export type Leitura = {
	/** O mesmo do Curumirim: é por ele que a leitura de lá encontra a daqui. */
	slug: string;
	nome: string;
	entrega: string;
	texto: string[];
};

export type Modalidade = {
	slug: string;
	nome: string;
	titulo: string;
	descricao: string;
	/** A primeira abre a página. */
	perguntas: { pergunta: string; resposta: string[] }[];
	leituras: Leitura[];
	fecho?: string;
};

export const modalidades: Modalidade[] = [
	{
		slug: 'baralho-cigano',
		nome: 'Baralho cigano',
		titulo: 'Baralho Cigano Online — Mesa Cigana com a Camila | Cocar Sagrado',
		descricao: 'Leitura de baralho cigano online com a Camila: tiragem por texto, Baralho Cigano com 1 a 3 perguntas e Mesa Cigana Completa por videochamada. Agende pelo site e receba sua leitura em casa.',
		perguntas: [
			{
				pergunta: 'O que é o baralho cigano?',
				resposta: [
					'O baralho cigano é um oráculo direto e acolhedor: cada carta traz um conselho prático sobre amor, trabalho, dinheiro e caminhos. No Cocar Sagrado, a leitura é feita pela Camila e chega até você por texto, áudio gravado ou videochamada.',
				],
			},
			{
				pergunta: 'Para que serve a leitura de baralho cigano?',
				resposta: [
					'A tiragem cigana direciona e aconselha: mostra o que envolve a sua questão, os pensamentos e intenções das pessoas envolvidas e os caminhos mais prováveis. É uma leitura indicada para quem precisa de respostas objetivas: uma dúvida no relacionamento, uma decisão no trabalho, um ciclo que não fecha. Nas mesas amplas (Águas de Oxum, Rosa de Vênus e Mesa Cigana Completa) ela abre um mapa geral, não só uma resposta pontual.',
					'A tiragem aconselha e direciona. Ela não sorteia número da sorte, não promete milagre e não substitui médico, terapeuta nem advogado.',
				],
			},
			{
				pergunta: 'Quem lê o baralho cigano?',
				resposta: [
					'Quem lê o baralho cigano no Cocar Sagrado é a Camila. É ela quem recebe o seu pedido, faz a tiragem no dia marcado e entrega o resultado, que pode ser por texto, em áudio gravado ou no encontro por videochamada.',
				],
			},
			{
				pergunta: 'O que é a mesa cigana?',
				resposta: [
					'Mesa cigana é o nome do jogo, e ele vem em dois tamanhos: de uma a três perguntas avulsas, respondidas em áudio, ou o jogo completo, uma hora ao vivo por videochamada. Quantas cartas abrir a Camila decide ali, olhando o que você trouxe: cinco e o fundo do baralho numa situação ampla, três e o fundo numa pergunta simples, uma só para um conselho curto. Para o amoroso e para você mesma há mesas próprias, agendadas à parte: as Águas de Oxum e a Rosa de Vênus.',
				],
			},
			{
				pergunta: 'Como funciona a leitura de baralho cigano online?',
				resposta: [
					'Você escolhe a leitura no catálogo e o dia. Nas leituras por pergunta, escreve as perguntas no agendamento. No dia marcado a Camila realiza a tiragem e você recebe o resultado: foto do jogo com texto explicativo na tiragem por texto, áudio gravado no Baralho Cigano, ou uma hora de videochamada na Mesa Cigana Completa.',
				],
			},
			{
				pergunta: 'Qual a diferença entre o Baralho Cigano e a Mesa Cigana Completa?',
				resposta: [
					'O Baralho Cigano responde de 1 a 3 perguntas específicas, com a leitura entregue em áudio gravado. A Mesa Cigana Completa é uma consulta ao vivo de uma hora por videochamada, orientando todas as áreas da sua vida.',
				],
			},
			{
				pergunta: 'Preciso estar online na hora da leitura?',
				resposta: [
					'Só na Mesa Cigana Completa, que é por videochamada. Na tiragem por texto e no Baralho Cigano você recebe o resultado pronto, sem precisar estar presente no momento do jogo.',
				],
			},
			{
				pergunta: 'Qual a diferença entre o baralho cigano, o tarô e o búzios?',
				resposta: [
					'O baralho cigano é direto e prático: são 36 cartas com imagens do dia a dia, como a casa, o cachorro e a cobra, que se combinam para contar uma história concreta. É indicado para perguntas pontuais sobre amor, dinheiro, viagem ou um acontecimento específico, quando você quer uma resposta objetiva, e, nas mesas amplas, para um mapa geral da vida.',
					'O tarô tem 78 cartas cheias de símbolo e olha pra dentro: mostra o momento que você vive, os padrões que se repetem e as escolhas que estão com você. Já o búzios não é jogo de cartas: é a voz dos orixás, para a orientação espiritual e as decisões maiores da vida.',
				],
			},
		],
		leituras: [
			{
				slug: 'tiragem-por-texto',
				nome: 'Tiragem por texto',
				entrega: 'Texto',
				texto: [
					'Uma pergunta objetiva, uma tiragem, a foto das cartas e a resposta por escrito.',
				],
			},
			{
				slug: 'baralho-cigano',
				nome: 'Baralho Cigano',
				entrega: 'Áudio gravado, 1 a 3 perguntas',
				texto: [
					'Suas perguntas respondidas pelas cartas, em áudio, uma a uma, com conselho do que fazer.',
				],
			},
			{
				slug: 'aguas-de-oxum',
				nome: 'Águas de Oxum',
				entrega: 'Áudio gravado',
				texto: [
					'Para ver o amor com profundidade: o que a pessoa pensa, sente, pretende e por onde isso vai.',
				],
			},
			{
				slug: 'leitura-dos-mentores',
				nome: 'Leitura dos Mentores',
				entrega: 'Áudio gravado',
				texto: [
					'Quem é o guia mais perto de você, como ele age e a mensagem que ele tem pra você.',
				],
			},
			{
				slug: 'rosa-de-venus',
				nome: 'Rosa de Vênus',
				entrega: 'Áudio gravado',
				texto: [
					'Autoconhecimento: seus caminhos vistos de forma ampla e como melhorar cada um.',
				],
			},
			{
				slug: 'mesa-mediunica',
				nome: 'Mesa Mediúnica',
				entrega: 'Áudio gravado',
				texto: [
					'Leitura do seu campo espiritual: suas mediunidades e parapsiquismos, e como cuidar deles.',
				],
			},
			{
				slug: 'leitura-anual',
				nome: 'Leitura Anual',
				entrega: 'Áudio gravado',
				texto: [
					'O arcano que rege o seu 2027, o fechamento de 2026, forças e desafios, uma pergunta sobre o ano e conselhos.',
				],
			},
			{
				slug: 'mesa-cigana-completa',
				nome: 'Mesa Cigana Completa',
				entrega: 'Videochamada',
				texto: [
					'Uma hora com a Camila e a mesa aberta: todas as áreas da sua vida, ao vivo.',
				],
			},
			{
				slug: 'interpretacao-de-sonhos',
				nome: 'Interpretação de sonhos',
				entrega: 'Áudio gravado',
				texto: [
					'Os símbolos do seu sonho decifrados, um a um. A leitura mostra se ele é psicológico, espiritual ou os dois, e termina com os recados e direcionamentos que ele traz pra você.',
				],
			},
			{
				slug: 'leitura-para-animais-ou-pessoas-desaparecidos',
				nome: 'Leitura para animais ou pessoas desaparecidos',
				entrega: 'Áudio gravado',
				texto: [
					'Pela visão remota, a Camila acessa o que for possível saber sobre o animal ou a pessoa que desapareceu e traz um direcionamento sobre o que encontrou.',
					'Quando alguém some, seja um animal ou uma pessoa, cada hora pesa. Nesta leitura, a Camila usa técnicas de visualização e as cartas pra descrever o lugar onde quem desapareceu pode estar e te orientar no que fazer agora.',
					'A leitura é um auxílio pra sua busca. Continue procurando. Se quem desapareceu é uma pessoa, registre o boletim de ocorrência antes de qualquer outra coisa.',
				],
			},
			{
				slug: 'leitura-sobre-desencarnados',
				nome: 'Leitura sobre desencarnados',
				entrega: 'Áudio gravado',
				texto: [
					'Após 1 ano desde a passagem do ente querido, podemos acessar informações a respeito de como ele está e, a partir disso, te orientamos e aconselhamos. É um portal para você se sentir mais próximo daqueles que nunca te deixaram de verdade. É necessário o nome completo e a data de nascimento do desencarnado.',
				],
			},
		],
		fecho: 'As cartas respondem. O dia quem marca é você.',
	},
	{
		slug: 'cartas-xamanicas',
		nome: 'Cartas xamânicas',
		titulo: 'Cartas Xamânicas Online com a Camila | Cocar Sagrado',
		descricao: 'Leitura xamânica dos quatro pontos cardeais com a Camila: os desafios e as direções da sua vida agora, em áudio gravado, com a foto da mesa aberta.',
		perguntas: [
			{
				pergunta: 'O que são cartas xamânicas?',
				resposta: [
					'Cartas xamânicas são oráculos inspirados no xamanismo. A Camila lê com As Cartas do Caminho Sagrado, de Jamie Sams: 44 cartas que reúnem ensinamentos de tradições nativas da América do Norte. Cada carta traz um ensinamento, e a leitura mostra qual deles o seu momento pede.',
				],
			},
			{
				pergunta: 'O que é a leitura das Quatro Direções?',
				resposta: [
					'Leitura xamânica dos quatro pontos cardeais: os desafios e as direções da sua vida agora. A Camila abre as quatro direções e lê o que cada ponto cardeal traz: o desafio, a força, o que pede atenção e o que vem. Grava a leitura explicando cada direção.',
				],
			},
			{
				pergunta: 'Para que momento ela serve?',
				resposta: [
					'Pra quem sente que está sem rumo e quer ver de onde vem o desafio. Pra quem quer uma leitura de conjunto, com a sabedoria de cada direção. Pra quem busca um olhar xamânico, diferente das cartas ciganas.',
				],
			},
			{
				pergunta: 'O que você recebe?',
				resposta: [
					'Áudio gravado com a leitura e a foto da mesa aberta, no dia agendado, até o fim do dia.',
				],
			},
			{
				pergunta: 'O que preciso enviar?',
				resposta: [
					'Nome completo e data de nascimento.',
				],
			},
			{
				pergunta: 'Qual a diferença entre as cartas xamânicas e o baralho cigano?',
				resposta: [
					'O baralho cigano responde de forma direta sobre uma situação concreta: amor, dinheiro, um acontecimento. As cartas xamânicas olham pro seu caminho: o desafio que você atravessa, a força que você tem e a direção a seguir.',
				],
			},
		],
		leituras: [
			{
				slug: 'quatro-direcoes',
				nome: 'Quatro Direções',
				entrega: 'Áudio gravado',
				texto: [
					'Leitura xamânica dos quatro pontos cardeais: os desafios e as direções da sua vida agora.',
				],
			},
		],
	},
	{
		slug: 'theta-healing',
		nome: 'Thetahealing',
		titulo: 'Thetahealing Online — Sessão por Videochamada | Cocar Sagrado',
		descricao: 'Sessão de Thetahealing online com a Camila: uma hora de videochamada em que você é conduzido à frequência theta, acessando seus registros akáshicos e sua equipe espiritual.',
		perguntas: [
			{
				pergunta: 'O que é Thetahealing?',
				resposta: [
					'Thetahealing é uma técnica de terapia holística em que o consulente é conduzido à frequência theta, o estado de ondas cerebrais entre a vigília e o sono, para acessar seus registros akáshicos e sua equipe espiritual, trabalhando os temas que traz para a sessão.',
				],
			},
			{
				pergunta: 'Para que serve?',
				resposta: [
					'No Thetahealing, você não apenas recebe uma leitura, mas participa dela. Em uma hora de videochamada, a Camila conduz você à frequência theta para acessar seus próprios registros akáshicos e sua equipe espiritual, e reprogramar as crenças que limitam você.',
				],
			},
			{
				pergunta: 'Como é a sessão?',
				resposta: [
					'A sessão é guiada: você traz os temas que deseja trabalhar e recebe as mensagens que a Camila verá e as orientações que forem surgindo. São 30 minutos conversando sobre suas questões e o que gostaria de trabalhar e 30 minutos na onda theta e conversando, tirando dúvidas sobre o que foi visto.',
					'Terapia holística: acompanha, não substitui médico, terapeuta nem advogado, e não promete cura.',
				],
			},
			{
				pergunta: 'O que é a frequência theta?',
				resposta: [
					'O cérebro trabalha em faixas, das mais rápidas às mais lentas. A theta é a que fica entre estar acordado e dormir, e é dela que a sessão é feita.',
				],
			},
			{
				pergunta: 'Preciso ter experiência com meditação?',
				resposta: [
					'Não. A condução é guiada do início ao fim pela Camila. Você só precisa estar em um ambiente calmo, sem interrupções, disposto a participar do processo.',
				],
			},
			{
				pergunta: 'Quantas sessões eu preciso?',
				resposta: [
					'Normalmente, até quatro. Depende de cada pessoa e do que ela está vivendo no momento.',
				],
			},
			{
				pergunta: 'Qual a diferença entre o Thetahealing e a mesa radiônica?',
				resposta: [
					'As duas servem pras mesmas ocasiões de tratamento energético, com ferramentas diferentes. No Thetahealing você participa: é uma sessão ao vivo, em que você medita junto com a Camila. Na mesa radiônica você recebe: a Camila trabalha com o pêndulo e os símbolos e envia a energia pra você.',
				],
			},
		],
		leituras: [
			{
				slug: 'theta-healing',
				nome: 'Thetahealing',
				entrega: 'Videochamada, uma hora',
				texto: [
					'São 30 minutos conversando sobre suas questões e o que gostaria de trabalhar e 30 minutos na onda theta e conversando, tirando dúvidas sobre o que foi visto.',
				],
			},
		],
		fecho: 'Uma hora, ao vivo, na frequência theta.',
	},
	{
		slug: 'registros-akashicos',
		nome: 'Registros akáshicos',
		titulo: 'Registros Akáshicos — Leitura Online | Cocar Sagrado',
		descricao: 'Leitura de Registros Akáshicos online com a Camila: vidas passadas, missão de alma e leitura de futuro, com orientações sobre tudo o que for visto. Agende pelo site e receba em áudio gravado.',
		perguntas: [
			{
				pergunta: 'O que são os Registros Akáshicos?',
				resposta: [
					'Os Registros Akáshicos guardam a memória da sua alma: de onde você vem, o que veio aprender e para onde os seus caminhos apontam. Na leitura, a Camila acessa esses registros para trazer vidas passadas, missão de alma, leitura de futuro e orientações sobre o que for visto.',
				],
			},
			{
				pergunta: 'O que a leitura revela?',
				resposta: [
					'A imersão nos registros costuma responder perguntas que outras leituras não alcançam: padrões que se repetem na sua vida, vínculos que atravessam vidas passadas, o propósito que a sua alma trouxe para esta existência e os caminhos que se desenham à frente. Tudo o que é visto vem acompanhado de orientação prática sobre o que fazer com essas informações.',
					'A leitura traz memória e direção. Ela não promete milagre e não substitui médico, terapeuta nem advogado.',
				],
			},
			{
				pergunta: 'Como funciona a leitura online?',
				resposta: [
					'Você agenda pelo site, informa seu nome, data de nascimento e o que deseja consultar, e escolhe o dia. No dia marcado a Camila realiza a imersão nos seus registros e você recebe a leitura completa em áudio gravado, sem precisar estar online no momento.',
				],
			},
			{
				pergunta: 'Qual a diferença entre Registros Akáshicos e Thetahealing?',
				resposta: [
					'A leitura de Registros Akáshicos é uma imersão feita pela Camila e entregue gravada. No Thetahealing, você participa ao vivo por videochamada: é conduzido à frequência theta para acessar seus próprios registros e sua equipe espiritual, com orientação durante a sessão.',
				],
			},
		],
		leituras: [
			{
				slug: 'registros-akashicos',
				nome: 'Registros Akáshicos',
				entrega: 'Áudio gravado',
				texto: [
					'Vidas passadas, missão de alma, leitura de futuro e orientações sobre o que for visto.',
				],
			},
		],
		fecho: 'A memória da sua alma, lida com calma.',
	},
	{
		slug: 'mesa-radionica',
		nome: 'Mesa radiônica',
		titulo: 'Mesa Radiônica Online com a Camila | Cocar Sagrado',
		descricao: 'Mesa radiônica com a Camila: leitura completa do seu campo espiritual e equilíbrio dos campos sutis, com orientações por escrito e áudio explicativo.',
		perguntas: [
			{
				pergunta: 'O que é a mesa radiônica?',
				resposta: [
					'A Camila faz a leitura completa do seu campo espiritual e usa as ressonâncias da mesa radiônica pra equilibrar os campos sutis. Escreve as orientações em documento e grava um áudio explicando.',
					'A mesa radiônica acompanha: não substitui médico, terapeuta nem advogado, e não promete cura.',
				],
			},
			{
				pergunta: 'Para que serve?',
				resposta: [
					'Pra quem quer uma leitura completa do campo, com tratamento junto. Pra quem sente um desequilíbrio que não passa. Pra quem prefere ter tudo por escrito pra seguir com calma.',
				],
			},
			{
				pergunta: 'O que você recebe?',
				resposta: [
					'Documento em PDF com orientações por escrito e áudio explicativo, no dia agendado, até o fim do dia.',
				],
			},
			{
				pergunta: 'O que preciso enviar?',
				resposta: [
					'Nome completo e data de nascimento.',
				],
			},
			{
				pergunta: 'Qual a diferença entre a mesa radiônica e o Thetahealing?',
				resposta: [
					'As duas servem pras mesmas ocasiões de tratamento energético, com ferramentas diferentes. No Thetahealing você participa: é uma sessão ao vivo, em que você medita junto com a Camila. Na mesa radiônica você recebe: a Camila trabalha com o pêndulo e os símbolos e envia a energia pra você.',
				],
			},
		],
		leituras: [
			{
				slug: 'mesa-radionica',
				nome: 'Mesa Radiônica',
				entrega: 'Documento em PDF e áudio gravado',
				texto: [
					'Leitura completa do seu campo espiritual, com as ressonâncias da mesa radiônica pra equilibrar os campos sutis.',
				],
			},
		],
	},
];
