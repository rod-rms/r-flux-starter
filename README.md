# R-FLUX — Plataforma de mapeamento de processos assistida por IA

MVP (versão 1.0) da plataforma que transforma transcrições de reunião em
fluxos BPMN 2.0 editáveis, com rastreabilidade até a fonte, pendências
explícitas quando a IA não tem confiança suficiente, e validação humana
obrigatória antes da aprovação final.

## Como rodar localmente

Pré-requisitos: Node.js 18 ou superior.

```bash
npm install
npm run dev
```

Acesse o endereço mostrado no terminal (normalmente `http://localhost:5173`).

Para gerar a build de produção:

```bash
npm run build
npm run preview
```

## Fluxo implementado nesta fase

Login → Lista de projetos → Criar projeto → Detalhes do projeto → Adicionar
transcrição e documentos → Revisar transcrição → Processamento pela IA →
Revisar informações extraídas → Editor BPMN → Pendências e perguntas da IA →
Biblioteca de artefatos → Validação do processo → Exportação.

Na tela **Adicionar transcrição e documentos**, use o botão "Usar transcrição
de exemplo" para carregar uma transcrição realista pronta (reembolso de
despesas de viagem) e ver o motor de IA em ação sem precisar escrever nada.

## Sobre o motor de IA (importante)

O motor de extração (`src/services/motorIA.ts`) é um mecanismo de regras
determinístico, não uma chamada a um modelo de linguagem externo. Ele
reconhece verbos de ação, condições, sistemas mencionados e exceções no texto
colado. Deliberadamente, sempre que não tem confiança suficiente para afirmar
um fato (responsável, sistema, caminho de decisão), ele registra uma
pendência em vez de inventar a informação — esse é o princípio central do
produto, não um detalhe de implementação.

Isso significa que a qualidade da extração é boa para transcrições no
formato "Nome (Área): fala" e frases com verbos de ação diretos, mas
imperfeita para textos muito distantes desse padrão — nesses casos, o
motor vai gerar mais pendências em vez de menos precisão silenciosa.

## Persistência

Os dados dos projetos ficam salvos no `localStorage` do navegador (via
Zustand + persist). Não há backend nem banco de dados nesta fase — a
arquitetura (ver `src/types/process.ts` e `src/store/useProjetoStore.ts`)
foi desenhada para que um backend real possa ser plugado depois sem
reformular o modelo de dados.

## Estrutura do projeto

```
src/
  types/process.ts         Modelo de dados estruturado (participantes,
                            atividades, gateways, eventos, fluxos, artefatos,
                            pendências, oportunidades de melhoria, versões)
  services/
    motorIA.ts              Motor de extração (heurístico)
    validacaoBPMN.ts         Validação estrutural do diagrama
    exportacao.ts            Geração de BPMN XML, SVG, CSV e relatório textual
    layoutBPMN.ts            Constantes de geometria compartilhadas
  store/useProjetoStore.ts   Estado global (Zustand) com toda a lógica de domínio
  components/
    bpmn/                    Canvas do editor, painel de propriedades, modal de evidência
    layout/                  Navegação (shell principal e shell do projeto)
    comum/                   Badges reutilizáveis
  pages/                     Telas da aplicação
```

## Limitações conhecidas desta fase (documentadas, não escondidas)

- Transcrição de áudio real não está integrada — o texto é colado diretamente.
  A estrutura já separa a "fonte" da "análise", para que um serviço de
  transcrição real possa ser adicionado sem redesenhar o restante do fluxo.
- O editor BPMN é um canvas próprio construído em SVG (não uma biblioteca de
  terceiros), com suporte a arrastar, conectar, editar propriedades e
  zoom — mas não inclui recursos avançados como subprocessos colapsáveis
  ou raias reordenáveis por arrastar.
- A comparação entre versões é quantitativa (contagem de atividades,
  decisões, artefatos e pendências), não um diff visual elemento a elemento.
