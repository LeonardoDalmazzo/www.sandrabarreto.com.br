# Google Ads — medição de contatos

## Configuração confirmada

| Campo | Valor |
| --- | --- |
| Site | `https://www.sandrabarreto.com.br/` |
| Nome da conversão | `Click_whatsapp` |
| ID da tag / destino Ads | `AW-18578424521` |
| ID numérico para eventual configuração no GTM | `18578424521` |
| Destino GA4 | `G-KE6TEXY684` |
| ID associado na Google Tag | `GTM-TDWJSW67` |
| Rótulo da conversão | `TDHQCOPNv7kdEMmF8ZpF` |
| Destino completo do evento | `AW-18578424521/TDHQCOPNv7kdEMmF8ZpF` |
| Categoria mostrada no Ads | Contatos |
| Otimização | Ação principal |
| Contagem | Uma conversão |
| Valor mostrado no Ads | R$ 1 |

Os identificadores foram extraídos do snippet enviado pelo responsável. O código interno da ação `7905208035` é diferente do ID da tag.

## Instalação implementada

`assets/js/tracking.js`, incluído nas 29 páginas antes de `consent.js`, carrega uma única biblioteca `gtag.js` pelo ID `AW-18578424521`. A configuração entregue pelo Google associa a mesma tag a `G-KE6TEXY684` e ao identificador `GTM-TDWJSW67`.

Após consentimento, a tag é configurada uma única vez por página. Um clique em link de WhatsApp executa o equivalente ao snippet recebido:

```javascript
gtag('event', 'conversion', {
  send_to: 'AW-18578424521/TDHQCOPNv7kdEMmF8ZpF'
});
```

O listener delegado cobre o link e os ícones internos. Os CTAs do blog abrem o WhatsApp em nova aba para que o artigo continue processando a fila enquanto a biblioteca carrega.

- Nenhuma conversão é enviada ao simplesmente carregar ou navegar por páginas.
- O envio e a reabertura da mensagem de cadastro de parceiros ficam fora dos eventos de contato e conversão.
- Links elegíveis de WhatsApp e telefone geram um `contact_click` apenas no GA4 quando há consentimento analítico. A conversão de Ads permanece exclusiva do WhatsApp e requer consentimento publicitário.
- O clique indica intenção de contato, sem comprovar mensagem enviada, atendimento ou agendamento.
- Não há envio de valor monetário pelo JavaScript; o valor de R$ 1 é a configuração mostrada no Ads, não uma receita confirmada. Revisar esse valor quando houver uma estimativa do valor de cada contato.
- Não instalar outra conversão do mesmo clique no GTM nem importar uma cópia como conversão principal via GA4. Se a medição migrar para GTM, remover o disparo direto antes de publicar a nova configuração.

## Cookies e consentimento

A integração usa o modo básico: a biblioteca externa só é solicitada depois da aceitação. Antes disso, os quatro estados de consentimento ficam negados. Após aceitação, `analytics_storage`, `ad_storage` e `ad_user_data` são concedidos; `ad_personalization` continua negado, com sinais de publicidade personalizada desativados na configuração.

A escolha é salva em `site_measurement_consent_v1`. O aviso atual concede as duas finalidades juntas. As permissões analítica e publicitária são verificadas separadamente ao emitir os eventos. O rodapé permite rever a escolha. As abas da mesma origem sincronizam a preferência e reavaliam o estado quando voltam ao primeiro plano ou ao histórico. Uma revogação envia a atualização à tag e descarrega a biblioteca com recarregamento quando a preferência pode ser recuperada após a navegação. Com armazenamento bloqueado, a escolha funciona na página atual.

O evento próprio `contact_click` vai para `G-KE6TEXY684` com `contact_method` (`whatsapp` ou `phone`) e `contact_placement` (`floating`, `header`, `footer`, `contact`, `hero`, `services`, `pricing`, `blog` ou `content`). A medição automática pode continuar gerando `click` de saída. Use `contact_click` com `contact_method=whatsapp` para contar contatos de WhatsApp no GA4.

## Dados de formulário e configuração administrativa

O formulário de parceiros monta a URL da mensagem apenas durante o envio ou a reabertura do WhatsApp. A URL fica fora dos atributos do HTML e dos eventos próprios. A submissão HTML fica desabilitada quando o JavaScript do formulário está indisponível.

`gtag('set', 'user_data', {})` declara que a integração não fornece dados pessoais para medição. Com a biblioteca real e requisições interceptadas, esse ajuste bloqueou os hits automáticos de dados de formulário e o hash do e-mail fictício no Ads. A configuração remota do Google ainda oferece coleta automática. A produção precisa do ajuste administrativo e de nova inspeção da rede antes de considerar a coleta resolvida.

1. Na Google Tag associada ao Ads, revise **Permitir recursos de dados fornecidos pelo usuário** e desative a detecção automática. Se a conta mantiver essa coleta para outro fluxo autorizado, exclua o formulário `[data-professional-form]` e seus campos. Revise **Interações com formulários** na detecção automática e confirme a ausência de requisições `form-data`. [Configuração da Google Tag](https://support.google.com/tagmanager/answer/17326492?hl=en) · [Detecção automática no Ads](https://support.google.com/google-ads/answer/13258081?hl=en)
2. Em **Google Ads → Metas → Conversões**, revise **Conversões otimizadas** para `Click_whatsapp` e desative o recurso para essa ação se a coleta não for autorizada. Preserve a ação de conversão de clique e seu rótulo. [Conversões otimizadas](https://support.google.com/google-ads/answer/13258081?hl=en)
3. No fluxo GA4 `G-KE6TEXY684`, revise os cliques de saída e a redação do parâmetro de URL `text` como proteção adicional. Confirme um `contact_click` por clique elegível no DebugView. Preserve esse evento para análise no GA4 e a ação direta para atribuição no Ads. [Redação de dados](https://support.google.com/analytics/answer/13544947?hl=pt-BR) · [DebugView](https://support.google.com/analytics/answer/7201382?hl=pt-BR)

## Publicação e validação pendentes

O ZIP `deploy/sandra-barreto-site-hostgator-v1.1.0.zip` documenta a release anterior a estas correções. A revisão local precisa de um novo pacote quando a publicação for autorizada.

1. Validar no Tag Assistant uma inicialização por página, um acionamento Ads por clique e o rótulo `TDHQCOPNv7kdEMmF8ZpF`. Repetir com recusa e revogação em duas abas.
2. Conferir no Ads a meta **Contatos** e a ação principal `Click_whatsapp`. Validar a atribuição com tráfego real nos relatórios da conta.
3. Confirmar a URL final `https://www.sandrabarreto.com.br/` e a preservação de `gclid`, `gbraid` e `wbraid` em eventuais redirecionamentos da hospedagem. O redirecionamento legado do site já preserva a query. Links internos comuns antes do aceite continuam podendo perder os parâmetros, que o site não armazena para fins publicitários antes do consentimento.

## Verificação local

- `py scripts/validate-site.py`: estrutura, links, imagens, âncoras e metadados das 29 páginas.
- `py scripts/validate-tracking.py` executa o Chrome local com Playwright para verificar destinos, consentimento, cadastro de parceiros, cliques no blog com biblioteca lenta e seis larguras de tela.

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
