# Historico de versoes

Este projeto usa SemVer. Mudancas relevantes sao agrupadas por tipo de Conventional Commit, da versao mais recente para a mais antiga.

## v1.3.1 - 2026-12-22

### Metadados

- Estado: pacote corrigido e release SemVer publicada no Git; publicação na HostGator pendente.
- Tag: `v1.3.1`.
- Artefato: `deploy/sandra-barreto-site-hostgator-v1.3.1.zip`.

### Correções (fix)

- Inclui `servicos.html` no pacote de deploy e faz o gerador validar a presença de arquivos HTML na raiz.

## v1.3.0 - 2026-12-22

### Metadados

- Estado: release SemVer publicada no Git; publicação na HostGator pendente.
- Tag: `v1.3.0`.
- Artefato: `deploy/sandra-barreto-site-hostgator-v1.3.0.zip`.

### Funcionalidades (feat)

- Adiciona uma página completa de serviços com descrições, valores, categorias e chamadas para agendamento pelo WhatsApp.
- Inclui a página de serviços no sitemap e direciona a navegação da home para os atendimentos detalhados.

## v1.2.0 - 2026-12-22

### Metadados

- Estado: release registrada em `main` a pedido, ainda não aprovada; publicação na HostGator pendente.
- Tag: `v1.2.0`.
- Artefato: `deploy/sandra-barreto-site-hostgator-v1.2.0.zip`.

### Funcionalidades (feat)

- Reconstrói a página inicial com fotos e tipografia locais, preços expansíveis, horários de terça a sábado e acesso ao WhatsApp no cabeçalho e em cada serviço.
- Oferece contato alternativo por e-mail em PHP com validação, limite de tentativas e bloqueio de duplicatas. A hospedagem precisa configurar o destinatário.
- Incorpora os ajustes de consentimento, medição e retorno ao topo, preservando o acesso às páginas internas.

### Correções (fix)

- Anima as duas curvas da capa em ciclos contínuos, com pausa fora da tela e versão estática para movimento reduzido.
- Exibe o aviso de cookies após três segundos e o mantém fixo na parte inferior da tela.

### Testes e empacotamento

- Inclui verificações automatizadas da home, do contato, do consentimento e do layout responsivo.
- Atualiza o gerador de pacotes da HostGator para incluir a pasta `api/`.

## v1.1.0 - 2026-11-16

### Metadados

- Estado: medicao de contatos do Google Ads preparada para publicacao na HostGator; validacao no Tag Assistant pendente apos o deploy.
- Tag: `v1.1.0`.
- Artefato: `deploy/sandra-barreto-site-hostgator-v1.1.0.zip`.

### Funcionalidades (feat)

- Integra a tag direta `AW-18578424521` nas 29 paginas, com a conversao `Click_whatsapp` enviada somente no clique em WhatsApp apos aceitar os cookies.
- Adiciona aceitacao, recusa e revisao de preferencias pelo rodape, com persistencia da escolha e recarregamento ao revogar o consentimento.
- Mantem a publicidade personalizada desativada e exclui cadastros de parceiros e cliques de telefone da conversao de WhatsApp.
- Atualiza o aviso de cookies e a politica de privacidade para descrever a medicao implementada.

### Testes e documentacao

- Adiciona verificacao de consentimento, destino da conversao, disparo por clique, persistencia, revogacao, armazenamento bloqueado e layout em seis larguras no Chrome.
- Documenta os identificadores confirmados, a instalacao direta, os limites da medicao e o roteiro de validacao apos a publicacao.

### Empacotamento (build)

- Gera o pacote v1.1.0 com os 127 arquivos publicaveis e preserva os pacotes das releases anteriores.
- Atualiza as instrucoes de deploy e versionamento para a nova release.

## v1.0.2 - 2026-11-06

### Metadados

- Estado: melhorias de desempenho e SEO local preparadas para publicacao, com pacote de deploy atualizado.
- Tag: `v1.0.2`.
- Artefato: `deploy/sandra-barreto-site-hostgator-v1.0.2.zip`.

### Desempenho (perf)

- Adiciona 68 variantes AVIF/WebP de 12 imagens, com selecao responsiva por `picture`, `srcset` e `sizes`, preservando os JPGs originais.
- Declara as dimensoes reais das imagens, preserva o carregamento adiado nas secoes inferiores e ajusta a camada da imagem de capa.
- Registra comparacao local com celular emulado: LCP da home de 3,412 s para 2,080 s e do artigo testado de 3,660 s para 1,672 s.

### Correcoes (fix)

- Atualiza titulo, H1, descricao e Open Graph da home com foco no Campo Belo, Sao Paulo.
- Esclarece o endereco de atendimento nas paginas de bairros, manicure, reflexologia e unhas de gel, incluindo links compartilhados.
- Ajusta caminhos de `srcset` na sincronizacao de componentes e amplia a validacao de arquivos e dimensoes.

### Ferramentas e documentacao

- Adiciona gerador opcional de imagens e ferramenta de medicao movel reproduzivel, sem dependencias novas no frontend publicado.
- Documenta o inventario das 29 paginas, oportunidades de SEO e resultados de desempenho com suas limitacoes.

### Empacotamento (build)

- Gera o pacote v1.0.2 com as 29 paginas e todos os 126 arquivos publicaveis, incluindo as imagens responsivas.
- Preserva os pacotes anteriores e atualiza as instrucoes para usar a nova release.

## v1.0.1 - 2026-11-05

### Metadados

- Estado: correcao do dominio de publicacao em `main`, preparada para o primeiro deploy na HostGator.
- Tag: `v1.0.1`.
- Artefato: `deploy/sandra-barreto-site-hostgator-v1.0.1.zip`.

### Correcoes (fix)

- Configura `https://www.sandrabarreto.com.br` nas 29 paginas, URLs canonicas, Open Graph, JSON-LD, links internos absolutos, componentes, `robots.txt` e `sitemap.xml`.

### Empacotamento (build)

- Gera o pacote v1.0.1 com o dominio confirmado e confere todos os 58 arquivos publicaveis.
- Preserva o pacote e a tag v1.0.0 como historico da primeira release.

## v1.0.0 - 2026-11-05

### Metadados

- Estado: primeira release em `main`, preparada para o deploy na HostGator.
- Tag: `v1.0.0`.
- Artefato: `deploy/sandra-barreto-site-hostgator-v1.0.0.zip`.

### Refatoracoes (refactor)

- Primeira entrega no novo padrao sobre a migracao existente para HTML, CSS e JavaScript puro, com paginas completas e recursos locais.

### Empacotamento (build)

- Substitui a pasta `dist/` por `deploy/` e remove o ZIP legado sem versao.
- Confere o pacote v1.0.0 contra todos os arquivos publicaveis da versao atual.
- Adiciona gerador com versao obrigatoria, validacao dos arquivos do ZIP e protecao contra sobrescrita.
- Mantem o comando anterior como encaminhamento para o gerador versionado.

### Documentacao (docs)

- Define SemVer e alinhamento entre pacote, changelog, commit de release e tag, seguindo os projetos LocTubo e AryaMecanica.
- Documenta o fluxo `feature/*` ou `fix/*` para `develop` e releases em `main`.
