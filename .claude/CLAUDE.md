# Cocar Sagrado: armadilhas

Completa o `CLAUDE.md` da raiz. Cada item é uma armadilha em que o trabalho já caiu neste projeto, anotada quando apareceu.

## Celular

- Cena presa na tela (`position: sticky`) tem altura em `lvh`, não `svh`: quando a barra do Safari encolhe, com `svh` sobra um vão embaixo (19/12/2026, print do iPhone 11).
- `overflow-x: clip` vai também no `html`: só no `body`, o celular alarga a página com o que passa da tela, e `innerHeight` e as contas de rolagem saem erradas (19/12/2026, saída da bola).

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
