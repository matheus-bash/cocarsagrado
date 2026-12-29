import { leiturasAVenda } from '../../../lib/curumirim';
import type { Desenho } from '../desenhos';
import { modalidades } from '../modalidades';

/** O que trouxe a pessoa, e a leitura que responde isso. */
const situacoes: { nome: string; desenho: Desenho; leitura: string }[] = [
	{ nome: 'Preciso decidir', desenho: 'buzio', leitura: 'pergunta-aos-buzios' },
	{ nome: 'Quem são meus orixás', desenho: 'omolu', leitura: 'confirmacao-de-orixas' },
	{ nome: 'Está tudo travado', desenho: 'penca', leitura: 'abertura-de-caminhos' },
	{ nome: 'Quero me entender', desenho: 'louco', leitura: 'pergunta-ao-tarot' },
	{ nome: 'Quero conversar', desenho: 'coruja', leitura: 'consulta-ao-vivo' },
];

/** Só entra na mesa a carta que tem leitura à venda. */
export async function cartasAVenda() {
	const aVenda = (
		await Promise.all(modalidades.map(async ({ slug, leituras }) => (await leiturasAVenda(leituras)).map((leitura) => ({ ...leitura, pagina: `/matheus/${slug}#${leitura.slug}` }))))
	).flat();

	return situacoes.flatMap(({ nome, desenho, leitura }) => {
		const achada = aVenda.find(({ slug }) => slug === leitura);

		return achada ? [{ nome, desenho, leitura: achada }] : [];
	});
}
