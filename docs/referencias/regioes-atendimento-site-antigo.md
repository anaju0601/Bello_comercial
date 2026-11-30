# Regiões de atendimento — investigação do site antigo da Bello Comercial

Consulta realizada em **25/11/2026**, fuso America/Sao_Paulo. Documento de referência, sem integração ao site ou ao protótipo.

## 1. Resultado e limites da recuperação

Foi recuperada integralmente a lista de **228 marcadores** que alimenta a página pública [Região de entrega](https://www.bellocomercialsp.com.br/regico-de-entrega). Há **222 títulos distintos**, considerando espaços externos e caixa, e **216 municípios identificáveis em nove UFs** depois de separar seis repetições e seis referências submunicipais.

**Não foram encontrados nomes de regiões comerciais, agrupamentos regionais, polígonos de atendimento, rotas ou condições de entrega.** O site apresenta uma única coleção de pontos. As UFs abaixo são uma organização editorial dos endereços publicados, e não regiões oficiais da empresa.

A recuperação dos registros do mapa está completa. A definição territorial/comercial está incompleta na própria fonte. A presença de um marcador não comprova cobertura integral de um município ou estado, e a informação publicada no site antigo ainda precisa ser confirmada como atual pelo Eric.

## 2. Método e fontes

### Navegador e conteúdo visual

A página foi aberta e examinada visualmente no navegador. Exibe um mapa Google em modo satélite/híbrido, com marcadores vermelhos distribuídos por parte do Brasil e forte concentração em São Paulo. Os pontos se sobrepõem na escala inicial. Um marcador foi aberto no navegador e mostrou **Mongaguá**, consistente com o registro 140 (índice de origem 139). A inspeção visual confirmou o comportamento de seleção, sem depender da leitura dos rótulos do mapa-base.

Os nomes finais foram extraídos dos dados textuais estruturados, não de OCR nem da aproximação entre um pino e um rótulo de cidade. Assim, não há nomes incluídos exclusivamente por leitura visual incerta. Rótulos do mapa-base como capitais ou países não foram interpretados como atendimento da Bello.

### HTML, JavaScript, dados dinâmicos e assets

- O HTML contém `window._site.pages[5].sections[0].binding.locations`, com 228 objetos e os campos `title`, `address`, `description`, `coordinate` e `marker`. A seção tem categoria `poi`.
- O script da página inicializa o componente e transmite `mapData.locations` ao iframe por `postMessage`.
- O iframe `poi-express-142.html` usa `renderMarkers` para criar os pinos e os respectivos balões `maps.InfoWindow`. Os títulos e as descrições vêm da lista recuperada.
- Todos os marcadores usam `marker: "default"`; as 228 descrições estão vazias. Não há separação por cor ou metadado de região comercial.
- O HTML tem duas imagens, ambas versões da logo, um iframe e nenhum SVG inline. O SVG referenciado efetivamente pelo mapa é apenas o pino vermelho genérico. A cartografia de fundo é fornecida pelo Google Maps.
- Não foi encontrada geometria de cobertura da Bello em SVG, GeoJSON, KML ou polígonos nos dados da seção e no componente examinado. As divisas vistas no fundo são cartografia do provedor.
- O runtime do construtor e o SDK de métricas são recursos genéricos de funcionamento. Não foram usados como fonte de cobertura. Não foram copiados tokens, chaves do provedor ou SDKs para o arquivo de referência.

### Catálogo de fontes

- **S1** — [pagina_publicada_e_dados_primarios](https://www.bellocomercialsp.com.br/regico-de-entrega). 228 registros no HTML da página. Campos marker, address, description, title e coordinate preservados em sourceMarkers[].raw. Localizador: `window._site.pages[5].sections[0].binding.locations`.
- **S2** — [script_da_pagina](https://www.bellocomercialsp.com.br/regico-de-entrega.af47df0a.js). Código de inicialização do mapa e envio de mapData.locations ao iframe por postMessage.
- **S3** — [componente_do_mapa](https://components.mywebsitebuilder.com/extern/maps-app/poi-express-142.html). renderMarkers cria um maps.Marker por registro e usa title/description em maps.InfoWindow. Não define áreas de cobertura.
- **S4** — [icone_svg_do_marcador](https://storage.googleapis.com/wzreponsiveeditor-static-latest/images/maps/default_red.svg). Ícone genérico de pino, sem geometria territorial da Bello.
- **S5** — [pagina_complementar](https://www.bellocomercialsp.com.br/). Horário de funcionamento. Não é frequência de entrega.
- **S6** — [pagina_complementar](https://www.bellocomercialsp.com.br/localizacao). Mapa de localização; não acrescenta agrupamentos de cobertura.
- **S7** — [pagina_complementar](https://www.bellocomercialsp.com.br/nossa-histsria). Seção Sobre a Bello com conteúdo EM BREVE; não acrescenta cobertura.
- **S8** — [pagina_complementar](https://www.bellocomercialsp.com.br/contate-nos). Formulário de contato sem frequência, modalidade ou limites de entrega.

### Rastreabilidade por cidade

Cada município no JSON aponta para `sourceMarkerIds`. Cada marcador preserva o objeto publicado em `raw`, o índice humano `sourceIndex` (1 a 228), o caminho de origem com índice JavaScript (0 a 227), o endereço e as coordenadas. Todos os municípios e localidades abaixo têm como fonte primária **S1**. S2 e S3 comprovam como esses registros são apresentados no mapa.

## 3. Municípios mencionados, organizados por UF

| UF | Estado | Marcadores publicados | Municípios distintos |
|---|---|---:|---:|
| SP | São Paulo | 187 | 178 |
| MG | Minas Gerais | 15 | 12 |
| GO | Goiás | 2 | 2 |
| RS | Rio Grande do Sul | 9 | 9 |
| PR | Paraná | 5 | 5 |
| SC | Santa Catarina | 4 | 4 |
| ES | Espírito Santo | 3 | 3 |
| MT | Mato Grosso | 1 | 1 |
| RJ | Rio de Janeiro | 2 | 2 |
| **Total** | **9 UFs** | **228** | **216** |

### São Paulo (SP) — 178 municípios

Fonte de todos os nomes: **S1**, campo `locations`. Os números entre colchetes identificam os registros de origem, com numeração iniciando em 1.

- Aguaí [12]
- Águas de Lindóia [13]
- Americana [10]
- Amparo [14]
- Angatuba [15]
- Araçariguama [16]
- Araçatuba [17, 22]
- Araçoiaba da Serra [23]
- Araraquara [24]
- Araras [25]
- Artur Nogueira [27]
- Arujá [28]
- Atibaia [30]
- Avaré [31]
- Barretos [33]
- Barrinha [34]
- Barueri [35]
- Bauru [36]
- Bertioga [39]
- Biritiba Mirim [40]
- Bocaina [43]
- Boituva [44]
- Bom Jesus dos Perdões [45]
- Botucatu [47]
- Bragança Paulista [48]
- Cabreúva [49]
- Caçapava [51]
- Caieiras [50]
- Cajamar [52]
- Campinas [3]
- Campo Limpo Paulista [54]
- Campos do Jordão [55]
- Capivari [56]
- Caraguatatuba [57]
- Castilho [60]
- Catanduva [61]
- Cerqueira César [65]
- Cerquilho [66]
- Conchal [67]
- Conchas [68]
- Cordeirópolis [69]
- Cotia [71]
- Cravinhos [72]
- Descalvado [75]
- Diadema [76]
- Divinolândia [77]
- Dois Córregos [78]
- Dourado [79]
- Dracena [80]
- Elias Fausto [81]
- Embu das Artes [82]
- Ferraz de Vasconcelos [84]
- Franca [87]
- Francisco Morato [88]
- Franco da Rocha [89]
- Garça [90]
- Guararema [92]
- Guaratinguetá [93]
- Guarujá [94]
- Guarulhos [95]
- Holambra [96]
- Hortolândia [97]
- Iaras [98]
- Ibiúna [99]
- Ilhabela [100]
- Indaiatuba [101]
- Iracemápolis [102]
- Itapetininga [104]
- Itapeva [105]
- Itapevi [106]
- Itapira [107]
- Itápolis [108]
- Itaquaquecetuba [109]
- Itatiba [110]
- Itu [111]
- Itupeva [112]
- Ituverava [113]
- Jaboticabal [114]
- Jacareí [115]
- Jaguariúna [117]
- Jales [118]
- Jandira [119]
- Jarinu [120]
- Jaú [121]
- Joanópolis [122]
- Jumirim [123]
- Jundiaí [5]
- Laranjal Paulista [125]
- Leme [126]
- Limeira [127]
- Lorena [128]
- Louveira [6]
- Mairinque [129]
- Mairiporã [130]
- Matão [132]
- Mauá [133]
- Miracatu [134]
- Mirassol [135]
- Mogi das Cruzes [136]
- Mogi Guaçu [137]
- Mogi Mirim [138]
- Monções [139]
- Mongaguá [140]
- Morungaba [144]
- Nazaré Paulista [145]
- Nova Odessa [147]
- Osasco [148]
- Ourinhos [149]
- Pardinho [150]
- Paulínia [151]
- Pedra Bela [152]
- Pedreira [153]
- Peruíbe [154]
- Pilar do Sul [155]
- Pindamonhangaba [156]
- Pinhalzinho [157]
- Piracaia [158]
- Piracicaba [159]
- Piraju [160]
- Pirapora do Bom Jesus [161]
- Pirassununga [162]
- Porto Feliz [166]
- Porto Ferreira [167]
- Praia Grande [168]
- Presidente Prudente [169]
- Queluz [170]
- Registro [171]
- Ribeirão Bonito [172]
- Ribeirão do Sul [173]
- Ribeirão Preto [9, 174]
- Rio Claro [175]
- Rio das Pedras [176]
- Saltinho [178]
- Salto [179]
- Santa Bárbara d'Oeste [180]
- Santa Cruz da Conceição [181]
- Santa Fé do Sul [182]
- Santa Rita do Passa Quatro [183]
- Santa Rosa de Viterbo [184]
- Santana de Parnaíba [185]
- Santo André [186]
- Santo Antônio de Posse [187]
- Santo Antônio do Pinhal [188]
- Santos [2, 46] — inclui referências específicas listadas na seção 4.
- São Bernardo do Campo [189, 190]
- São Caetano do Sul [191]
- São Carlos [64, 192]
- São João da Boa Vista [193]
- São José do Rio Preto [195]
- São José dos Campos [194]
- São Miguel Arcanjo [197]
- São Paulo [1, 18, 19, 20, 21] — inclui referências específicas listadas na seção 4.
- São Roque [198]
- São Sebastião [199]
- São Vicente [200]
- Serra Negra [202]
- Sertãozinho [203]
- Socorro [204]
- Sorocaba [7]
- Sumaré [205]
- Suzano [206]
- Taboão da Serra [207]
- Tatuí [208]
- Taubaté [209]
- Tietê [210]
- Torrinha [211]
- Tremembé [212]
- Tuiuti [214]
- Tupi Paulista [215]
- Ubatuba [216]
- Valinhos [220]
- Vargem [221]
- Vargem Grande do Sul [222]
- Vargem Grande Paulista [223]
- Várzea Paulista [224]
- Vinhedo [225]
- Votorantim [227]
- Votuporanga [228]

### Minas Gerais (MG) — 12 municípios

Fonte de todos os nomes: **S1**, campo `locations`. Os números entre colchetes identificam os registros de origem, com numeração iniciando em 1.

- Andradas [4]
- Belo Horizonte [37]
- Camanducaia [53, 142] — inclui referências específicas listadas na seção 4.
- Caxambu [62]
- Extrema [83]
- Jacutinga [8, 116]
- Monte Sião [141]
- Montes Claros [143]
- Poços de Caldas [163]
- Três Pontas [213]
- Uberaba [217, 218]
- Uberlândia [219]

### Goiás (GO) — 2 municípios

Fonte de todos os nomes: **S1**, campo `locations`. Os números entre colchetes identificam os registros de origem, com numeração iniciando em 1.

- Abadia de Goiás [11]
- Corumbá de Goiás [70]

### Rio Grande do Sul (RS) — 9 municípios

Fonte de todos os nomes: **S1**, campo `locations`. Os números entre colchetes identificam os registros de origem, com numeração iniciando em 1.

- Arroio do Meio [26]
- Bento Gonçalves [38]
- Carlos Barbosa [58]
- Caxias do Sul [63]
- Flores da Cunha [85]
- Garibaldi [91]
- Lajeado [124]
- Porto Alegre [165]
- São Luiz Gonzaga [196]

### Paraná (PR) — 5 municípios

Fonte de todos os nomes: **S1**, campo `locations`. Os números entre colchetes identificam os registros de origem, com numeração iniciando em 1.

- Astorga [29]
- Cascavel [59]
- Curitiba [74]
- Maringá [131]
- Ponta Grossa [164]

### Santa Catarina (SC) — 4 municípios

Fonte de todos os nomes: **S1**, campo `locations`. Os números entre colchetes identificam os registros de origem, com numeração iniciando em 1.

- Balneário Piçarras [32]
- Blumenau [41]
- Florianópolis [86]
- Itajaí [103]

### Espírito Santo (ES) — 3 municípios

Fonte de todos os nomes: **S1**, campo `locations`. Os números entre colchetes identificam os registros de origem, com numeração iniciando em 1.

- Boa Esperança [42]
- Serra [201]
- Vitória [226]

### Mato Grosso (MT) — 1 municípios

Fonte de todos os nomes: **S1**, campo `locations`. Os números entre colchetes identificam os registros de origem, com numeração iniciando em 1.

- Cuiabá [73]

### Rio de Janeiro (RJ) — 2 municípios

Fonte de todos os nomes: **S1**, campo `locations`. Os números entre colchetes identificam os registros de origem, com numeração iniciando em 1.

- Nova Friburgo [146]
- Rio de Janeiro [177]

## 4. Localidades e zonas que não são municípios adicionais

| Registro | Título publicado | Município / UF | Observação |
|---:|---|---|---|
| 18 | São Paulo Zona Sul | São Paulo / SP | Endereço geocodificado aponta Vila Santa Catarina. Não há polígono que delimite a zona. |
| 19 | São Paulo Zona Oeste | São Paulo / SP | Endereço geocodificado aponta Jardim Everest. Não há polígono que delimite a zona. |
| 20 | São Paulo Zona Leste | São Paulo / SP | Título diz Zona Leste; endereço geocodificado diz East Zone 2 / Cidade Patriarca. Alcance da indicação é indefinido. |
| 21 | São Paulo Zona Norte | São Paulo / SP | Endereço geocodificado aponta Conj. Hab. Vila Nova Cachoeirinha. Não há polígono que delimite a zona. |
| 46 | Boqueirão Santos | Santos / SP | Município Santos explicitado no título e no endereço. Não equivale a um município separado. |
| 142 | Monte Verde | Camanducaia / MG | Município Camanducaia explicitado no endereço. O cadastro não fornece classificação administrativa nem limites. |

Essas referências foram preservadas, sem transformá-las em seis cidades adicionais ou em regiões comerciais oficiais. O município-pai consta explicitamente no endereço publicado.

## 5. Duplicidades e normalizações

| Município | Registros publicados repetidos | Coordenadas |
|---|---|---|
| Jacutinga / MG | 8, 116 | Idênticas |
| Ribeirão Preto / SP | 9, 174 | Idênticas |
| Araçatuba / SP | 17, 22 | Idênticas |
| São Carlos / SP | 64, 192 | Idênticas |
| São Bernardo do Campo / SP | 189, 190 | Idênticas |
| Uberaba / MG | 217, 218 | Idênticas |

As seis entradas extras foram deduplicadas apenas no índice de municípios. Todos os 228 registros originais continuam no JSON.

| Título de origem | Nome de referência | Fundamento / cuidado |
|---|---|---|
| Jundiai | Jundiaí | Padronização apoiada no título/endereço publicado; grafia original preservada em `raw`. |
| Ribeirão preto | Ribeirão Preto | Padronização apoiada no título/endereço publicado; grafia original preservada em `raw`. |
| Águas de Lindoia | Águas de Lindóia | Padronização apoiada no título/endereço publicado; grafia original preservada em `raw`. |
| Caxambu MG | Caxambu | Padronização apoiada no título/endereço publicado; grafia original preservada em `raw`. |
| Moji-Mirim | Mogi Mirim | Padronização apoiada no título/endereço publicado; grafia original preservada em `raw`. |
| Ribeirão do Sul, | Ribeirão do Sul | Padronização apoiada no título/endereço publicado; grafia original preservada em `raw`. |

Também foram removidos espaços externos de títulos no índice. Não foi realizada validação cadastral independente de nomes/códigos IBGE. Nenhum município foi acrescentado por proximidade ou por pertencer a uma região metropolitana.

## 6. Dúvidas, inconsistências e dados ausentes

- **Atualidade da cobertura.** O site é fonte oficial histórica/publicada, mas não informa revisão, vigência ou se todos os 216 municípios continuam atendidos.
- **Regiões comerciais ausentes.** Não há nomes como Interior, Grande São Paulo ou Sul definidos pela Bello. Não se criaram esses agrupamentos.
- **Abrangência intramunicipal.** Pontos como Americana (Vila Praia Azul), Cotia (Caucaia do Alto), Jacareí (Parque Meia Lua), Sertãozinho (Cruz das Posses), Suzano (Palmeiras de São Paulo), Pirapora do Bom Jesus (Parque das Avencas/Jardim Bom Jesus) e as zonas de São Paulo têm endereços de localidades dentro do município. Não se pode concluir atendimento integral nem atendimento restrito apenas àquela localidade.
- **Zona Leste.** O título genérico Zona Leste contrasta com o endereço East Zone 2 / Cidade Patriarca. É necessário confirmar a intenção e o limite.
- **Homônimos.** Boa Esperança foi associada a ES, Cascavel e Astorga a PR, Lajeado a RS, Caxambu e Jacutinga a MG porque os endereços publicados explicitam esses estados. Não se escolheu a cidade mais próxima de São Paulo.
- **Frequência, prazo, modalidade, pedido mínimo, restrições e rotas.** Ausentes dos 228 campos de descrição e das páginas complementares examinadas.
- **Horário de funcionamento.** A página inicial informa segunda a sexta, 07:30–17:30, com sábado/domingo fechados. Isso é horário de funcionamento, não calendário de entregas.
- **Conteúdo padrão do construtor.** Há textos/valores de template em configurações de páginas complementares, inclusive coordenadas genéricas na seção de horário. Eles não foram usados para atribuir cobertura, base logística ou municípios. A página Nossa história mostra EM BREVE.
- **Limites e coordenadas.** Coordenadas pontuais foram recuperadas em todos os registros, mas nenhum limite operacional foi encontrado. Não derivar polígonos por envoltória, estados inteiros ou municípios próximos.

## 7. Estrutura JSON sugerida e arquivo preparado

Arquivo: `regioes-atendimento-site-antigo.json`. É uma referência documental fora de `src` e `public`, não importada pelo site nem pela prévia.

```json
{
  "schemaVersion": "1.0",
  "referenceOnly": true,
  "publicationApproved": false,
  "completeness": {
    "publishedMarkerArrayRecovered": true,
    "municipalityNamesAndStatesRecovered": true,
    "officialCommercialRegionsRecovered": false,
    "coverageBoundariesRecovered": false,
    "deliveryConditionsRecovered": false
  },
  "counts": {
    "sourceMarkers": 228,
    "uniqueMarkerLabels": 222,
    "duplicateExtraRecords": 6,
    "submunicipalReferences": 6,
    "municipalities": 216,
    "states": 9
  },
  "officialCommercialRegions": [],
  "referenceStateIndex": "índice editorial por UF, com municipalityIds",
  "municipalities": "216 municípios; cada item contém referências aos marcadores, geometry null e condições null",
  "sourceMarkers": "228 registros originais preservados, com sourcePath, UF e coordenadas",
  "sources": "catálogo de fontes",
  "duplicateGroups": "seis grupos repetidos"
}
```

Os textos acima descrevem a estrutura; o arquivo JSON real contém os arrays completos e tipados por seus próprios valores. `officialCommercialRegions` fica vazio até confirmação. `coverageGeometry`, `officialCommercialRegionId`, `deliveryFrequency` e `serviceMode` ficam `null`; `wholeMunicipalityCoverageConfirmed` e `publicationApproved` ficam `false`. O indicador `municipalityNamesAndStatesRecovered` se refere à identificação a partir dos títulos/endereços publicados, não a uma certificação cadastral.

Para a versão futura do mapa, Eric deverá definir cada região com ID, nome, municípios/referências locais incluídos, exclusões, abrangência, eventual geometria e condições de atendimento. Esse agrupamento poderá apontar para os IDs dos municípios já recuperados, mantendo a origem auditável.

## 8. Confirmações a solicitar ao Eric

1. Confirmar quais dos municípios e localidades publicados continuam atendidos.
2. Informar nomes e composição das regiões comerciais reais, se houver.
3. Esclarecer abrangência total/parcial por município, zonas de São Paulo e localidades citadas.
4. Confirmar atendimento fora de SP e eventuais condições por UF.
5. Confirmar frequência, modalidade, prazos, mínimos e exclusões que possam ser publicados.
6. Aprovar os dados finais, nomenclatura e representação territorial antes de integração.

## 9. Verificações e preservação

- 228 objetos extraídos e preservados, com endereços e coordenadas numéricas válidas.
- 222 títulos distintos; seis repetições com coordenadas idênticas.
- 216 municípios; seis referências submunicipais vinculadas aos respectivos municípios-pai.
- Nove UFs identificadas explicitamente nos endereços; nenhuma UF atribuída por proximidade.
- Contagem por UF, índices e referências cruzadas verificados automaticamente.
- A matriz de registros originais é acompanhada por SHA-256 no JSON para futura comparação.
- O protótipo, formulário, vinheta, logo e todas as seções existentes permaneceram inalterados.

