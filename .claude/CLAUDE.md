# Cocar Sagrado: armadilhas

Completa o `CLAUDE.md` da raiz. Cada item é uma armadilha em que o trabalho já caiu neste projeto, anotada quando apareceu.

## Celular

- Cena presa na tela (`position: sticky`) tem altura em `lvh`, não `svh`: quando a barra do Safari encolhe, com `svh` sobra um vão embaixo (19/12/2026, print do iPhone 11).
- `overflow-x: clip` vai também no `html`: só no `body`, o celular alarga a página com o que passa da tela, e `innerHeight` e as contas de rolagem saem erradas (19/12/2026, saída da bola).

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

## Trabalho pesado

- Render ou lote que prende o processador por muito tempo não roda no notebook do Matheus (foi a 98 °C): vai pro GitHub, como em `.github/workflows/fitas.yml`, e antes se pergunta a ele (20/12/2026, pedido do Matheus).

## Como este arquivo cresce

Quem grava aqui é o `host`, sem esperar aprovação; o Matheus revisa depois.

Aparece uma armadilha nova quando:

- a revisão achou no código algo que nenhum item acima cobre;
- o build quebrou por causa do código;
- o Matheus trouxe um problema ou mandou refazer um trabalho.

O que a sessão faz:

1. Confere se algum item já cobre. Se cobre e mesmo assim passou, melhora o item, não cria outro.
2. Grava uma linha no grupo (cria o grupo se não existe), dizendo o que fazer, com a data e a origem (o commit, a execução ou o pedido) entre parênteses no fim.

Item que deixou de valer (o código mudou, o teste passou a guardar): sai do mesmo jeito.

O `thread` não edita este arquivo. Ele relata a armadilha no relatório, e quem grava é o `host`.
