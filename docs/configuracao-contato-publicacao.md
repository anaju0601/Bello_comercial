# Configuração de contato e publicação

A seção de contato reúne apresentação, formulário de orçamento e canais diretos. O formulário pode ser preenchido e validado durante o desenvolvimento. A ativação do envio depende da configuração de uma API real e da Política de Privacidade.

## Configuração central

Editar `src/data/site.ts`.

| Configuração | Conteúdo esperado |
| --- | --- |
| `contactChannels` | Canais oficiais com `label`, `value` e `href`. Os rótulos utilizados são Telefone, WhatsApp e E-mail. |
| `quoteFormConfig.endpoint` | Endereço HTTPS da API ou caminho relativo no mesmo domínio. |
| `quoteFormConfig.privacyPolicyUrl` | URL real da Política de Privacidade aprovada. |
| `quoteFormConfig.privacyAcknowledgementText` | Redação aprovada para ciência sobre o tratamento dos dados da solicitação. |
| `quoteFormConfig.marketingConsentText` | Redação aprovada da autorização opcional de comunicações comerciais. Deixar vazia para omitir essa opção. |

Os textos iniciais dos checkboxes são propostas de interface e precisam de aprovação do responsável pela empresa. Eles não constituem uma Política de Privacidade.

Os dois checkboxes começam desmarcados. A ciência sobre a política é obrigatória quando sua URL e sua redação estão configuradas. A autorização comercial é opcional e independente. A opção de ciência fica desabilitada enquanto faltar a política ou sua redação.

Cada canal precisa de um valor oficial para apresentação e de seu link real. Usar protocolo `tel:` para telefone, URL oficial de conversa para WhatsApp e `mailto:` para e-mail. Os cartões sem dados aparecem apenas em desenvolvimento. O rodapé direciona para a seção de contato.

Canais informados pela cliente: telefone **3878-2801** (link com DDD 11), WhatsApp **(11) 91478-5744**, **comercial@bellocomercialsp.com.br** e **contato@bellocomercialsp.com.br**. Os dois e-mails compartilham o grupo E-mail, com links separados. O layout empilha rótulos e valores em telas pequenas para preservar a legibilidade.

## Consulta de localidade pelo mapa

O campo opcional `serviceLocation` (Cidade/localidade de atendimento) aparece no início do formulário e pode ser editado. O botão Consultar atendimento, na seção Regiões, preenche esse campo e navega para `#contato`, com foco e enquadramento do campo. Nome, empresa, telefone, e-mail, mensagem e consentimentos já preenchidos são preservados.

O estado compartilhado fica em `App.tsx`; não há gravação em armazenamento local nem inclusão da cidade na URL. Uma nova consulta substitui somente a localidade. Referências submunicipais são mantidas no texto, por exemplo Monte Verde — Camanducaia / MG. Uma consulta não confirma cobertura atual.

`src/utils/coverageInquiry.ts` formata a localidade e acrescenta seu contexto à mensagem enviada, mantendo intacto o texto editável do cliente. Isso também permite que integrações que encaminhem apenas `message` recebam a localidade. A carga JSON inclui `serviceLocation` separadamente. Não foi alterada a configuração de ativação do envio.

## Integração de envio

O adaptador fica em `src/services/quoteRequests.ts`. A configuração inicial do endpoint está vazia. Nessa condição, o formulário valida os campos e informa que o envio está indisponível. Não faz uma requisição nem apresenta confirmação de recebimento.

O contrato proposto utiliza POST com `Content-Type: application/json` e os campos abaixo.

| Campo | Tipo |
| --- | --- |
| `fullName` | string |
| `company` | string |
| `phone` | string |
| `email` | string |
| `serviceLocation` | string, podendo estar vazia |
| `message` | string, podendo estar vazia |
| `privacyAcknowledged` | boolean |
| `marketingOptIn` | boolean |
| `privacyPolicyUrl` | string |

A confirmação de recebimento exige uma resposta HTTP de sucesso e o corpo JSON seguinte.

```json
{ "accepted": true }
```

Uma resposta HTTP de erro, JSON inválido, ausência de confirmação explícita ou falha de conexão produz estado de erro. O tempo limite é de 15 segundos. Os valores preenchidos são preservados em todos esses casos e também após o sucesso. Após um sucesso confirmado, uma edição habilita uma nova solicitação.

O botão e os controles ficam desabilitados durante uma requisição. Uma proteção adicional impede submissões simultâneas. Os dados permanecem na memória da página. Atualizar ou fechar a página descarta o preenchimento.

As validações do navegador incluem nome com pelo menos dois caracteres e uma letra, empresa preenchida, telefone com 10 a 15 dígitos e separadores usuais, e-mail com usuário e domínio e ciência da política quando disponível. Os limites de entrada são 120 caracteres para nome, 160 para empresa, 30 para telefone, 254 para e-mail, 180 para localidade e 3000 para o texto da mensagem. O contexto da localidade é acrescentado a `message` no envio; o servidor deve aceitar esse prefixo adicional.

Confirmar o contrato com o fornecedor da API. Se a API escolhida tiver outro formato, adaptar o serviço antes de ativá-lo. Ela deve validar os dados novamente, controlar abuso, registrar a versão dos textos e as escolhas recebidas e encaminhar ou armazenar as solicitações. O responsável pelo servidor deve definir proteção contra duplicatas e a política de repetição de tentativas.

Para uma API em outro domínio, configurar CORS para a origem pública do site. Destinatários, credenciais de e-mail e chaves secretas pertencem ao servidor ou ao serviço responsável. Não incluí-los em `site.ts`, no bundle ou em variáveis públicas do Vite.

## Informações a solicitar ao Eric

- Telefone comercial e número oficial do WhatsApp, incluindo DDD e código do país.
- E-mail público de atendimento e links oficiais dos canais.
- Equipe responsável pelas solicitações e destinatário interno, caso seja diferente do e-mail público.
- Serviço ou API que receberá os pedidos, endereço do endpoint e confirmação do contrato de resposta.
- Política de Privacidade aprovada, URL pública e identificação da versão.
- Redação aprovada para ciência sobre a política.
- Decisão sobre a oferta de comunicações comerciais e redação aprovada para a autorização opcional.
- Confirmação dos dados institucionais, números, prazos e afirmações operacionais já apresentados no site.
- Relação de marcas parceiras autorizadas e arquivos oficiais dos logotipos.
- Domínio público, hospedagem e responsável pela configuração da API e do site.

## Conferência para publicação

1. Configurar os canais oficiais e conferir os links em desktop e celular.
2. Publicar a política aprovada e verificar seu link e os dois textos de ciência e autorização.
3. Configurar o endpoint e testar uma solicitação real autorizada, confirmando o recebimento pelo responsável.
4. Verificar erro, tempo limite, preservação do preenchimento e prevenção de duplo envio.
5. Confirmar que a opção comercial começa desmarcada e que a solicitação funciona sem autorizá-la.
6. Conferir navegação por teclado, mensagens de validação, foco e responsividade.
7. Executar lint e build após a configuração final.
