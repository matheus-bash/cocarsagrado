/** O que o site lê de cada serviço em `GET /site/servicos`. */
export type ServicoDoCurumirim = {
	slug: string;
	nome: string;
	resumo: string | null;
	ficha: string | null;
	variacoes: { id: number; rotulo: string | null; preco: string | number; num_perguntas: number | null }[];
};

let busca: Promise<Map<string, ServicoDoCurumirim>> | undefined;

/**
 * Os serviços à venda, pelo slug. Sem o endereço do Curumirim no `.env` devolve null.
 * Com o endereço, falha de lá derruba o build: melhor não publicar do que publicar sem as leituras.
 */
export async function servicosDoCurumirim() {
	const endereco = import.meta.env.CURUMIRIM_URL;

	if (!endereco) return null;

	busca ??= fetch(new URL('/site/servicos', endereco), { headers: { Accept: 'application/json' } }).then(async (resposta) => {
		if (!resposta.ok) throw new Error(`O Curumirim respondeu ${resposta.status} ao pedir os serviços.`);

		const { servicos } = (await resposta.json()) as { servicos: ServicoDoCurumirim[] };

		return new Map(servicos.map((servico) => [servico.slug, servico]));
	});

	return busca;
}

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** O menor preço do serviço, do jeito que o Curumirim manda. */
export function precoDoServico({ variacoes }: ServicoDoCurumirim) {
	const precos = variacoes.map(({ preco }) => Number(preco));

	if (precos.length === 0) return null;

	const menor = Math.min(...precos);

	return `${precos.some((preco) => preco !== menor) ? 'a partir de ' : ''}${reais.format(menor)}`;
}

type LeituraDaPagina = { slug: string; nome: string; entrega: string; texto: string[] };

/** Junta o texto da página com o que o Curumirim vende. Ligado a ele, quem manda é ele: a leitura que saiu de venda lá some daqui. */
export async function leiturasAVenda(leituras: LeituraDaPagina[]) {
	const servicos = await servicosDoCurumirim();

	return leituras.flatMap(({ slug, nome, entrega, texto }) => {
		const servico = servicos?.get(slug);

		if (servicos && !servico) return [];

		return [
			{
				slug,
				entrega,
				nome: servico?.nome ?? nome,
				texto: servico?.resumo ? [servico.resumo, ...texto.slice(1)] : texto,
				ficha: servico?.ficha,
				preco: servico && precoDoServico(servico),
			},
		];
	});
}
