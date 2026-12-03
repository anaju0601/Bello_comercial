# Vitrine do hero

Atualização de 03/12/2026: consulte [o relatório de refinamento do Hero e Sobre](hero-sobre-refinamento.md) para a seleção atual de nove peças, fontes, condições de uso e validação. As notas abaixo registram a implementação anterior.

A referência gerada foi utilizada somente para orientar a composição. Não é um asset do site. A logo original e as demais seções foram preservadas nesta revisão.

## Imagens utilizadas

- `public/images/hero-campaigns/pilsner-bar.jpg`: fotografia única de garrafa e caneca em um balcão, com identificação da marca nos dois produtos. Fonte: [About Drinks, entrevista com os tapsters de Pilsner Urquell](https://www.about-drinks.com/perfektion-im-glas-zwei-tapster-von-pilsner-urquell-im-gespraech/). [Arquivo original](https://www.about-drinks.com/wp-content/uploads/2021/04/Pilsner-Urquell-1.jpg). Exibição proporcional, sem sobrepor garrafa recortada; a própria foto desfocada preenche as sobras de proporção.
- `public/images/hero-campaigns/milka.webp`: fotografia oficial da campanha Milka com Lotus Biscoff. [Página da campanha](https://www.milka.com/de/aktuelles/milka-lotus-biscoff-90g/). [Imagem](https://images.ctfassets.net/kd36ds6oakm7/2LrsptsK3GqPAxpVokmB1G/92d1572b1d0d06d019c3e33f869cba8e/MDLZ_Milka_Biscoff_01_3__2_.png?fm=webp&q=85).
- `public/images/hero-campaigns/kitkat.jpg`: peça de KitKat disponibilizada pelo distribuidor [Alfarag](https://alfarag.com/collections/kitkat), não por um domínio da Nestlé. [Imagem](https://alfarag.com/cdn/shop/files/347399037_166029242900101_7793220600929616409_n.jpg?v=1718634861&width=1920). O enquadramento privilegia o produto à direita.

Os arquivos originais estão preservados. O enquadramento é feito com CSS e `object-fit: cover`, sem distorcer embalagens ou redesenhar marcas. Não foram utilizadas páginas do catálogo.

## Composição e comportamento

Refinamento de enquadramento: Pilsner utiliza uma única fotografia; a sobreposição de garrafa foi removida. KitKat reutiliza também o SVG já existente de parceiros, para que a identificação permaneça inteira mesmo no recorte móvel. As imagens não foram espelhadas nem tiveram suas identidades redesenhadas. O recorte de Milka foi deslocado para priorizar embalagem e marca.

- No desktop, o palco visual acompanha toda a altura e a borda direita do hero. Um gradiente azul escuro protege a legibilidade do conteúdo à esquerda.
- Em telas menores que 900 px, a fotografia fica abaixo do texto, ocupando a largura disponível, com transições azuis nas extremidades verticais.
- Três imagens alternam em um ciclo CSS de 24 segundos, com escala fixa e transição apenas de opacidade. O zoom cíclico foi removido para evitar a mudança de tamanho de KitKat durante a exibição. Os controles de pausa foram removidos do hero e do mapa a pedido do usuário; movimento reduzido e suspensão fora da área visível continuam respeitados.
- A foto de Pilsner preserva garrafa, rótulo e caneca com `contain`, espaço próprio no desktop e enquadramento independente no mobile. As bordas se integram ao fundo desfocado da própria foto, sem sobrepor produtos.
- O CTA do WhatsApp utiliza o verde `#24834D`, amostrado da logo original BELLO, e o SVG de marca do [Simple Icons](https://simpleicons.org/?q=whatsapp), salvo em `public/images/whatsapp.svg`. Destino comercial preservado.
- Trabalhe conosco foi removido das ações do hero e adicionado ao cabeçalho ao lado de Solicitar orçamento.

Esta revisão substitui a descrição anterior de imagens do catálogo em `formularios-e-atualizacao-institucional.md`.

## Validação

Conferência visual em desktop, 1024 px, tablet de 768 px e celular de 320 px. Imagens carregadas, sem overflow horizontal; pausa e retomada verificadas. Build e lint executados com sucesso.
