# Regiões Vivas — localizações históricas

Prévia isolada em `http://127.0.0.1:5173/prototypes/regions-history/` com
`npm run dev`. A comparação original continua integralmente preservada em
`http://127.0.0.1:5173/prototypes/regions/`.

## Dados e significado

Importa diretamente `docs/referencias/regioes-atendimento-site-antigo.json`,
conforme o relatório correspondente. São 228 registros originais, 216
municípios identificáveis e nove UFs. Nenhum campo ou coordenada da referência
é modificado. A projeção Web Mercator existe somente para posicionar os pontos
no SVG. Os valores originais completos ficam disponíveis no painel.

Os números dos círculos contam registros, incluindo as seis duplicidades.
O clustering usa distância na tela e é apenas uma solução de visualização.
Seu centro médio é a posição do controle de agrupamento, não uma nova
localização da empresa. Aproximar separa pontos distintos. Registros com
coordenadas idênticas continuam juntos e são individualizados no painel.

Município e UF, nomes originais, endereços, número do registro e observações de
zonas/localidades estão disponíveis no painel. A busca também encontra as
referências submunicipais. Filtros por UF selecionam registros, sem pintar ou
atribuir cobertura ao estado. Não existem polígonos comerciais.

## Cartografia e efeitos

`cartography.json` contém divisas públicas do IBGE (Malhas v3, Brasil, UFs,
qualidade mínima), com fonte e URL. Todas as divisas recebem o mesmo tratamento
neutro. São contexto geográfico, não áreas atendidas.

Fluxos entre alguns agrupamentos são decorativos, sem indicar rotas ou atividade
em tempo real. No máximo quatro halos e três fluxos recebem animação ambiente.
Os demais pontos usam iluminação estática. A entrada usa CSS; não há intervalos,
requestAnimationFrame contínuo, renderização por quadro nem serviços externos.
Mudanças de câmera e clusters ocorrem por interação ou redimensionamento.

## Interação e acessibilidade

- Clique/toque/Enter/Espaço selecionam pontos ou agrupamentos e abrem o painel.
- O mapa usa um único ponto de entrada por Tab; setas, Home e End percorrem os
  controles visíveis. A lista pesquisável oferece uma alternativa textual.
- Escape ou Limpar seleção fecham o painel e retornam ao controle de origem,
  com fallback para o controle de zoom se um agrupamento deixou de existir.
- Aproximar estes registros enquadra os pontos do grupo. Os controles +/− e
  direcionais permitem explorar o mapa sem capturar a rolagem da página.
- A visão geral limpa a seleção e restaura o enquadramento do filtro atual.
- Pausar/Retomar controla os efeitos; a entrada pode ser revista.
- IntersectionObserver e visibilidade do documento suspendem efeitos fora da
  viewport ou com a aba oculta. prefers-reduced-motion mostra o mapa estático.
- Em telas menores, o painel fica abaixo do mapa.

## Isolamento

Não há integração com App, Header, vinheta, formulário, Footer ou seções do site.
O HTML é uma entrada de desenvolvimento separada e a montagem exige
`import.meta.env.DEV`. O build público continua usando somente o index.html
principal. Não copie a pasta prototypes para hospedagem pública.

A cobertura atual, seus limites e condições dependem de confirmação do Eric.
Esta prévia não altera o status de publicação dos dados de referência.

## Validação da prévia

Conferida no Chrome em 320, 390, 768, 1024 e 1440 px, sem rolagem horizontal.
Foram verificados os nove filtros, aproximação de agrupamentos, toque emulado,
teclado, retorno de foco, pausa, suspensão fora da viewport e movimento reduzido.
As seis duplicidades e referências de São Paulo, Santos e Camanducaia foram
conferidas no painel. O clustering preserva os 228 IDs sem perda ou duplicação,
e as coordenadas correspondem exatamente ao arquivo de referência.

Lint e build passaram. Os seis arquivos da prévia original foram comparados por
SHA-256 e permanecem idênticos. O bundle público não contém a nova prévia nem
seus dados históricos. Nenhuma dependência foi adicionada.
