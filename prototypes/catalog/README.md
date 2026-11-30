# Catálogo Bello — protótipo editorial

> Atualização de integração: a área aprovada agora está disponível em
> `/catalogo`, com header e footer oficiais. A prévia abaixo continua acessível
> em desenvolvimento como comparação, reutilizando `src/features/catalog/`.
> A configuração está em `src/features/catalog/catalog.config.json`; PDF e
> derivados estão em `public/catalog/2026-12/`. Consulte
> `docs/catalogo-integracao.md` para manutenção e publicação atuais.
> O restante deste documento registra a análise e a primeira etapa isolada.

## Abrir a experiência

Com `npm run dev`, abra:

- Vitrine: http://127.0.0.1:5173/prototypes/catalog/
- Categoria: http://127.0.0.1:5173/prototypes/catalog/#category/chocolates
- Leitor da categoria: http://127.0.0.1:5173/prototypes/catalog/#read/chocolates/37
- Leitor completo: http://127.0.0.1:5173/prototypes/catalog/#read/all/1

Entrada isolada de desenvolvimento. Não há alteração em App, header, logo,
vinheta, formulário ou seções existentes. As prévias de regiões permanecem
intactas. Não copiar esta pasta para a hospedagem pública. A entrada só monta
com `import.meta.env.DEV` e não participa do build padrão do Vite.

## Análise do PDF

Fonte fornecida: `catbellocompleto30112026.pdf`, 131 páginas horizontais A4,
31.171.592 bytes. A capa identifica **Dezembro 2026**. O nome do arquivo contém
30/11/2026; isso não foi usado para substituir a edição indicada na capa.

Foi feita leitura visual das 131 páginas em pranchas e inspeção ampliada das
aberturas. A extração textual é quase vazia: o conteúdo é predominantemente
rasterizado. Por isso não se promete busca por todo produto, código, embalagem
ou quantidade. Os dados comerciais permanecem nas páginas originais.

O PDF local foi copiado sem alteração para `source/`. Seu SHA-256 consta em
`asset-manifest.json`. A logo do cabeçalho utiliza o PNG oficial sem alteração.
As imagens editoriais são recortes identificados de páginas do PDF, sem imagens
geradas, reconstrução de embalagens ou criação de produtos fictícios.

## Paginação validada

Os números são posições **1-based do arquivo PDF**, não códigos de produto nem
numeração de páginas impressa. A capa é a página 1 e o fechamento a página 131.
Ambas ficam acessíveis no leitor completo.

| Categoria | Páginas PDF | Observação |
|---|---|---|
| Doces & Especialidades | 2–18 | Páginas 2–13 de doces, geleias e compotas. Frutas Secas & Nuts, com abertura própria em 14, agrupadas editorialmente aqui em 14–18. |
| Alfajores & Doce de Leite | 19–22 | Abertura em 19, brownies/doce de leite em 20, alfajores em 21–22. |
| Biscoitos, Cookies & Wafers | 23–36 | A abertura também menciona bolos. Inclui bolinhos. |
| Chocolates & Bombons | 37–61 | Algumas páginas incluem produtos de categorias próximas, como wafer em 54; mantida a sequência publicada. |
| Balas & Chicletes | 62–73 | Abertura em 62. |
| Doces Divertidos | 74–90 | Abertura em 74. |
| Sabores do Mundo | 91–104 | Abertura em 91, incluindo marshmallow em 92, chás, maple, snacks, molhos, conservas e geleias. |
| Cervejas & Chopp | 105–120 | Abertura em 105. Kits e copos nas páginas finais. |
| Refrigerantes & Sucos | 121–128 | Abertura em 121, inclui néctares e chás. |
| Vinhos | 129–130 | Abertura em 129 e Matrai Pinot Noir em 130. Não se cria uma seleção inexistente de vários vinhos. |

Esta classificação é editorial e pode ser refinada. As dez categorias cobrem
as páginas 2 a 130 sem lacunas ou sobreposição. Não se afirma que destaques
editoriais sejam lançamentos ou que os produtos estejam disponíveis em estoque.

## Organização da experiência

- **Vitrine** com composição editorial assimétrica, imagem do catálogo e recorte
  de alfajores em destaque. Categorias com dimensões variadas no desktop e
  composição em uma coluna no celular.
- **Busca** funcional por nomes de categorias, termos editoriais e marcas de
  referência cadastradas na configuração, com tratamento de acentos e caixa.
  Não indexa automaticamente cada produto nem faz OCR. Filtros por família
  combinam com a busca, incluindo estado vazio e limpeza.
- **Categoria** com título, introdução, intervalo de páginas, subdivisões,
  acesso ao leitor, páginas em destaque, orçamento e próxima seleção.
- **Leitor** por página, limitado ao intervalo da categoria. Subdivisões abrem
  diretamente na página correspondente. Rotas em hash permitem voltar/avançar
  pelo navegador, guardar um link ou abrir uma página diretamente.

## Como o PDF é utilizado

`assets/pages/` contém 131 páginas WebP de 1800 px de largura, preservando a
composição original. `assets/thumbs/` contém miniaturas de até 256 px.
`assets/editorial/` contém 10 recortes de categoria e uma prévia da capa.
As páginas completas não sofrem cortes, alteração de texto ou de cores.
Recortes de vitrine são documentados no manifesto e na configuração.

A página inicial não baixa o PDF de 31,2 MB nem carrega as 131 imagens. Carrega
somente imagens editoriais, com lazy loading fora da abertura. A categoria
carrega suas poucas páginas de destaque sob demanda. No leitor, a página atual
é carregada como imagem; as miniaturas são lazy. Não há base de produtos React
nem biblioteca adicional de visualização instalada.

O leitor oferece anterior/próxima, miniaturas, entrada de número da página,
zoom de 100% a 300%, ajuste à área disponível, tela cheia quando suportada,
download do PDF completo e abertura do original na página atual. A paginação
é limitada corretamente no início e fim da categoria. O leitor completo
contém as 131 páginas. Loading, falha de imagem e tentativa novamente são
tratados sem simular carregamento artificial.

## Acessibilidade e limitações

- Foco visível, labels de ícones, foco no título ao trocar de experiência,
  estado da página e miniatura atual.
- Setas esquerda/direita navegam quando o foco está na área de leitura, sem
  capturar edição do campo numérico ou teclas de botões/links.
- O diálogo de orçamento usa dialog nativo, Escape, foco contido e retorno ao
  acionador. Não é formulário de envio nem confirmação de solicitação.
- `prefers-reduced-motion` remove transições, scroll animado e spinner animado.
- Os controles funcionam por toque; zoom e scroll da imagem funcionam sem
  depender do leitor PDF nativo do celular.
- **O conteúdo de produto é imagem.** Texto alternativo identifica categoria e
  página, mas não torna todos os produtos acessíveis a leitores de tela. OCR
  revisado ou uma edição acessível do catálogo será necessário para leitura
  textual de produtos. Não há garantia de que o PDF original seja acessível.
- A resolução do leitor é uma prévia otimizada. Zoom não recupera detalhe que
  não exista na fonte raster. O arquivo original fica disponível para consulta.
- Tela cheia depende da API do navegador. Falha ou indisponibilidade produz
  mensagem legível sem impedir a leitura. O parâmetro `#page` do PDF original
  depende do suporte do leitor externo/nativo.
- A edição, códigos e imagens não confirmam estoque, preço ou condições.
- O Poppler emitiu um aviso de XObject desconhecido durante a renderização.
  Todas as 131 imagens foram geradas e conferidas como conteúdo não vazio.
  O PDF original foi preservado para comparação de eventual diferença de
  renderização antes de publicação definitiva.

## Idiomas

Os textos da interface estão centralizados em `i18n.ts`. Nomes de categorias,
introduções e subdivisões têm chaves `pt`, `en` e `es` em
`catalog.config.json`. A prévia permite alternar entre os três idiomas e
atualiza o atributo lang do documento. O conteúdo dentro do PDF continua em
português. Esta organização é local ao protótipo, sem i18n global instalado.
As traduções são uma base editorial para posterior revisão da empresa.

## Encaminhamento para orçamento

Cada categoria e seu leitor abrem um resumo de contexto com categoria, edição
e páginas. O visitante pode copiar esse texto e continuar para o formulário
institucional existente em `/#contato`. O link também leva parâmetros
`catalog-category` e `catalog-edition` para uma futura integração.

**O formulário atual não lê esses parâmetros.** A prévia informa isso e orienta
incluir o texto na mensagem. Não se modifica o formulário, não se gravam dados
pessoais nem se envia solicitação. A integração definitiva deverá receber IDs
estáveis e opcionais de categoria/edição, mostrar esse contexto de forma
editável/removível e preservar os valores e validações existentes. A API real
de envio e sua confirmação continuam dependências do site institucional.

## Atualizar uma edição

1. Receber o PDF final da responsável e manter uma cópia da edição anterior.
2. Colocar o novo arquivo em `source/` sem sobrescrever o original aprovado.
3. Atualizar `edition` em `catalog.config.json`, verificando a data na capa,
   nome do arquivo e quantidade de páginas. Não presumir a edição pelo nome.
4. Revisar visualmente aberturas e transições. Atualizar `start`, `end`,
   `coverPage`, `previewPages`, subdivisões e termos de busca de cada categoria.
   Manter os IDs estáveis quando a categoria continuar com o mesmo significado.
5. Regenerar imagens com o comando abaixo. Os recortes usam coordenadas
   normalizadas `[esquerda, topo, direita, base]` entre 0 e 1. Revisá-los para
   evitar texto/embalagem cortados de forma indevida.
6. Conferir manifesto, SHA-256, paginação, imagens de abertura e primeira/última
   página de cada seleção, incluindo celular, zoom e PDF original.
7. Se uma futura publicação usar URLs de assets fixas, versionar a pasta ou
   invalidar o cache junto com a edição. Não misturar configuração nova com
   páginas antigas. A publicação definitiva ainda não está implementada.

```powershell
python prototypes/catalog/tools/prepare_assets.py
npx tsc -p prototypes/catalog/tsconfig.json
npm run lint
npm run build
```

O script de preparação usa Pillow, pypdf e Poppler como ferramentas editoriais
locais, disponíveis no runtime utilizado. Não são dependências do site. Para
revisar apenas os recortes, pode-se reutilizar renders existentes com
`--rendered-dir CAMINHO --editorial-only`. A pasta deve conter arquivos
`full-001.jpg` etc., com 1800 px, da mesma edição.

O script verifica contagem, intervalos válidos, páginas de destaque e ausência
de sobreposição de categorias. Se a nova edição alterar o conteúdo, esse teste
não substitui a revisão visual da paginação.

## Arquivos

- `CatalogPreview.tsx`: vitrine, categoria, busca, navegação e idioma.
- `Reader.tsx`: leitor de páginas e controles.
- `QuoteContext.tsx`: contexto de orçamento sem alterar o formulário.
- `catalog.config.json` e `data.ts`: edição, categorias, páginas e rotas.
- `i18n.ts`: textos de interface em português, inglês e espanhol.
- `catalog.css`: estilos exclusivos do protótipo.
- `index.html` e `main.tsx`: entrada de desenvolvimento isolada.
- `tsconfig.json`: verificação TypeScript adicional do protótipo.
- `tools/prepare_assets.py`: geração reproduzível das imagens e manifesto.
- `source/`, `assets/` e `asset-manifest.json`: PDF original, derivados e origem.
- `README.md`: análise, uso, limitações e manutenção.

## Conferência realizada

TypeScript do protótipo, lint e build. Navegação das dez categorias e suas
subdivisões, limites do leitor, miniaturas, rotas diretas, busca/filtros/estado
vazio, idiomas e contexto de orçamento. Composição em 320, 390, 768, 1024 e
1440 px, sem rolagem horizontal na página. Escape e retorno do foco no diálogo.
O original só é requisitado por ação explícita do visitante.
Também foram testados tela cheia com interação do visitante, endpoint do PDF
original (tipo e tamanho), falha de imagem com recuperação por nova tentativa,
cópia do contexto, toque emulado de categoria para leitor e retorno do foco à
área de leitura após selecionar miniatura no celular. Não houve erros de
execução na navegação testada. TypeScript, lint e build passaram sem avisos.
