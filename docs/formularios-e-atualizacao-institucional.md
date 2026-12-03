# Atualização institucional e formulários

## Estado da entrega

O Hero, os textos e a página `/trabalhe-conosco` podem ser avaliados localmente. A ativação de hospedagem, envio real e política de privacidade foi adiada pela direção. **Nenhum envio real foi validado e não há destinatários ou credenciais de produção definidos.**

O catálogo não foi editado. O rodapé compartilhado recebe o crédito DELISMART solicitado.

## Executar a prévia

Use Node 22.12 ou superior. Em dois terminais: `npm run api` e `npm run dev`. Sem `.env`, a API responde que os envios estão indisponíveis; não envia mensagens e não apresenta sucesso fictício. `npm run test:forms` exercita o backend com transporte simulado, sem enviar e-mail.

## Ativação posterior

1. Definir hospedagem com processo Node para a API, HTTPS e proxy `/api` para a porta interna 3001. Sites estáticos precisam desse backend adicional. O Vite já encaminha `/api` localmente.
2. Copiar `.env.example` para `.env` no servidor. Definir `APP_ORIGIN` com a origem pública exata, sem barra final, e `PRIVACY_POLICY_URL` com o endereço HTTPS do documento aprovado. O site não produz nem presume uma política jurídica.
3. Gerar `FORM_TOKEN_SECRET` aleatório com pelo menos 32 caracteres (por exemplo, `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`). Guardar no gerenciador de segredos da hospedagem.
4. Definir `SMTP_HOST`, `SMTP_PORT` (465 ou 587), `SMTP_USER`, `SMTP_PASS` e `SMTP_FROM`, conforme o provedor. Configurar remetente autorizado, SPF/DKIM/DMARC conforme a documentação do serviço. Nunca usar prefixo `VITE_` para segredos.
5. Definir `QUOTE_TO` e `CAREERS_TO` separadamente, com os destinatários aprovados. Aceitam até cinco endereços separados por vírgula. Não há fallback de destinatário.
6. Executar teste real autorizado para cada fluxo e conferir recebimento, conteúdo, resposta ao remetente e anexo. Aceitação SMTP não garante chegada à caixa de entrada. Só declarar a integração operacional depois dessa conferência.

O frontend consulta `GET /api/forms?kind=quote|careers`. A política, o token antispam e a disponibilidade vêm do servidor. O orçamento usa `POST /api/quotes`, preservando empresa, localidade, mensagem e preferência de marketing. A candidatura usa `POST /api/careers`, com multipart e PDF. Ambos usam o mesmo cliente HTTP e a mesma infraestrutura SMTP, com destinatários distintos.

## Currículos e proteção dos dados

- Apenas PDF, até 5 MiB, validado no cliente e novamente no servidor por tamanho, extensão, MIME, assinatura e término do documento. Conteúdo ativo conhecido é rejeitado. Essas verificações não equivalem a análise antivírus ou validação completa do formato: o provedor de e-mail deve aplicar antimalware.
- O PDF permanece em memória durante a requisição e segue como anexo `curriculo.pdf`. Não é gravado em `public`, não existe URL pública de currículo nem listagem de candidaturas.
- O acesso e a retenção passam a depender da caixa corporativa de recrutamento: restringir permissões, exigir autenticação forte e definir exclusão/retenção com os responsáveis. Não há painel administrativo nesta entrega.
- As requisições verificam origem, consentimento/política, token assinado com validade de 30 minutos, preenchimento mínimo de 3 segundos, honeypot e limite de tentativas. Quatro envios simultâneos no máximo, tamanho limitado e timeouts.
- O limite por IP é em memória e usa o endereço da conexão, sem confiar em `X-Forwarded-For`. Atrás de proxy, configurar limite por cliente na borda. Em múltiplas instâncias, compartilhar rate limit/idempotência em armazenamento próprio antes da ativação em escala. Os controles são uma base antispam, não garantia contra bots.
- Mensagens de sucesso exigem confirmação positiva do servidor. Falhas preservam os campos. O token evita repetir um envio já aceito enquanto o processo estiver ativo; não é uma garantia distribuída de entrega única.

## Materiais visuais

A vitrine reutiliza as páginas originais 106 (Pilsner Urquell), 38 (KitKat) e 45 (Milka), sem editar arquivos do catálogo ou recriar marcas. As imagens são apresentadas proporcionalmente e identificadas como material do catálogo. O ciclo dura 24 segundos, pode ser pausado e respeita movimento reduzido e visibilidade da seção.

As fotos finais da operação continuam pendentes. `src/data/operationPhotos.ts` mantém a imagem existente e permite acrescentar duas imagens secundárias reais, com descrições e enquadramento. Os espaços reservados aparecem apenas em desenvolvimento; não são publicados no build de produção. Depois de receber as fotos, preencher `secondary` e revisar desktop e mobile.

A origem da imagem institucional preexistente não foi confirmada como registro da operação da BELLO. Ela foi preservada com descrição neutra, sem atribuir o edifício à empresa. A montagem definitiva depende das fotografias reais fornecidas pela direção.

## Redações e composição

- Hero: selo “Distribuidor”, título exclusivo “Distribuindo qualidade” e apresentação “Soluções para o abastecimento da sua loja em alimentos e bebidas, atendendo lojistas e revendedores.” Botões comerciais preservados e novo acesso a Trabalhe conosco.
- Diferenciais: introdução com “mercado de distribuição”; Grande Variedade sem quantidade e sem “todas”; Entrega Rápida sem “frota própria”. Atendimento Especializado e Estoque Disponível preservados.
- Sobre: referência ao mercado de distribuição e redações solicitadas para Missão, Visão e Valores. Título, parágrafos restantes e card Compromisso preservados.
- Estrutura: inclusão de “novos produtos” na introdução; quatro itens preservados.
- Retirada da quantidade de 10.000 produtos também no indicador do Hero, usando “Variedade”, sem inventar outra quantidade.
- Crédito do rodapé compartilhado: “Desenvolvido por DELISMART”.
- Hero em duas áreas no desktop, com azul profundo à esquerda e vitrine à direita. Em mobile, a vitrine vem antes dos indicadores. Não foi criada uma faixa de banners adicional.

## Arquivos desta etapa

Arquivos modificados:

- `.gitignore`, `eslint.config.js`, `package.json`, `package-lock.json`, `vite.config.ts`.
- `src/App.tsx`, `src/utils/siteNavigation.ts`, `src/data/site.ts`.
- `src/components/sections/Hero.tsx`, `Differentials.tsx`, `About.tsx`, `Structure.tsx`.
- `src/components/ui/Stats.tsx`, `src/components/layout/Footer/Footer.tsx`.
- `src/components/forms/QuoteForm.tsx`, `src/services/quoteRequests.ts`.

Arquivos adicionados:

- `.env.example`.
- `src/components/sections/Hero.css`, `BrandShowcase.tsx`, `OperationPhotos.tsx`, `OperationPhotos.css`.
- `src/data/operationPhotos.ts`.
- `src/features/careers/CareersPage.tsx`, `ApplicationForm.tsx`.
- `src/hooks/useFormAvailability.ts`, `src/services/formRequests.ts`.
- `server/index.mjs`, `server/forms.mjs`, `server/forms.test.mjs`.
- `docs/formularios-e-atualizacao-institucional.md`.

Não foram alterados os arquivos do catálogo nem as imagens. Alterações preexistentes nesses caminhos e nos assets do Hero foram preservadas.

## Verificações executadas

- Landing e Trabalhe Conosco verificadas em 1440, 1024, 768, 390 e 320 px: sem rolagem horizontal, títulos/indicadores ou rótulos cortados. Um Header e um Footer por página.
- Vitrine com três imagens carregadas, proporção preservada e pausa/retomada funcionais. Preferência por movimento reduzido tratada no CSS; efeitos interrompidos fora da viewport por IntersectionObserver.
- Mensagem de indisponibilidade e envio desabilitado na candidatura sem configuração. E-mail inválido, arquivo incompatível e PDF maior que 5 MB recusados no navegador. Nenhuma mensagem de sucesso fictícia.
- Regiões: selecionar Campinas e consultar atendimento continua navegando a `#contato`, preenchendo “Campinas / SP” e focando o campo.
- Catálogo: dez cards presentes; busca “Milka” retorna três categorias; abertura de Chocolates e leitor na página 37 preservadas. Hashes dos oito arquivos de `src/features/catalog` iguais aos do início desta etapa. O único ajuste compartilhado visível é o crédito solicitado do rodapé.
- Nenhum erro de console observado nas verificações da landing, candidatura e catálogo.
- Oito testes do backend com SMTP simulado: serviço não configurado, envio/idempotência, campos/privacidade, origem/token/tempo, falha SMTP, PDF e destinatários separados, upload inválido/ativo/grande e limite de tentativas. Nenhum e-mail real enviado.
- Build de produção e lint aprovados. Entrada estática de Trabalhe Conosco gerada; espaços de fotografias pendentes ausentes do JavaScript de produção.

## Validação antes da publicação

Rodar `npm run build`, `npm run lint` e `npm run test:forms`. Conferir `/`, `/trabalhe-conosco` e `/catalogo` nas larguras 1440, 1024, 768, 390 e 320 px. Validar leitura, teclado, foco, upload inválido/maior que o limite, dados incompletos, indisponibilidade, rejeição do servidor e sucesso real apenas com a configuração final aprovada.

Na auditoria das dependências, `npm audit` reportou 18 alertas na árvore preexistente (10 moderados, 7 altos e 1 crítico). Nenhum foi atribuído aos novos pacotes Nodemailer, Busboy ou Streamsearch. O alerta crítico está em `cross-spawn`, dependência de desenvolvimento do ESLint. A correção dessa árvore deve ser tratada separadamente, antes da publicação/ativação, sem executar atualizações amplas e automáticas nesta entrega.

Referências técnicas: [transporte SMTP do Nodemailer](https://nodemailer.com/smtp) e [limites de upload do Busboy](https://github.com/mscdex/busboy).
