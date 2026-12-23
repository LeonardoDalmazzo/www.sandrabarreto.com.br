# Sandra Barreto — site institucional

Repositório atual: [LeonardoDalmazzo/www.sandrabarreto.com.br](https://github.com/LeonardoDalmazzo/www.sandrabarreto.com.br).

O histórico anterior foi preservado. O remoto `origin` aponta para este repositório; o remoto `legacy` mantém a referência ao repositório anterior. O desenvolvimento segue em `feature/*` ou `fix/*`, com integração em `develop` e releases versionadas em `main`.

O frontend usa **HTML, CSS e JavaScript puro** com Font Awesome local. O conteúdo e os links do WhatsApp funcionam em hospedagem estática. O formulário de e-mail usa PHP 8.2+ e a função `mail()` do servidor. Consulte a [configuração de contato](docs/contato.md) antes da publicação.

## Abrir e editar

Abra `index.html` no navegador, use o Live Server do editor ou, se tiver Python:

```powershell
py -m http.server 8080
```

Acesse `http://localhost:8080`. Não é necessário instalar dependências ou compilar o site. Geolocalização depende de HTTPS ou localhost e da autorização do visitante.

O servidor estático do Python serve apenas para visualizar o frontend. Para testar o formulário localmente, use `php -d disable_functions=mail -S 127.0.0.1:8080 -t .`. Esse comando desativa a entrega real de mensagens.

```text
index.html                      Página principal
api/contact/                    Validação, limite de tentativas e envio por e-mail
assets/css/home-system.css      Tokens, tipografia e componentes da home
assets/css/home.css             Navegação, seções e rodapé da home
assets/css/hero.css             Capa e animação das curvas
assets/css/contact-form.css     Formulário de contato da home
assets/js/home.js               Navegação por seções, movimento e WhatsApp
assets/js/contact-form.js       Envio assíncrono e feedback do formulário
assets/fonts/                   DM Sans e Instrument Serif com licenças
pages/                          Manicure, regiões, guias e páginas legais
pages/blog/                     Cinco artigos completos
components/                     Cabeçalho, rodapé e seções compartilhadas
assets/css/tokens.css           Cores, fontes, medidas, sombras e espaçamentos
assets/css/base.css             Normalização e acessibilidade
assets/css/components.css       Estilos dos componentes e suas variantes
assets/css/responsive.css       Responsividade e estados interativos
assets/js/                     Menu, links antigos, avaliações, cookies e cadastro
assets/images/                 Imagens locais
assets/vendor/fontawesome/     Ícones locais e licença
scripts/                       Ferramentas opcionais de manutenção
```

Cada página é um documento completo e funciona sem buscar fragmentos por JavaScript. Os componentes compartilhados têm fontes em `components/` e cópias no HTML para permitir abrir os arquivos diretamente e publicar sem processamento no servidor.

Após editar cabeçalho, rodapé, aviso de cookies, botão flutuante ou seções compartilhadas em `components/`, atualize as cópias:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-components.ps1
```

Esse comando é uma conveniência de edição; **não é um build e não é necessário para abrir ou publicar**. Os blocos são identificados por comentários `component:...`. Os caminhos relativos são ajustados para cada página.

Edite a home em `index.html`, mantendo horários e preços alinhados com o JSON-LD. A home tem identidade visual própria e reutiliza os scripts de navegação, consentimento, medição e retorno ao topo. O sincronizador só atualiza blocos marcados nas páginas internas. Para essas páginas, edite os componentes em `components/` e sincronize. As seções específicas de manicure ficam em `pages/manicure.html`.

## Comportamentos

- Menu responsivo com teclado, Escape e estado acessível.
- A capa usa duas curvas em ciclo de 7,2 segundos. O movimento pausa fora da tela e as linhas permanecem estáticas com a preferência de movimento reduzido.
- Os botões de agendamento da home abrem o WhatsApp. O formulário oferece contato por e-mail e preserva o texto em caso de falha no envio assíncrono.
- Perguntas frequentes com `details` e `summary`, funcionando sem JavaScript.
- Seis avaliações, setas, indicadores, pausa e respeito à preferência de movimento reduzido.
- Sem uma escolha salva, o aviso de cookies aparece na parte inferior da tela após 3 segundos. O botão “Preferências de cookies” no rodapé abre o aviso imediatamente. A medição de anúncios depende da aceitação.
- Links antigos como `#manicure`, `#moema` e `#post-5` encaminham para as novas páginas.
- Cadastro de parceiros prepara uma mensagem para o WhatsApp. O visitante confirma o envio lá. **Não existe recebimento automático, banco de cadastros ou painel administrativo.**

O conteúdo comercial e os valores foram preservados. A política de privacidade descreve a medição de contatos e as preferências de cookies. Os horários do JSON-LD foram alinhados aos horários já exibidos no contato. A página de manicure teve o endereço fictício do JSON-LD corrigido para o domínio presente no projeto.

As imagens acessíveis foram copiadas dos endereços originais. Duas imagens do blog retornavam HTTP 404 (`photo-1519014816548-bf5fe059e98b` e `photo-1616394584738-fc6e612e71c9`); nesses dois artigos foi reutilizada temporariamente `sobre-podologia.jpg`. As imagens de demonstração já existentes, os números de avaliações, preços e textos continuam sendo o conteúdo do projeto, sem integração com Google ou Instagram. Substitua as fotos provisórias pelas fotos definitivas quando disponíveis.

## Publicar na HostGator

A tag direta do Google Ads `AW-18578424521` e a conversão `Click_whatsapp` estão documentadas em [Google Ads e medição](docs/google-ads.md). A tag externa só carrega após aceitar os cookies. O site não carrega o contêiner GTM anteriormente informado; os arquivos ainda precisam ser publicados na hospedagem e a medição validada no Tag Assistant.

1. Faça backup do site que estiver na pasta do domínio.
2. Envie **`index.html`, `pages/`, `assets/`, `api/`, `robots.txt` e `sitemap.xml`** para `public_html` (domínio principal) ou para a pasta vinculada ao domínio adicional. Configure `SANDRA_CONTACT_TO` e confira o remetente na hospedagem.
3. O arquivo inicial deve ficar em `public_html/index.html`, não dentro de uma pasta extra.
4. Confira o apontamento do domínio, HTTPS, páginas internas e botões de contato.

Para gerar um ZIP contendo somente os arquivos publicáveis:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/gerar-deploy.ps1 -Versao 1.2.0
```

Extraia o ZIP da versão aprovada diretamente na pasta do domínio. Não envie `.git`, `scripts`, `components` ou arquivos de documentação. Para atualizar, envie novamente os arquivos alterados. Se existir um `index.php` de outro site, confira qual página inicial o servidor está usando antes de substituir qualquer arquivo.

Os caminhos dos recursos são relativos, permitindo prévia em subpastas. Os metadados canônicos, Open Graph, JSON-LD, `robots.txt` e `sitemap.xml` usam o domínio de publicação confirmado: `https://www.sandrabarreto.com.br`. A navegação não precisa de regras de SPA no `.htaccess`.

## Verificação

```powershell
py scripts/validate-site.py
```

O verificador usa apenas a biblioteca padrão do Python e confere páginas, arquivos locais, âncoras, títulos, JSON-LD, tokens CSS e remoção da stack anterior. A publicação não depende do Python.

Use `py scripts/validate-home.py` com Playwright e Chrome para verificar a página inicial, ou acrescente `--webkit` para executar com WebKit instalado. O teste cobre o ciclo das curvas, a preferência de movimento reduzido, o teclado, os preços e as respostas simuladas do formulário. Para testar o endpoint PHP com transporte de e-mail simulado, execute `py scripts/validate-contact.py`.

Para validar o consentimento e a conversão do Google Ads no Chrome local, use `py scripts/validate-tracking.py`. A ferramenta requer Playwright e Chrome, intercepta as solicitações externas e não envia conversões ao Google. O teste no Tag Assistant deve ser feito após publicar o site.

## Imagens responsivas e medição móvel

As fotos usam `<picture>` com AVIF e WebP em diferentes larguras, `srcset`, `sizes` e dimensões intrínsecas. Os JPGs originais permanecem como alternativa para navegadores sem suporte aos formatos modernos e como fontes para novas conversões. As imagens de capa e dos artigos têm carregamento prioritário; as imagens das seções inferiores continuam com carregamento adiado.

Os arquivos gerados ficam em `assets/images/responsive/` e são incluídos automaticamente no pacote de publicação. Para regenerá-los, use esta ferramenta opcional de desenvolvimento:

```powershell
py -m pip install 'Pillow>=11.3'
py scripts/optimize-images.py
```

O sincronizador de componentes também ajusta os caminhos de `srcset` conforme a profundidade da página. Após editar os componentes, execute a sincronização e `py scripts/validate-site.py`, que confere os arquivos de cada candidato e as dimensões declaradas.

Para medir quatro páginas representativas com viewport de celular, cache desativado, rede limitada e CPU emulada, use Chrome instalado e Playwright:

```powershell
py -m pip install playwright
py scripts/measure-mobile.py --output "$env:TEMP/sandra-mobile.json"
```

O comando inicia um servidor local temporário, realiza três navegações por página e grava os resultados em JSON. É possível escolher páginas com `--pages / /pages/moema.html` e alterar as repetições com `--runs 3`. Essas dependências são ferramentas de manutenção: não fazem parte do frontend nem são necessárias para abrir ou publicar o site.

Veja os resultados e limites da comparação em [Desempenho móvel e melhorias de SEO](docs/desempenho-mobile.md). A medição local não substitui dados de usuários reais ou uma análise do domínio após a publicação.

A migracao foi desenvolvida na branch `feature/migracao-html-css-js`, criada a partir de `develop`, e integrada a primeira release em `main`. Novos trabalhos seguem `feature/*` ou `fix/*` → `develop` → `main`.

## Versionamento e releases

O projeto segue SemVer no formato `vMAJOR.MINOR.PATCH`: MAJOR para mudancas incompativeis, MINOR para novas funcionalidades compativeis e PATCH para correcoes compativeis.

Cada release deve manter a mesma versao nestes pontos:

- Commit: `chore(release): publica vX.Y.Z`.
- Tag anotada: `vX.Y.Z`.
- Pacote: `deploy/sandra-barreto-site-hostgator-vX.Y.Z.zip`.
- Registro em `CHANGELOG.md`.

O desenvolvimento segue `feature/*` ou `fix/*` → `develop` → `main`. Valide a `develop` e atualize o changelog antes de integrar uma release em `main`. O gerador recebe a versao sem `v`, verifica o conteudo do ZIP e impede sobrescrever pacotes existentes. Gerar um pacote nao cria commit, tag nem publica o site.

Consulte [deploy/README.md](deploy/README.md) para o fluxo de empacotamento e as instrucoes de publicacao. A versao atual no Git e `1.2.0`, com tag `v1.2.0` e pacote `deploy/sandra-barreto-site-hostgator-v1.2.0.zip`. A release foi registrada em `main` a pedido, ainda sem aprovacao final; a publicacao na hospedagem e feita separadamente. As releases `v1.0.0`, `v1.0.1` e `v1.0.2` permanecem no historico.
