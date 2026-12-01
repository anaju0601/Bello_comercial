# Regiões Atendidas - Onde a Bello chega

## Composição aprovada e integração

A implementação segue o estudo visual 01 aprovado: fundo branco, título centralizado, busca e filtro acima de um mapa escuro amplo, luzes azuis e painel branco exibido somente após seleção. Não foi usada a imagem gerada como mapa ou fonte de dados.

A seção foi inserida entre **Estrutura** e **Processo Comercial**. A sequência apresenta a capacidade operacional, permite explorar localizações e depois explica a jornada de compra. O fundo branco cria uma transição após o azul da seção Estrutura.

Paleta local, sem alterar os tokens do site:

- Azul Bello `#005CAA` nos títulos auxiliares e na ação comercial.
- Azul profundo `#09273F` na base cartográfica.
- Azul `#123B58` na iluminação ambiente da superfície.
- Azul claro `#BFE9FF` nos halos e destaques.
- Branco e tons de cinza do site nos campos e no painel.

## Dados e significado

São **228 registros históricos, 216 municípios identificáveis e nove UFs**, extraídos da referência `docs/referencias/regioes-atendimento-site-antigo.json`. O relatório da recuperação permanece em `docs/referencias/regioes-atendimento-site-antigo.md`.

Coordenadas, IDs, vínculos com municípios, duplicidades e referências submunicipais foram preservados. O arquivo usado pela interface é uma derivação compacta, com status `historical_pending_current_confirmation`. Não há polígonos comerciais, preenchimento de estados como cobertura, rotas logísticas ou indicação de atendimento integral.

O aviso visível informa: “Localizações registradas no mapa histórico da Bello Comercial. A cobertura atual e as condições de atendimento estão sujeitas à confirmação.” A aprovação do design e da implementação não equivale à confirmação comercial dos dados pelo Eric.

As divisas são a cartografia do IBGE já preservada no protótipo histórico. A projeção e os centros dos agrupamentos existem apenas para apresentação; não alteram coordenadas de origem nem representam novas localidades.

## Interação

- Busca por município ou referência local, com ou sem acentos. Exemplos: Monte Verde encontra Camanducaia; Boqueirão encontra Santos; zonas de São Paulo encontram o município correspondente.
- Filtro por UF, restrito aos registros daquela UF. Não representa cobertura estadual.
- Pontos selecionáveis por clique, toque, Enter ou Espaço. Setas, Home e End percorrem os controles do mapa, com apenas uma entrada na sequência de Tab.
- Clicar em um agrupamento abre uma lista alfabética de cidades com filtro por nome e botões de 48 px. Cada município aparece uma vez, mesmo com registros duplicados ou zonas locais. O visitante escolhe a cidade sem precisar acertar novos pontos no mapa. Pode voltar à lista mantendo filtro e rolagem. Se a cidade não estiver naquele grupo, há um atalho que leva a busca para todas as localidades.
- A aproximação continua disponível como alternativa de exploração. Registros na mesma coordenada são preservados nos dados. Referências locais, como zonas de São Paulo e Monte Verde, têm seletores específicos no detalhe da cidade.
- A busca destaca a localidade sem perder a visão territorial. A seleção fica separada dos demais agrupamentos, evitando destacar seu centro como se fosse a coordenada da cidade.
- Painel branco sobreposto no desktop, com lateral escolhida ao abrir e estável durante a navegação pela lista. Abaixo de 960 px, passa para baixo do mapa. Os controles de zoom/pausa ficam fora da área sobreposta. Escape e o botão Fechar removem a seleção e devolvem o foco ao controle de origem ou à busca quando necessário.
- Zoom, arrasto e retorno à visão geral. O mapa permite a rolagem vertical normal da página no celular.
- “Consultar atendimento” preenche Cidade/localidade de atendimento, navega para `#contato` e coloca o campo no foco e na área visível. O campo é opcional e editável, e os demais dados já digitados são mantidos. Uma seleção de grupo exige primeiro escolher uma cidade, evitando preencher uma área ambígua. A busca sem resultado também permite consultar a cidade informada pelo visitante, sem atribuir cobertura a ela.
- Os rótulos de seleção têm posição limitada ao tamanho do mapa para não serem cortados no celular.

## Movimento e desempenho

A cartografia se revela na entrada, as luzes aparecem suavemente e no máximo quatro halos e três fluxos recebem animação ambiente. Os 228 pontos de origem não têm loops de animação individuais. Fluxos são decorativos e não indicam rotas ou atividade em tempo real.

Os efeitos usam CSS, sem intervalos ou loops contínuos de JavaScript. `IntersectionObserver` e a visibilidade do documento suspendem os efeitos fora da tela ou com a aba oculta. Essa pausa não bloqueia a transição do painel de informações. Há controle de pausa e respeito a `prefers-reduced-motion`, com mapa estático e interação preservada.

Não foram adicionadas dependências, mapas remotos, SDKs ou chaves de provedor. Os dados e a geometria são locais.

## Preservação

Os protótipos `prototypes/regions/` e `prototypes/regions-history/`, o relatório histórico e a referência original não foram modificados. Vinheta, logo e demais seções mantêm suas implementações. O formulário e os canais de contato foram atualizados por pedido da cliente. `App.tsx` compartilha apenas a localidade e um identificador de nova consulta, preservando o estado dos demais campos.

O menu fixo, inclusive no celular, segue a ordem: Início, Produtos, Catálogo, Sobre, Regiões, Marcas e Contato. Catálogo fica junto da entrada de Produtos por ser uma página própria. O rodapé também inclui Regiões atendidas entre Estrutura e Processo. Os links continuam retornando à seção correta a partir da página do catálogo.

## Arquivos desta implementação

- `src/App.tsx`: inclusão entre Estrutura e Processo.
- `src/components/forms/QuoteForm.tsx`: campo editável de localidade e foco da nova consulta.
- `src/components/sections/Contact.tsx`: passagem da localidade e exibição dos dois e-mails.
- `src/data/site.ts`: contatos oficiais e navegação ordenada com Regiões.
- `src/components/layout/Footer/Footer.tsx`: link para Regiões na ordem da página.
- `src/services/quoteRequests.ts`: localidade no contrato da solicitação.
- `src/utils/coverageInquiry.ts`: formatação da localidade e contexto na mensagem de envio.
- `src/features/regions/Regions.tsx`: seção, mapa SVG, busca, filtros, painel e interação.
- `src/features/regions/regions.css`: composição, cores, efeitos e responsividade.
- `src/features/regions/mapModel.ts`: projeção, câmera, agrupamentos e busca.
- `src/features/regions/locations.json`: derivação dos registros históricos para apresentação.
- `src/features/regions/cartography.json`: cópia da geometria IBGE já usada no protótipo.
- `scripts/prepare-regions.cjs`: regeneração dos dados derivados sem modificar a referência.
- `scripts/check-regions.cjs`: verificações dos dados e das funções reais do mapa.
- `docs/regioes-atendidas.md`: este registro.

## Verificações

`node scripts/check-regions.cjs`: 228 IDs e coordenadas preservados, 216 municípios, nove UFs, agrupamentos sem perda ou duplicação em seis dimensões e todos os filtros, seis duplicidades preservadas na fonte, busca sem acentos/referências submunicipais, geometrias válidas das 27 UFs. A verificação inclui lista alfabética sem municípios repetidos, filtro por referências locais, formatação da consulta e preservação da mensagem do cliente ao acrescentar contexto de atendimento.

Conferência visual e de geometria em navegador nas larguras 320, 390, 768, 1024, 1440 e 2560 px: sem transbordamento horizontal; painel responsivo; rótulos longos contidos; nove filtros com contagens correspondentes à referência; busca, teclado, abertura/fechamento, retorno de foco, zoom de agrupamentos, pausa dos efeitos e navegação ao contato verificados. Console sem erros ou avisos na conferência.

O movimento reduzido é tratado explicitamente no CSS. O teste de pausa manual confirmou que os efeitos ficam suspensos enquanto o painel continua funcional. A pausa fora da viewport também foi conferida no navegador.

Build: `npm run build` concluído sem erros (TypeScript + Vite, 1.829 módulos). `git diff --check` passou. O arrasto também foi conferido no navegador, com retorno à visão geral. Para abrir localmente, execute `npm run dev` e acesse `http://localhost:5173/#regioes`.

A revisão de usabilidade foi conferida nas mesmas seis larguras: listas com linhas de 48 px, sem transbordamento, painel abaixo do mapa no celular/tablet e sobreposto no desktop. O teste percorreu grupo → filtro de cidades → cidade → formulário; confirmou retorno com rolagem/filtro preservados, localidade preenchida e manutenção de nome e mensagem anteriores. Foram verificados Monte Verde — Camanducaia / MG, busca global de uma cidade fora do grupo, menu móvel, retorno do catálogo à seção Regiões e os links de telefone, WhatsApp e dos dois e-mails. Nenhuma mensagem foi enviada durante os testes.

## Revisão mobile antes do commit final

As seções Regiões, Marcas e Contato usam margens laterais de 16 px no celular. O mapa tem altura proporcional à largura, entre 304 e 384 px, e 272 px em telas baixas na horizontal. O campo de busca do grupo usa fonte de 16 px; as linhas de cidades mantêm 48 px de altura. O painel fica abaixo do mapa, com uma lista rolável ajustada à altura da tela.

A faixa de marcas mantém os cards quadrados de 136 px e gap de 16 px em celulares a partir de 360 px. Abaixo disso, usa 128 px e gap de 12 px, com velocidade contínua equivalente a 40 px/s e emenda idêntica entre as sequências. A área útil maior ajuda a exibir duas marcas sem reduzir excessivamente os logos. O título do contato também recebeu escala específica para telas pequenas.

Conferência no navegador: 320×568, 360×640, 375×667, 390×844, 430×932 e 844×390. Nenhum transbordamento horizontal, imagem quebrada ou interrupção do loop; menu móvel funcional, dois e-mails legíveis, escolha de cidade e preenchimento de localidade preservando nome/mensagem. O nome BELLO foi padronizado nos textos publicados e o selo do hero passou a Distribuidor Atacadista.

## Confirmações comerciais pendentes

Eric deverá confirmar a vigência das localidades, abrangência total/parcial, zonas e localidades específicas, atendimento fora de SP, condições de entrega e eventuais agrupamentos comerciais. Até essa confirmação, os registros continuam apresentados como históricos, sujeitos à consulta.
