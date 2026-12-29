# Cocar Sagrado: armadilhas

Regras de código que valem em todo projeto: @~/.claude/regras-de-codigo.md

Completa o `CLAUDE.md` da raiz. Cada item é uma armadilha em que o trabalho já caiu neste projeto, anotada quando apareceu.

## Celular

- Cena presa na tela (`position: sticky`) tem altura em `lvh`, não `svh`: quando a barra do Safari encolhe, com `svh` sobra um vão embaixo (19/12/2026, print do iPhone 11).
- `overflow-x: clip` vai também no `html`: só no `body`, o celular alarga a página com o que passa da tela, e `innerHeight` e as contas de rolagem saem erradas (19/12/2026, saída da bola).
- Celular se confere na altura que se vê com a barra do navegador (390×664 e 375×553), não na do aparelho: em 390×844 não aparecia desenho em cima de palavra (29/12/2026, roda do Matheus).
- Seção com `overflow: clip` esconde o que passa da largura, e a conta de rolagem de lado dá zero: medir a beirada de cada peça (29/12/2026, preço nas cartas do Matheus).
- Fila com `scroll-snap` corre sozinha atrás de peça com `transform`: desligar o ímã enquanto elas se mexem (29/12/2026, cartas do Matheus).
- Sanfona que fecha a de cima ao abrir a de baixo leva a tocada pra fora da tela: segurar a tocada no lugar, e conferir com `overflow-anchor: none` no `html`, que é como o Safari se comporta (29/12/2026, perguntas e "Ler mais" do Matheus).

## Cena e animação

- Canvas só se pinta depois de medido, e tela de entrada se confere desde o primeiro quadro, não só parada: antes da medida a fumaça saía em listras (19/12/2026, print do iPhone 11).
- O que anda com a página fica preso em coordenadas da página: borda recalculada pela janela a cada quadro parece outro corpo e encolhe na rolagem (19/12/2026, fumaça da bola).
- O que o script esconde na entrada nasce escondido no CSS, senão pisca antes de ele carregar (19/12/2026, lista da página da Camila).
- Cena presa com `scrub` solta da tela ainda atrasada quando se sobe depressa: limitar o atraso pela posição real perto de onde ela solta (19/12/2026, fumaça da bola).
- O que fica preso embaixo (`position: sticky; bottom`) e passa da altura da tela mostra o fim em vez do começo: descontar a altura que sobra (20/12/2026, "Quem é a Camila" depois da bola).
- Peça com `transform` pinta a sombra por cima do texto vizinho e o escurece: o texto leva `position: relative` (20/12/2026, retrato e livros da Camila).
- Cena ligada à rolagem se confere também subindo: o desenho da descida tocado ao contrário pode vir do lado errado, e aí a subida precisa do próprio (20/12/2026, fumaça da volta pra bola).
- Página presa tem que mostrar algo se mexendo desde o primeiro toque, senão parece travada. No iPhone a barra à vista faz o que usa `svh` prender antes do que usa `lvh`: conferir com a tela visível menor que o palco (20/12/2026, volta de "Quem é a Camila" pra bola).
- Rolagem rápida se confere gravando a tela (`Page.startScreencast`): `page.screenshot` com a página andando sai deslocado (19/12/2026, fumaça da bola).
- Saída de segurança (a capa que sai sozinha se o script não vier) se prova barrando os `.js`. A da entrada nunca tinha funcionado: `-global-` em `@keyframes` é do Svelte, e `1ms` com espera longa às vezes não pega no Chrome; usar a duração inteira com `step-end` (29/12/2026, entrada dos búzios).
- O que nasce escondido no CSS com prazo pra aparecer, o script assume assim que carrega, senão aparece antes da hora (29/12/2026, cartas do Matheus).
- Capa por cima da página não esconde a barra de rolagem, e o arquivo que ela espera tem prazo (29/12/2026, entrada dos búzios).
- Traço que cobre a tela se mede pela beirada inteira e se confere contando os pontos que sobram, também em tela larga (29/12/2026, canto branco na troca de página do Matheus).
- Seção que muda de altura sozinha (leitura ou pergunta que abre) pede `ScrollTrigger.refresh(true)`, senão o que depende da rolagem age fora do lugar (29/12/2026, cor do menu do Matheus).
- `gsap.matchMedia` desfaz os `transform` quando a largura muda, mas não as variáveis: recomeçar os dois juntos (29/12/2026, roda ao girar o celular).
- `gsap.ticker.add` com o relógio dormindo já chama a função na mesma hora: deixar tudo pronto antes (29/12/2026, primeiro giro do mouse perdido).
- Voltar pelo navegador devolve a página com a animação no meio do caminho: no `pageshow`, cancelar a que muda de endereço (29/12/2026, troca de página do Matheus).
- Rolagem própria soma as frações do giro: o touchpad manda passos de 1 ou 2 px, e arredondando cada um a página não sai do lugar (29/12/2026, `probe` na página do Matheus).
- Medida estranha tirada com várias páginas de teste abertas juntas se repete com uma só antes de virar defeito: sem placa de vídeo, algumas ficam sem desenhar quadro (29/12/2026, chegada pelo endereço da leitura).

## Desempenho

- Canvas que pinta várias camadas não muda de tamanho entre uma e outra: cada troca faz a página parar e esperar a placa de vídeo (20/12/2026, travadas na rolagem da Camila).
- Cópia de conta pesada no programa da placa de vídeo custa página parada na chegada, enquanto o navegador o prepara: chamar num lugar só, em laço (20/12/2026, 1,5 s na entrada da Camila).
- Trabalho que trava (desenhar a mesa) vai antes de a entrada se mexer, nunca no primeiro toque de rolagem (20/12/2026, travadas na rolagem da Camila).
- Cena que aparece no meio da rolagem fica com `opacity: 0` e `will-change`, não com `visibility: hidden` (nem `autoAlpha`): escondida, o navegador joga fora o que pintou e trava pra pintar tudo de novo (20/12/2026, tranco quando a bola aparece).
- Animação que não acaba para quando sai da tela: flutuando sem ninguém ver, pesa na rolagem inteira (20/12/2026, cartas da abertura da Camila).
- Antes de comparar medida de antes e depois, conferir que a página medida abriu: build em outro disco falha e o servidor entrega página vazia, que parece rápida (20/12/2026, travadas na rolagem da Camila).

## Imagem

- O que tem que parecer tecido de verdade (brilho, dobra, sombra) vem de render ou foto, não de forma em CSS ou SVG, que sai chapada (20/12/2026, estandarte recusado do commit 428490d).
- Imagem com sombra não termina na beirada com sombra: ela some antes, senão a beirada aparece como um risco no fundo (20/12/2026, fitas do Matheus).
- Pedaços de imagem empilhados não se emendam a seco: em tela de escala quebrada a emenda vira um risco. O de baixo sobe por baixo do de cima, só com o que é opaco (20/12/2026, fitas do Matheus).
- `<Picture>` com `display: contents` deixa o `<source>` virar uma linha da grade: escondê-lo (29/12/2026, frase do Matheus).

## Letra

- A Newsreader fica 0,14em acima do meio da própria linha: onde ela divide a faixa com outra peça, `translate: var(--mt-desce)` (29/12/2026, print das perguntas do Matheus).

## Trabalho pesado

- Render ou lote que prende o processador por muito tempo não roda no notebook do Matheus (foi a 98 °C): vai pro GitHub, como em `.github/workflows/fitas.yml`, e antes se pergunta a ele (20/12/2026, pedido do Matheus).

## Rotina neste projeto

A rotina do `host` e os arquivos do `thread` e do `probe` são gerais e moram em `~/.claude/`. Aqui fica só o que é do Cocar Sagrado. Onde este trecho diz diferente deles, vale este.

### Host

#### Quem decide o quê

- Regra de negócio, preço, texto de oferta e o que o consulente vê e paga: é do Matheus. Vira pergunta curta, de sim ou não. No meio de um trabalho em várias etapas, o que as decisões dele já não respondem você decide pelo lado mais seguro pro dinheiro, registra no commit e lista pra ele no fim.
- Decisão técnica grande (cara de desfazer, ou que alguém olharia e acharia que foi erro): é do Matheus. Aqui não vale decidir pelo lado mais seguro, nem no meio de um trabalho em várias etapas: pare e pergunte na hora, antes de delegar.

#### Antes de delegar

- Caminhos que fazem a mesma coisa: página, ilha, componente compartilhado.

#### A pasta

Uma worktree por pedido, com branch própria, saindo da `master`:

```
P=/home/matheus/Projetos/cocarsagrado
W=/home/matheus/Projetos/cocarsagrado-wt-<nome>
git -C $P worktree add -q -b wt/<nome> $W master
cp -a --reflink=auto $P/node_modules $W/node_modules
[ -f $P/.env ] && cp -a $P/.env $W/.env
```

- Dois agentes ao mesmo tempo: uma worktree pra cada, e só quando os arquivos de um não são os do outro.
- Tarefa pequena você faz direto na `master`, sem `thread`, e diz que fez assim. Pequena é documento, configuração, texto, ou código de poucos arquivos que não toca pedido, cupom nem pagamento. A conferência é a mesma do `thread`: o build e os prints se a aparência mudou.

#### Delegar

- Animação e consulta à API contam como tela com regra: Opus, effort médio ou alto.
- Arriscado: pedido, cupom e pagamento.
- O projeto ainda não tem testes: "Testes esperados" não entra no recado.

#### Revisão

- Confira a regra da raiz: o site não calcula dinheiro.
- `npm run build`: vale o resultado do relatório do `thread`, sem rodar de novo. Depois de uma rodada de correção ou de um ajuste seu, rode você o build uma vez antes do commit.
- Decisão técnica grande, em "Perguntas em aberto", vai ao Matheus como a regra de negócio: uma por vez.
- A base, pra conferir "Fica de fora", é a `master`.

#### Commit

- Revisão completa, `probe` respondido e build verde: commite sem esperar ordem, na branch da worktree.
- A mensagem avisa variável nova, dependência nova e configuração de fora. Enquanto o projeto não tiver testes, a mensagem diz que entrou sem teste.
- Traga pra `master` sem commit de merge: `git -C $W rebase master` se a `master` andou, depois `git -C $P merge --ff-only wt/<nome>`.
- Build que quebrou por causa da alteração se corrige antes do commit. Erro que já acontecia antes: não mexa e avise o Matheus.

#### Tela

- Correção de comportamento que não muda o que se vê fica com o build.
- Você olha os prints do relatório por cima, sem abrir o navegador de novo.
- Tudo certo: apague a worktree e a branch (`git -C $P worktree remove $W` e `git -C $P branch -d wt/<nome>`).

#### Subir

- A base remota é a `origin/master`. Só diga "subiu" depois de conferir que o hash está nela.

#### Armadilha nova

- Vai no mesmo commit da documentação ou num commit só dela.

### Thread

Astro 7, React 19 nas ilhas, TypeScript estrito, CSS, GSAP com ScrollTrigger. Só o front: os dados vêm da API do Curumirim.

#### Limites

- A pasta é uma worktree: não toque na pasta principal do projeto.
- O dev em `http://localhost:4321` roda o código da pasta principal, não o da sua. Tela mexida, você tira os prints: suba o `npm run dev` da sua pasta em outra porta (`-- --port <n>`) e abra no navegador sem janela (Playwright em `/home/matheus/Ferramentas/playwright`, `channel: 'chromium'`), em 1366 e 390, com o script e os prints no scratchpad. O script confere sozinho o texto que tem de aparecer, a falta de rolagem de lado e os erros de console. Os prints quem olha é o `host`: não abra as imagens. Terminou, derrube o servidor que subiu.
- Não chame a API de produção do Curumirim pra gravar nada.

#### Como trabalhar

- O projeto ainda não tem testes: não monte a estrutura. Se o pedido traz lógica que pedia teste, diga isso no relatório. Em defeito e em refatoração, a prova é a reprodução na tela ou em script, com a saída de antes e a de depois.

**Comandos da conferência**, na sua pasta:

- `npm run build`: tem de terminar sem erro.
- Erro que já acontecia antes da sua alteração: não mexa, e diga no relatório.

#### Rodada de correção

- Rode o `npm run build` de novo.

#### Relatório

- Os arquivos mexidos e a conferência dos grupos não entram: o `host` lê o diff e repete a conferência na revisão.
- "Prints" diz também o que o script conferiu.

### Probe

- Valem os limites do `thread` acima: a pasta é a worktree do pedido e a tela se abre pelo `npm run dev` da pasta, em outra porta, que você derruba no fim.
- O projeto não tem testes: a prova é o passo na tela ou um script no scratchpad. Não monte estrutura de teste.

## Como este arquivo cresce

Quem grava aqui é o `host`, sem esperar aprovação; o Matheus revisa depois.

Aparece uma armadilha nova quando:

- a revisão achou no código algo que nenhum item acima cobre;
- o build quebrou por causa do código;
- o Matheus trouxe um problema ou mandou refazer um trabalho.

O que a sessão faz:

1. Confere se algum item já cobre. Se cobre e mesmo assim passou, o texto não segurou: vê primeiro se dá pra barrar com tipo ou verificação (seção "Armadilha nova" do `host`); só se não der, melhora o item, não cria outro.
2. Grava uma linha no grupo (cria o grupo se não existe), dizendo o que fazer, com a data e a origem (o commit, a execução ou o pedido) entre parênteses no fim.

Item que deixou de valer (o código mudou, o teste passou a guardar): sai do mesmo jeito.

O `thread` não edita este arquivo. Ele relata a armadilha no relatório, e quem grava é o `host`.
