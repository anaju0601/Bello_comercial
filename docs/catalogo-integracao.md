# Catálogo integrado à Bello Comercial

## Acesso e arquitetura

- Página principal: `/catalogo`.
- Categoria: `/catalogo#category/chocolates`.
- Leitor: `/catalogo#read/chocolates/37`.
- PDF completo: `/catalogo#read/all/1`.
- Comparação isolada: `/prototypes/catalog/`, somente em desenvolvimento.

O site não possuía biblioteca de roteamento. A integração utiliza uma página
dedicada reconhecida por `siteNavigation.ts`, com navegação nativa entre a
página institucional e o catálogo. Não há nova dependência. Categorias e leitor
mantêm as rotas por hash aprovadas, com histórico e links diretos.

`App.tsx` mantém Header, BrandIntro e Footer oficiais. Em `/catalogo`, carrega
`CatalogPage` por React.lazy/Suspense. Na página institucional, mantém a mesma
sequência e os mesmos componentes de seção. Há um único main por página.

`CatalogPage` preserva a vitrine, categorias e leitor aprovados. O header e o
footer próprios do protótipo só são usados no modo `standalone`. Na página
integrada são substituídos pelos componentes oficiais, sem redesenhar o
conteúdo do catálogo. O idioma integrado é português; os dicionários e dados
traduzíveis permanecem organizados, sem implementar tradução global.

O menu recebe Catálogo após Produtos. `siteHref` mantém os hrefs originais na
página inicial e acrescenta `/` às âncoras institucionais quando o visitante
está no catálogo. Isso vale para menu desktop/mobile, logo, CTA do header e
rodapé. O menu identifica Catálogo com aria-current. Não há alteração no visual
do header, tamanho da logo ou lógica do menu mobile.

## Publicação e acesso direto

O plugin local `catalog-static-entry` do Vite copia o HTML gerado para
`dist/catalogo/index.html`, reutilizando a única fonte `index.html`. Isso
preserva o bootstrap da vinheta e os caminhos absolutos dos assets.

O build pode ser servido por um host estático com índice de diretório normal:
`/catalogo` pode redirecionar para `/catalogo/`, e ambos são reconhecidos pelo
aplicativo, assim como `/catalogo/index.html`. Não há configuração de domínio,
serviço externo ou deploy nesta alteração. Um host que não suporte índice de
diretório precisará mapear `/catalogo` ao HTML gerado. Vite dev/preview também
suportam o acesso direto.

## Arquivos e assets

Os componentes do protótipo foram promovidos para `src/features/catalog/`:

- `CatalogPage.tsx`, `Reader.tsx`, `QuoteContext.tsx`.
- `catalog.config.json`, `data.ts`, `i18n.ts`, `catalog.css`.

Os antigos módulos TypeScript e CSS em `prototypes/catalog/` são pequenos
adaptadores para a mesma implementação, sem componentes duplicados. A entrada
da prévia usa o modo standalone para manter a comparação visual.

PDF, imagens, miniaturas e manifesto foram movidos, sem alteração de conteúdo,
para `public/catalog/2026-12/`. São arquivos estáticos copiados para o build.
Não são importados como base64 nem carregados todos pela aplicação.

- PDF: `/catalog/2026-12/source/catbellocompleto30112026.pdf`.
- Páginas: `/catalog/2026-12/assets/pages/001.webp` etc.
- Miniaturas: `/catalog/2026-12/assets/thumbs/001.webp` etc.
- Imagens editoriais: `/catalog/2026-12/assets/editorial/`.
- Rastreabilidade: `/catalog/2026-12/asset-manifest.json`.

O JavaScript/CSS do catálogo é carregado sob demanda. A página institucional
não requisita o módulo do catálogo, seu PDF ou suas imagens. A vitrine usa
somente imagens editoriais, o leitor carrega a página necessária e miniaturas
lazy, e o PDF completo é acessado apenas por ação explícita do visitante.

## Orçamento e formulário

O catálogo mantém o fluxo aprovado: um diálogo reúne categoria, edição e
páginas, permite copiar o contexto e encaminha a `/#contato`, incluindo
parâmetros `catalog-category` e `catalog-edition` para futura integração.

**O formulário existente não foi modificado e não preenche a categoria
automaticamente.** O diálogo orienta copiar o texto no campo Mensagem. Não há
simulação de envio, backend novo ou alteração de validações, política de
privacidade e consentimentos. O endpoint real continua sendo uma dependência
da configuração comercial já documentada.

## Manutenção da edição

1. Atualizar `src/features/catalog/catalog.config.json`, com edição, arquivo,
   contagem, intervalos, previews, subdivisões e recortes revisados visualmente.
2. Colocar o PDF final em `public/catalog/<edition.id>/source/`.
3. Executar `python prototypes/catalog/tools/prepare_assets.py` usando as
   ferramentas editoriais Python/Pillow/pypdf/Poppler disponíveis.
4. Conferir o manifesto e a paginação. O script gera os derivados na pasta
   pública versionada e não modifica o PDF.
5. Executar lint/build e revisar vitrine, categorias, leitor e download.

Não alterar manualmente todos os produtos. O PDF continua como fonte principal.
As categorias existentes e limitações do leitor por imagem estão descritas no
histórico em `prototypes/catalog/README.md`. As ferramentas de preparação são
locais; não há novas dependências no package.json.

## Preservação e validação

Hero, Diferenciais, Produtos, Sobre, Estrutura, Processo, Parceiros, Contato,
QuoteForm, serviço de orçamento, PNG oficial, arquivos da vinheta e prévias de
regiões mantêm o conteúdo anterior. As mudanças no rodapé e header são somente
de navegação, além do novo item Catálogo.

Foram verificados menu desktop/mobile, acesso direto, links institucionais,
dez categorias, limites do leitor, miniaturas, zoom, tela cheia, download do
original, contexto de orçamento e retorno ao contato. Conferência em 320, 390,
768, 1024 e 1440 px, com teclado, foco e Escape. Lint e build fazem parte da
validação da integração. A versão de produção pode ser conferida com
`npm run preview -- --host 127.0.0.1` em `/catalogo`.

Na versão de produção local foram confirmados `/catalogo`, `/catalogo/`,
`/catalogo/index.html` e links diretos para categoria e leitor. As requisições
de rede confirmaram ausência de módulo/CSS/assets do catálogo na página
institucional e ausência do PDF completo até uma ação explícita. Movimento
reduzido, execução normal da vinheta, não repetição por sessão, prévia lenta e
interrupção por interação foram conferidos. O formulário continua validando,
mantendo os dados e informando que o envio ainda não está configurado.

Os arquivos preservados foram comparados por SHA-256 com o início da tarefa.
O PDF mantém o hash do manifesto; o HTML gerado para o catálogo é idêntico ao
HTML principal. Lint, build e TypeScript da prévia compartilhada passaram.

## Relação de arquivos da integração

| Caminho | Alteração |
|---|---|
| `src/App.tsx` | Seleciona página institucional ou catálogo e carrega o catálogo sob demanda. |
| `src/data/site.ts` | Acrescenta a opção Catálogo à navegação compartilhada. |
| `src/utils/siteNavigation.ts` | Reconhece a rota e ajusta destinos institucionais. |
| `src/components/layout/Header/Header.tsx` | Ajusta destino do CTA no catálogo. |
| `src/components/layout/Header/Logo.tsx` | Ajusta destino da logo no catálogo. |
| `src/components/layout/Header/Navigation.tsx` | Reutiliza os dados de navegação e identifica a página atual. |
| `src/components/layout/Footer/Footer.tsx` | Ajusta destino da identidade do rodapé. |
| `src/components/layout/Footer/FooterLinks.tsx` | Ajusta destinos institucionais no catálogo. |
| `src/features/catalog/CatalogPage.tsx` | Promove a experiência aprovada com modo integrado/standalone. |
| `src/features/catalog/Reader.tsx` | Leitor aprovado promovido sem alteração de funcionamento. |
| `src/features/catalog/QuoteContext.tsx` | Mantém fluxo de cópia e encaminhamento; usa assets publicados. |
| `src/features/catalog/data.ts` | Centraliza os caminhos públicos versionados. |
| `src/features/catalog/catalog.config.json` | Configuração aprovada promovida sem alteração dos dados. |
| `src/features/catalog/i18n.ts` | Mantém preparo para idiomas e orientação de orçamento integrado. |
| `src/features/catalog/catalog.css` | Estilos aprovados; adaptação da altura do leitor ao header oficial. |
| `public/catalog/2026-12/` | PDF, manifesto e derivados estáticos movidos da prévia. |
| `prototypes/catalog/CatalogPreview.tsx`, `Reader.tsx`, `QuoteContext.tsx`, `data.ts`, `i18n.ts`, `catalog.css` | Adaptadores que reutilizam a implementação compartilhada. |
| `prototypes/catalog/main.tsx` | Ativa o modo standalone para comparação. |
| `prototypes/catalog/tools/prepare_assets.py` | Lê a configuração promovida e gera os assets públicos versionados. |
| `prototypes/catalog/README.md` | Registra a promoção e preserva o histórico da prévia. |
| `vite.config.ts` | Gera entrada estática do catálogo a partir do HTML principal. |
| `docs/catalogo-integracao.md` | Documenta arquitetura, manutenção, limites e testes. |
