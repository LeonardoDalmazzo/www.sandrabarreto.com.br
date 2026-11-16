# Google Ads — medição de contatos

## Configuração confirmada

| Campo | Valor |
| --- | --- |
| Site | `https://www.sandrabarreto.com.br/` |
| Nome da conversão | `Click_whatsapp` |
| ID da tag / destino Ads | `AW-18578424521` |
| ID numérico para eventual configuração no GTM | `18578424521` |
| Rótulo da conversão | `TDHQCOPNv7kdEMmF8ZpF` |
| Destino completo do evento | `AW-18578424521/TDHQCOPNv7kdEMmF8ZpF` |
| Categoria mostrada no Ads | Contatos |
| Otimização | Ação principal |
| Contagem | Uma conversão |
| Valor mostrado no Ads | R$ 1 |

Os identificadores foram extraídos do snippet enviado pelo responsável. O código interno da ação `7905208035` é diferente do ID da tag.

## Instalação implementada

`assets/js/tracking.js`, incluído nas 29 páginas antes de `consent.js`, carrega diretamente a biblioteca oficial `gtag.js` com o destino `AW-18578424521`. O contêiner `GTM-TDWJSW67`, inicialmente informado, não é carregado por esta versão do site.

O painel do GTM aberto na sessão não apresentou contas ou contêineres acessíveis. A instalação direta permite configurar o site com os identificadores fornecidos, sem depender de alterações em um contêiner. O formato GTM exibido pelo Ads também é suportado na plataforma atual; não é necessário acrescentá-lo à instalação direta.

Após consentimento, a tag é configurada uma única vez por página. Um clique em link de WhatsApp executa o equivalente ao snippet recebido:

```javascript
gtag('event', 'conversion', {
  send_to: 'AW-18578424521/TDHQCOPNv7kdEMmF8ZpF'
});
```

O código usa delegação de eventos; não é necessário inserir `onclick` ou `gtag_report_conversion` em cada botão. Cliques nos ícones internos dos links também funcionam. A navegação original, incluindo abertura em nova aba, é preservada.

- Nenhuma conversão é enviada ao simplesmente carregar ou navegar por páginas.
- Links de cadastro dentro do formulário de parceiros são excluídos.
- Links de telefone geram somente o evento local `contact_click`, sem usar a conversão de WhatsApp.
- O clique indica intenção de contato, sem comprovar mensagem enviada, atendimento ou agendamento.
- Não há envio de valor monetário pelo JavaScript; o valor de R$ 1 é a configuração mostrada no Ads, não uma receita confirmada. Revisar esse valor quando houver uma estimativa do valor de cada contato.
- Não instalar outra conversão do mesmo clique no GTM nem importar uma cópia como conversão principal via GA4. Se a medição migrar para GTM, remover o disparo direto antes de publicar a nova configuração.

## Cookies e consentimento

A integração usa o modo básico: a biblioteca externa só é solicitada depois da aceitação. Antes disso, os quatro estados de consentimento ficam negados. Após aceitação, `analytics_storage`, `ad_storage` e `ad_user_data` são concedidos; `ad_personalization` continua negado, com sinais de publicidade personalizada desativados na configuração.

A escolha é salva em `site_measurement_consent_v1`. O aviso antigo (`cookie_consent`) não autoriza a nova finalidade. O rodapé permite rever a escolha. Revogar envia a atualização de consentimento e recarrega a página para descarregar a biblioteca. Com armazenamento bloqueado, a escolha funciona durante a página atual. Cookies já gravados podem ser removidos pelo navegador.

O evento local `contact_click` contém apenas `contact_method` (`whatsapp` ou `phone`) e `contact_placement` (`floating`, `header`, `footer`, `contact` ou `content`). Não incluímos URL do link, query string, texto da mensagem, telefone ou conteúdo de formulários nos eventos próprios. A tag do Google pode processar metadados de navegação e identificadores conforme sua configuração.

## Publicação e validação pendentes

O pacote `deploy/sandra-barreto-site-hostgator-v1.1.0.zip` contém os 127 arquivos publicáveis da release, com a medição direta. Extrair seu conteúdo diretamente na pasta do domínio, após fazer backup do site publicado. A release no Git não realiza implantação automática na hospedagem.

1. Publicar `index.html`, `pages/` e `assets/` atualizados na pasta do domínio. Não reutilizar os ZIPs das releases anteriores, que não contêm esta integração. O site também utiliza `robots.txt` e `sitemap.xml` já existentes.
2. Abrir o domínio publicado no Tag Assistant e aceitar os cookies. Conferir o destino `AW-18578424521`.
3. Confirmar que carregar a página não dispara a conversão. Clicar no WhatsApp e conferir um envio com o rótulo `TDHQCOPNv7kdEMmF8ZpF`.
4. Testar novamente em sessão nova recusando os cookies: a biblioteca e a conversão não devem carregar. Conferir também revogação e uma página interna.
5. Conferir no Ads se a campanha usa a meta Contatos com a ação principal `Click_whatsapp`. A atualização do diagnóstico pode levar até 48 horas. Cliques locais sem origem em anúncio não garantem uma conversão atribuída nos relatórios.

A instalação local não publica arquivos na HostGator, não altera automaticamente o painel do Ads e não ativa campanhas.

## Verificação local

- `py scripts/validate-site.py`: estrutura, links, imagens, âncoras e metadados das 29 páginas.
- `py scripts/validate-tracking.py`: Chrome local com Playwright; testa aceite, recusa, persistência, revogação, exclusão de parceiros, telefone sem conversão de WhatsApp, ausência de conversão ao carregar páginas, destino exato do evento e seis larguras de tela.

O teste de navegador intercepta solicitações externas e simula a resposta da biblioteca. Ele não envia conversões ao Google e não substitui o teste no Tag Assistant após a publicação.

## Rascunho da primeira campanha

Proposta para revisão: campanha de Pesquisa para contatos, com atendimento presencial no Campo Belo, São Paulo. Definir orçamento, bairros e horários antes da ativação. Priorizar pessoas presentes na região atendida.

| Grupo inicial | Exemplos de palavras-chave | Destino |
| --- | --- | --- |
| Podologia Campo Belo | `"podóloga campo belo"`, `[podologia campo belo]` | `/` |
| Podologia próxima | `"podóloga perto de mim"` | `/pages/podologa-perto-de-mim.html` |

Títulos propostos: **Podóloga no Campo Belo**; **Sandra Barreto Podologia**; **Agende pelo WhatsApp**.

Descrição proposta: **Atendimento podológico no Campo Belo, São Paulo. Fale pelo WhatsApp e consulte horários.**

Negativas para avaliar: `curso`, `emprego`, `vaga`, `salário`, `apostila`, `grátis`. Ajustar conforme os termos reais de pesquisa. Conferir preços, horários, qualificações e depoimentos das páginas antes de usá-los nos anúncios.

## Referências oficiais

- [Instalação da tag e eventos do Google Ads](https://support.google.com/google-ads/answer/7548399?hl=pt-BR)
- [Configurar destinos e eventos com gtag.js](https://developers.google.com/tag-platform/gtagjs/configure)
- [Modo de consentimento](https://developers.google.com/tag-platform/security/guides/consent)
- [Configuração manual de conversões](https://support.google.com/google-ads/answer/12718882?hl=pt-BR)
