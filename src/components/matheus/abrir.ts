/*
 * Na chegada a página pode estar coberta: pelos búzios da entrada ou pelo traço da troca de página.
 * As classes nascem no layout, antes da primeira pintura. O que se mexe na abertura espera a página aparecer.
 */
const { classList } = document.documentElement;

export const coberta = () => classList.contains('mt-entrando') || classList.contains('mt-chegando');

export function quandoAbrir(fazer: () => void) {
	if (coberta()) document.addEventListener('mt:abriu', fazer, { once: true });
	else fazer();
}

export function abrir() {
	document.dispatchEvent(new Event('mt:abriu'));
}

export function descobrir() {
	classList.remove('mt-entrando', 'mt-chegando');
}
