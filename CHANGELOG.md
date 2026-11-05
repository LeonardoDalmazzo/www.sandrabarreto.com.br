# Historico de versoes

Este projeto usa SemVer. Mudancas relevantes sao agrupadas por tipo de Conventional Commit, da versao mais recente para a mais antiga.

## Nao publicado

- Nenhuma mudanca adicional registrada.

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
