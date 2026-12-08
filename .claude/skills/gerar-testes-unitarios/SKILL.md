---
name: gerar-testes-unitarios
description: Analisa uma classe, função, serviço ou componente e gera testes unitários baseados em requisitos rastreáveis (PROJECT.md, mini-specs e contratos do código), sem alterar o código de produção. Use sempre que o usuário pedir para criar, gerar, escrever ou completar testes ("faça testes dessa classe", "teste esse service", "cubra o brapi.service com testes", "aumente a cobertura de X", "crie o spec"), mesmo que não use a palavra "unitário". Não serve para testes e2e nem para validar testes já escritos.
argument-hint: "[arquivo, classe ou método]"
---

# Gerar testes unitários

Um teste vale pelo defeito que ele consegue pegar: se o comportamento quebrar e o teste continuar verde, ele só ocupa espaço e passa uma falsa segurança.

Quem valida os testes é outra pessoa ou outro agente. Seu trabalho termina em testes executados e em um relatório que permita conferir cada decisão sem refazer sua análise. Não declare os testes como validados.

## Limites

Estes limites existem para que o resultado seja confiável como evidência. Se um deles impedir o trabalho, pare e explique o motivo ao usuário em vez de contorná-lo.

- **Crie e edite apenas arquivos de teste** (`*.spec.ts`) e auxiliares usados somente por testes. Nada de código de produção, configuração (`package.json`, `tsconfig`, `vitest.config`, `angular.json`), schema, migrations ou CI. Isso vale até para uma mudança de uma linha que "só facilita o teste" (exportar uma função, mudar visibilidade, injetar uma dependência): registre como sugestão no relatório.
- **Não instale dependências** sem autorização.
- **Não reescreva o trabalho do usuário.** Pode haver mudanças não commitadas: nunca use `git checkout`, `git restore`, `git stash` ou `git reset`.
- **Não rode comandos que reescrevem o código-fonte**, como `npm run format` ou lint com `--fix`. Se precisar formatar, aponte só para o seu arquivo de teste.
- **Não altere nem apague testes que já existiam**, a menos que o usuário peça. Acrescentar casos ao mesmo arquivo é permitido.
- **Não invente requisitos.** Ver passo 2.

## Passo 1: delimitar o alvo

Identifique o arquivo, classe ou método. Se o pedido for vago ("teste o projeto"), pergunte qual alvo vem primeiro.

Antes de escrever qualquer coisa, guarde o estado atual para comparar no final:

```bash
git status --porcelain
git hash-object <arquivos de produção que serão analisados>
```

## Passo 2: descobrir o que o código deve fazer

Leia o alvo inteiro, suas dependências diretas, quem o chama e os testes existentes. Depois consulte a documentação do produto:

1. `PROJECT.md` na raiz: fonte de verdade para escopo, regras e convenções. Procure as seções ligadas ao alvo, o log de decisões e os itens em aberto (🔶).
2. `docs/mini-specs/`: regras de negócio, critérios de aceite e casos de borda por funcionalidade.
3. `AGENTS.md` ou `README.md` do app: particularidades técnicas.

Se algum não existir, siga em frente e diga isso no relatório.

### De onde vem cada expectativa

Um teste que tira o valor esperado da própria implementação apenas confirma que o código faz o que faz, inclusive os bugs. Por isso, cada caso precisa de uma origem:

| Origem | O que é | Como usar |
|---|---|---|
| **spec** | Regra escrita no `PROJECT.md`, em mini-spec ou dita pelo usuário | Testar a regra, mesmo que o código faça diferente |
| **contrato** | Intenção explícita no código: tipos, nomes, comentários, exceções lançadas, valores de retorno declarados | Testar e citar `arquivo:linha` |
| **atual** | Comportamento observado, sem nada que diga se é intencional | Testar só se for plausível que seja desejado, marcado como caracterização |

Quando não der para saber o que é correto (o que fazer com lista vazia, valor negativo, duplicata), **não escolha uma resposta**: coloque a pergunta no relatório. Um teste chutado vira requisito por acidente.

Itens marcados como em aberto, fora do MVP ou ainda não implementados não são requisitos do alvo.

### Divergências

Registre quando documento e código discordam, ou quando dois documentos discordam entre si. Não resolva sozinho. Se a regra for explícita, se aplicar ao alvo e puder ser observada em um teste unitário, escreva o teste conforme a regra e deixe-o falhar. Se a precedência não for clara (documento possivelmente desatualizado), apenas pergunte.

## Passo 3: planejar os casos

Antes do código, liste os comportamentos do alvo. Para cada método público, passe por estes ângulos e aproveite só os que fazem sentido:

- **Caminho feliz:** a entrada típica produz o resultado esperado.
- **Ramificações:** cada `if`, `continue`, `catch`, `??` e `?.` tem um motivo; qual comportamento ele protege?
- **Limites:** vazio, um item, vários, zero, exatamente no limite e um além dele.
- **Entradas inválidas:** ausente, `null`, `NaN`, formato errado, dado externo incompleto.
- **Falhas de dependência:** rejeição, timeout, resposta parcial. O erro é propagado, convertido ou absorvido?
- **Sucesso parcial:** em lotes, um item ruim derruba os outros?
- **Tempo e fuso:** virada de dia, atrasos, novas tentativas.
- **Dinheiro e arredondamento:** valores que expõem erro de ponto flutuante.

Priorize pelo risco: cálculo financeiro e regra de negócio primeiro, repasse simples por último.

**Cobertura não é objetivo.** Não escreva testes para executar linhas. Um método que apenas repassa a chamada, um módulo ou um getter costumam não merecer teste unitário; liste em "não testado" com o motivo. Se o alvo inteiro for assim, é um resultado válido dizer isso e indicar um teste de integração no lugar.

## Passo 4: decidir o que substituir

Use o objeto real sempre que ele for rápido, determinístico e sem I/O. Substitua apenas o que cruza uma fronteira: rede, banco, sistema de arquivos, relógio, aleatoriedade, variáveis de ambiente.

- Nunca substitua a própria unidade testada nem seus métodos privados.
- Prefira um fake simples em memória a uma sequência de `mockReturnValueOnce`; o `PROJECT.md` pede adapters falsos para serviços externos.
- Se `new Service(fake)` basta, não monte um `TestingModule` ou `TestBed`. Use o container quando o comportamento depender dele (template, injeção, pipes).
- Em um repository que só chama o Prisma, um mock apenas repete a implementação. Diga que o caso pede teste de integração.

Cada substituto precisa de uma justificativa de uma linha no relatório.

## Passo 5: escrever

- Siga as convenções do projeto e dos testes vizinhos (local do arquivo, idioma dos nomes, imports). Se os testes existentes contrariarem o `PROJECT.md`, siga o `PROJECT.md` e mencione.
- O nome descreve condição e resultado: `skips a quote whose ticker has no asset`, e não `should work`.
- Um comportamento por teste, com preparação, ação e verificação visíveis.
- Verifique o que é observável (retorno, erro, dado gravado), não como foi feito.

```ts
// Frágil e fraco: passa mesmo que os dados gravados estejam errados
expect(repository.upsertMany).toHaveBeenCalled();

// Útil: falha se o que seria persistido mudar
expect(savedRows).toEqual([{ assetId: 'a1', close: 10.5 /* ... */ }]);
```

Para os testes não quebrarem sem que o comportamento tenha quebrado:

- Sem rede, banco real, data atual ou fuso da máquina: use datas fixas com offset.
- Sem espera real: `vi.useFakeTimers()`, restaurado ao final.
- Sem dependência de ordem entre testes nem estado compartilhado.
- Verifique contagem de chamadas, ordem ou texto de log só quando isso for o próprio requisito (por exemplo, o número máximo de tentativas).
- Em erros, verifique o tipo e o dado relevante, não a mensagem inteira.
- Garanta que a verificação assíncrona executa: `await expect(...).rejects`. Um `try/catch` sem falha explícita passa quando nada é lançado.
- Evite snapshots para lógica.

Não escreva um teste que possa travar a suíte (laço infinito, promise que nunca resolve): descreva o cenário no relatório.

## Passo 6: executar e diagnosticar

Confirme os comandos no `package.json`. Neste repositório:

| App | Testes | Checagem de tipos |
|---|---|---|
| `api/` (NestJS, ESM: imports terminam em `.js`, usar `vi.fn()`) | `npm test -- <nome-do-arquivo>` | `npx tsc --noEmit --incremental false -p tsconfig.json` (o Vitest não checa tipos) |
| `web/` (Angular) | `npm test -- --no-watch` | feita pelo próprio `npm test` |

Rode o arquivo novo mais de uma vez para pegar instabilidade, e depois a suíte do app.

**Quando um teste falhar, descubra quem está errado antes de tocar em qualquer coisa.**

- **O teste está errado** (preparação incorreta, import, fake incompleto, expectativa que não bate com a fonte citada): corrija e anote a correção.
- **O código está errado** (a fonte do passo 2 sustenta a expectativa): mantenha o teste falhando e reporte.
- **Não dá para decidir:** mantenha como está e pergunte.

A saída do código nunca é, sozinha, motivo para mudar um valor esperado. Para deixar a suíte verde, não use `.skip`, `.todo`, `.fails` ou `.only`, não troque por um matcher mais frouxo, não engula o erro e não aumente timeout. Uma falha bem explicada é um bom resultado; avise que ela quebrará o CI se for commitada.

## Passo 7: revisar antes de entregar

Para cada teste, responda: **qual defeito plausível faria este teste falhar?** Se não houver resposta, remova-o ou reforce a verificação. Remova também casos redundantes, que exercitam o mesmo comportamento com outro valor sem importância.

Depois repita os comandos do passo 1. Os hashes dos arquivos de produção precisam ser idênticos e, no `git status`, só podem ter aparecido arquivos de teste (e o relatório, se pedido).

## Passo 8: relatório

Entregue neste formato, no idioma do usuário. Se o usuário pedir arquivo ou for passar a validação a outro agente, salve também em `docs/test-reports/<alvo>.md`.

```markdown
# Testes gerados: <alvo>

**Situação:** aguardando validação
**Arquivos criados ou alterados:** ...
**Documentos consultados:** ... (seções relevantes, ou o que não foi encontrado)

## Execução
Comandos rodados e resultado real: passaram X, falharam Y. Checagem de tipos: ...

## Casos
| Teste | Origem (spec / contrato / atual) | Referência | Defeito que pegaria |
|---|---|---|---|

## Substitutos usados
| Dependência | Tipo (fake / stub / mock) | Por que não o real |
|---|---|---|

## Falhas encontradas
Para cada uma: esperado, obtido, fonte da expectativa e diagnóstico.

## Divergências e perguntas
Conflitos entre documentos e código; comportamentos sem definição.

## Não testado
O que ficou de fora e por quê; sugestões de integração ou de mudança no código (não aplicadas).

## Integridade
Código de produção inalterado: sim/não (como foi conferido).
```

Seções sem conteúdo levam "nenhum", para o validador saber que foram consideradas. Não apresente percentual de cobertura como prova de qualidade; só meça se o usuário pedir.
