/** As quatro páginas dele: o nome inteiro, e o curto que cabe no menu. */
export const paginas = [
	{ href: '/matheus', nome: 'Matheus', curto: 'Início' },
	{ href: '/matheus/jogo-de-buzios', nome: 'Jogo de búzios', curto: 'Búzios' },
	{ href: '/matheus/tarot', nome: 'Tarot', curto: 'Tarot' },
	{ href: '/matheus/trabalhos-espirituais', nome: 'Trabalhos espirituais', curto: 'Trabalhos' },
];

export const paginaDe = (caminho: string) => paginas.find(({ href }) => href === caminho.replace(/\/$/, ''));
