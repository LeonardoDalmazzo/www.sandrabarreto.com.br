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
- Consentimento compatível com a chave `cookie_consent` da versão anterior.
- Links antigos como `#manicure`, `#moema` e `#post-5` encaminham para as novas páginas.
- Cadastro de parceiros prepara uma mensagem para o WhatsApp. O visitante confirma o envio lá. **Não existe recebimento automático, banco de cadastros ou painel administrativo.**

O conteúdo comercial, valores e textos legais foram preservados. Os horários do JSON-LD foram alinhados aos horários já exibidos no contato. A página de manicure teve o endereço fictício do JSON-LD corrigido para o domínio presente no projeto.

As imagens acessíveis foram copiadas dos endereços originais. Duas imagens do blog retornavam HTTP 404 (`photo-1519014816548-bf5fe059e98b` e `photo-1616394584738-fc6e612e71c9`); nesses dois artigos foi reutilizada temporariamente `sobre-podologia.jpg`. As imagens de demonstração já existentes, os números de avaliações, preços e textos continuam sendo o conteúdo do projeto, sem integração com Google ou Instagram. Substitua as fotos provisórias pelas fotos definitivas quando disponíveis.

## Publicar na HostGator

1. Faça backup do site que estiver na pasta do domínio.
2. Envie **`index.html`, `pages/`, `assets/`, `robots.txt` e `sitemap.xml`** para `public_html` (domínio principal) ou para a pasta vinculada ao domínio adicional.
3. O arquivo inicial deve ficar em `public_html/index.html`, não dentro de uma pasta extra.
4. Confira o apontamento do domínio, HTTPS, páginas internas e botões de contato.

Para gerar um ZIP contendo somente os arquivos publicáveis:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/gerar-deploy.ps1 -Versao 1.0.0
```

Extraia `deploy/sandra-barreto-site-hostgator-v1.0.0.zip` diretamente na pasta do domínio. Não envie `.git`, `scripts`, `components` ou arquivos de documentação. Para atualizar, envie novamente os arquivos alterados. Se existir um `index.php` de outro site, confira qual página inicial o servidor está usando antes de substituir qualquer arquivo.

Os caminhos dos recursos são relativos, permitindo prévia em subpastas. Os metadados canônicos, Open Graph, JSON-LD, `robots.txt` e `sitemap.xml` usam `https://sandrabarretopodologia.com.br`, conforme o projeto original. Atualize esses endereços caso publique em outro domínio ou subdiretório. A navegação não precisa de regras de SPA no `.htaccess`.

## Verificação

```powershell
py scripts/validate-site.py
```

O verificador usa apenas a biblioteca padrão do Python e confere páginas, arquivos locais, âncoras, títulos, JSON-LD, tokens CSS e remoção da stack anterior. A publicação não depende do Python.

A migracao foi desenvolvida na branch `feature/migracao-html-css-js`, criada a partir de `develop`, e integrada a primeira release em `main`. Novos trabalhos seguem `feature/*` ou `fix/*` → `develop` → `main`.

## Versionamento e releases

O projeto segue SemVer no formato `vMAJOR.MINOR.PATCH`: MAJOR para mudancas incompativeis, MINOR para novas funcionalidades compativeis e PATCH para correcoes compativeis.

Cada release deve manter a mesma versao nestes pontos:

- Commit: `chore(release): publica vX.Y.Z`.
- Tag anotada: `vX.Y.Z`.
- Pacote: `deploy/sandra-barreto-site-hostgator-vX.Y.Z.zip`.
- Registro em `CHANGELOG.md`.

O desenvolvimento segue `feature/*` ou `fix/*` → `develop` → `main`. Valide a `develop` e atualize o changelog antes de integrar uma release em `main`. O gerador recebe a versao sem `v`, verifica o conteudo do ZIP e impede sobrescrever pacotes existentes. Gerar um pacote nao cria commit, tag nem publica o site.

Consulte [deploy/README.md](deploy/README.md) para o fluxo de empacotamento e as instrucoes do primeiro deploy. A versao `1.0.0` identifica a primeira release em `main`, com tag `v1.0.0` e pacote `deploy/sandra-barreto-site-hostgator-v1.0.0.zip`. A publicacao na hospedagem e feita separadamente.
