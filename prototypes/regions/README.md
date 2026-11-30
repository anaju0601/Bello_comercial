# Regiões Vivas — prévia de desenvolvimento

Abra `http://localhost:5173/prototypes/regions/` com `npm run dev`.

Esta é uma entrada HTML independente para avaliar composição, movimento e
interação. Não está integrada a `App.tsx`, não altera nenhuma seção aprovada e
não é uma entrada do build de publicação. O módulo inicial só monta em
`import.meta.env.DEV`. Não copie esta pasta para a hospedagem pública.

## Cartografia e dados demonstrativos

A geometria é da API de Malhas v3 do IBGE, UF 35 (São Paulo), mesorregiões,
qualidade mínima. Fonte e URL exata estão em `geography.json`.
Os vértices foram projetados em um SVG estático local. Divisas coincidentes
foram unidas em quatro agrupamentos fictícios para estudo visual.

A escolha de São Paulo é apenas uma base para o protótipo, não uma afirmação
de atendimento. Áreas A–D, pontos e conexões são ilustrativos. Não representam
cidades, clientes, instalações, rotas ou atividade em tempo real.
O aviso de demonstração permanece visível no mapa e no painel.

## Interação

- Clique, toque, Enter ou Espaço selecionam uma área.
- O painel surge sobre a lateral a partir de 1200 px e abaixo do mapa em telas
  menores, para preservar o território selecionado sem sobreposição.
- Escape ou o controle Fechar removem a seleção e devolvem o foco ao seletor.
- A lista de áreas oferece uma alternativa ao toque preciso nos polígonos.
- Pausar/Retomar controla os efeitos. Rever entrada repete a revelação.
- O movimento é suspenso fora da viewport. Movimento reduzido apresenta o
  desenho completo e estático, preservando toda a interação.
- Consultar atendimento apenas explica a futura integração. Não envia dados,
  não navega para um formulário fictício e não modifica o formulário atual.

## Antes da implementação definitiva

Validar com a cliente composição, luminosidade, ritmo e painel. Solicitar ao
Eric regiões e limites, cidades atendidas, exclusões e condições de cobertura,
modalidade/frequência e eventuais conexões logísticas que possam ser mostradas.
Adaptar a geometria ao território confirmado e confirmar a atribuição da base
utilizada. Integrar ao formulário somente após aprovação, com região opcional
estruturada e preservação dos dados preenchidos.

A posição proposta continua entre Estrutura e Processo Comercial. O cabeçalho
da prévia indica esse contexto sem renderizar ou modificar as seções existentes.
