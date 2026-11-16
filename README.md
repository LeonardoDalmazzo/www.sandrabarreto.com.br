# Sandra Barreto — site estático

Repositório atual: [LeonardoDalmazzo/www.sandrabarreto.com.br](https://github.com/LeonardoDalmazzo/www.sandrabarreto.com.br).

O histórico anterior foi preservado. O remoto `origin` aponta para este repositório; o remoto `legacy` mantém a referência ao repositório anterior. O desenvolvimento segue em `feature/*` ou `fix/*`, com integração em `develop` e releases versionadas em `main`.

Site institucional em **HTML, CSS e JavaScript puro**. Não usa React, TypeScript, Tailwind, Vite, npm, backend ou banco de dados. O conteúdo está no HTML e pode ser publicado diretamente na HostGator.

## Abrir e editar

Abra `index.html` no navegador, use o Live Server do editor ou, se tiver Python:

```powershell
py -m http.server 8080
```

Acesse `http://localhost:8080`. Não é necessário instalar dependências ou compilar o site. Geolocalização depende de HTTPS ou localhost e da autorização do visitante.

```text
index.html                      Página principal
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

Edite textos, preços, imagens e metadados diretamente nos arquivos HTML. Para seções comuns, edite o arquivo correspondente em `components/` e sincronize: `pricing.html` concentra a tabela de podologia, `services.html` os tratamentos, `blog.html` os cartões e `contact.html` o contato. As páginas regionais têm títulos e introduções próprios. As seções específicas de manicure são editadas em `pages/manicure.html`. `tokens.css` concentra a identidade visual. Os nomes de classes descrevem componentes, sem dependência de framework CSS.

## Comportamentos

- Menu responsivo com teclado, Escape e estado acessível.
- Perguntas frequentes com `details` e `summary`, funcionando sem JavaScript.
- Seis avaliações, setas, indicadores, pausa e respeito à preferência de movimento reduzido.
- Consentimento explícito para medição de anúncios, com aceitação, recusa e preferências no rodapé. Uma nova escolha é solicitada a quem usou o aviso antigo.
- Links antigos como `#manicure`, `#moema` e `#post-5` encaminham para as novas páginas.
- Cadastro de parceiros prepara uma mensagem para o WhatsApp. O visitante confirma o envio lá. **Não existe recebimento automático, banco de cadastros ou painel administrativo.**

O conteúdo comercial e os valores foram preservados. A política de privacidade descreve a medição de contatos e as preferências de cookies. Os horários do JSON-LD foram alinhados aos horários já exibidos no contato. A página de manicure teve o endereço fictício do JSON-LD corrigido para o domínio presente no projeto.

As imagens acessíveis foram copiadas dos endereços originais. Duas imagens do blog retornavam HTTP 404 (`photo-1519014816548-bf5fe059e98b` e `photo-1616394584738-fc6e612e71c9`); nesses dois artigos foi reutilizada temporariamente `sobre-podologia.jpg`. As imagens de demonstração já existentes, os números de avaliações, preços e textos continuam sendo o conteúdo do projeto, sem integração com Google ou Instagram. Substitua as fotos provisórias pelas fotos definitivas quando disponíveis.

## Publicar na HostGator

A tag direta do Google Ads `AW-18578424521` e a conversão `Click_whatsapp` estão documentadas em [Google Ads e medição](docs/google-ads.md). A tag externa só carrega após aceitar os cookies. O site não carrega o contêiner GTM anteriormente informado; os arquivos ainda precisam ser publicados na hospedagem e a medição validada no Tag Assistant.

1. Faça backup do site que estiver na pasta do domínio.
2. Envie **`index.html`, `pages/`, `assets/`, `robots.txt` e `sitemap.xml`** para `public_html` (domínio principal) ou para a pasta vinculada ao domínio adicional.
3. O arquivo inicial deve ficar em `public_html/index.html`, não dentro de uma pasta extra.
4. Confira o apontamento do domínio, HTTPS, páginas internas e botões de contato.

Para gerar um ZIP contendo somente os arquivos publicáveis:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/gerar-deploy.ps1 -Versao 1.1.0
```

Extraia `deploy/sandra-barreto-site-hostgator-v1.1.0.zip` diretamente na pasta do domínio. Não envie `.git`, `scripts`, `components` ou arquivos de documentação. Para atualizar, envie novamente os arquivos alterados. Se existir um `index.php` de outro site, confira qual página inicial o servidor está usando antes de substituir qualquer arquivo.

Os caminhos dos recursos são relativos, permitindo prévia em subpastas. Os metadados canônicos, Open Graph, JSON-LD, `robots.txt` e `sitemap.xml` usam o domínio de publicação confirmado: `https://www.sandrabarreto.com.br`. A navegação não precisa de regras de SPA no `.htaccess`.

## Verificação

```powershell
py scripts/validate-site.py
```

O verificador usa apenas a biblioteca padrão do Python e confere páginas, arquivos locais, âncoras, títulos, JSON-LD, tokens CSS e remoção da stack anterior. A publicação não depende do Python.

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

Consulte [deploy/README.md](deploy/README.md) para o fluxo de empacotamento e as instrucoes de publicacao. A versao atual e `1.1.0`, com tag `v1.1.0` e pacote `deploy/sandra-barreto-site-hostgator-v1.1.0.zip`, incluindo medicao de contatos do Google Ads e preferencias de cookies. As releases `v1.0.0`, `v1.0.1` e `v1.0.2` permanecem no historico. A publicacao na hospedagem e feita separadamente.
