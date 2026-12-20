// Gera as fitas de cetim da landing do Matheus: renderiza no Blender 4.5 (cena.py), corta em pedaços e grava
// as imagens em public/matheus/fitas/<versão>/ e as medidas em src/components/matheus/fitas.json.
//   BLENDER=/caminho/do/blender node scripts/fitas/gerar.mjs
// Leva mais de uma hora num notebook e esquenta: o render roda no GitHub (.github/workflows/fitas.yml), repartido
// em fatias (FITAS_FATIA=3/12 só renderiza a fatia 3 de 12). Os renders ficam em FITAS_RENDER (ou na pasta temporária)
// e não são refeitos se já existem: mudou a cena.py, apague essa pasta.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '../..');
const blender = process.env.BLENDER ?? 'blender';
const renders = process.env.FITAS_RENDER ?? join(tmpdir(), 'fitas-render');
const fatia = process.env.FITAS_FATIA?.split('/').map(Number);

// Em metros, as mesmas da cena.py. Na tela, a largura da faixa é que dá a escala.
const medidas = {
	faixa: 0.105, // largura de cada imagem
	topo: 0.34, // altura do topo, onde as fitas saem de baixo da rosa
	pedaco: 0.425, // altura de cada pedaço do trecho que se repete
	pedacos: 12,
	passo: 0.15, // de quanto em quanto as fitas podem acabar
	pontas: 34, // pontas do trecho que se repete; a ponta 0 é a do topo, um passo acima dele
	ponta: 0.3, // altura da imagem das pontas
	emenda: 0.002, // quanto cada imagem sobe por baixo da de cima, só com as fitas, pra emenda não deixar fresta
	rosa: { x: 0.06, y: 0.058, largura: 0.112 },
};
const PX_M = 4000;
const SOBRA = 0.01; // renderiza um pouco além e corta, pra emenda não pegar a beirada do render
const larguras = [200, 300, 420];
const suave = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const pecas = [];
for (const lado of ['e', 'd']) {
	pecas.push({ nome: `${lado}-topo`, par: { lado, y0: 0, y1: -medidas.topo } });
	for (let k = 0; k < medidas.pedacos; k++) {
		const y0 = -medidas.topo - k * medidas.pedaco;
		pecas.push({ nome: `${lado}-p${k}`, par: { lado, y0, y1: y0 - medidas.pedaco } });
	}
	for (let i = 0; i <= medidas.pontas; i++) {
		const linha = -medidas.topo - (i - 1) * medidas.passo;
		pecas.push({ nome: `${lado}-f${i}`, par: { lado, y0: linha, y1: linha - medidas.ponta, corte: linha, peca: i } });
	}
}

mkdirSync(renders, { recursive: true });
for (const [n, { nome, par }] of pecas.entries()) {
	const png = join(renders, `${nome}.png`);
	if (existsSync(png) || (fatia && n % fatia[1] !== fatia[0])) continue;
	console.log(`render ${n + 1}/${pecas.length}: ${nome}`);
	const pedido = { ...par, y0: par.y0 + SOBRA, y1: par.y1 - SOBRA, px_m: PX_M, largura: medidas.faixa, saida: png };
	execFileSync(blender, ['-b', '-P', join(aqui, 'cena.py'), '--', JSON.stringify(pedido)], { stdio: 'ignore' });
	if (!existsSync(png)) throw new Error(`o Blender não gravou ${png}`);
}
if (fatia) process.exit(0);

const arquivos = new Map();
for (const { nome, par } of pecas) {
	const png = join(renders, `${nome}.png`);
	if (!existsSync(png)) throw new Error(`falta o render ${png}`);
	const largura = Math.round(medidas.faixa * PX_M);
	const emenda = par.y0 === 0 ? 0 : Math.round(medidas.emenda * PX_M);
	const altura = Math.round((par.y0 - par.y1) * PX_M) + emenda;
	const { data } = await sharp(png).extract({ left: 0, top: Math.round(SOBRA * PX_M) - emenda, width: largura, height: altura }).raw().toBuffer({ resolveWithObject: true });
	// A sombra some antes da beirada de dentro da imagem (e do pé, nas pontas), senão a beirada aparece como um risco no azul.
	// Na emenda de cima fica só o que é fita: sombra pintada duas vezes escureceria.
	for (let y = 0; y < altura; y++) {
		const pe = par.corte === undefined ? 1 : suave((altura - y) / (0.04 * PX_M));
		for (let x = 0; x < largura; x++) {
			const a = (y * largura + x) * 4 + 3;
			const dentro = (par.lado === 'e' ? largura - x : x + 1) / (0.15 * largura);
			data[a] = y < emenda && data[a] < 235 ? 0 : data[a] * suave(dentro) * pe;
		}
	}
	const inteira = await sharp(data, { raw: { width: largura, height: altura, channels: 4 } }).png().toBuffer();
	for (const l of larguras) {
		arquivos.set(`${nome}-${l}.avif`, await sharp(inteira).resize({ width: l }).avif({ quality: 64, chromaSubsampling: '4:4:4', effort: 6 }).toBuffer());
	}
	// pra navegador sem AVIF
	arquivos.set(`${nome}-300.webp`, await sharp(inteira).resize({ width: 300 }).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toBuffer());
}

const marca = createHash('sha1');
for (const [nome, dados] of arquivos) marca.update(nome).update(dados);
const versao = marca.digest('hex').slice(0, 8);
const base = join(raiz, 'public/matheus/fitas');
rmSync(base, { recursive: true, force: true });
mkdirSync(join(base, versao), { recursive: true });
let peso = 0;
for (const [nome, dados] of arquivos) {
	writeFileSync(join(base, versao, nome), dados);
	peso += dados.length;
}
writeFileSync(join(raiz, 'src/components/matheus/fitas.json'), JSON.stringify({ pasta: `/matheus/fitas/${versao}`, larguras, ...medidas }, null, '\t') + '\n');
console.log(`${arquivos.size} imagens, ${(peso / 1024 / 1024).toFixed(1)} MB, em public/matheus/fitas/${versao}`);
