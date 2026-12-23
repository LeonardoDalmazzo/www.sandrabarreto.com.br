# Pacotes de deploy

Pacotes de publicacao na HostGator, com versoes SemVer `MAJOR.MINOR.PATCH`.

- PATCH: correcoes compativeis, por exemplo `1.0.1`.
- MINOR: novas funcionalidades compativeis, por exemplo `1.1.0`.
- MAJOR: mudancas incompativeis, por exemplo `2.0.0`.

## Gerar pacote

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/gerar-deploy.ps1 -Versao 1.3.1
```

O comando prepara `deploy/sandra-barreto-site-hostgator-v1.3.1.zip`.
O script valida a versao e todos os arquivos publicaveis no ZIP, e recusa sobrescrever pacotes existentes. O comando antigo `scripts/package-hostgator.ps1` tambem aceita `-Versao` e encaminha para o novo gerador.

Na próxima versão, extraia o ZIP diretamente na pasta do domínio, com `index.html`, `pages/`, `assets/`, `api/`, `robots.txt` e `sitemap.xml` na raiz. Confira PHP 8.2+, `mail()` e o destinatário `SANDRA_CONTACT_TO` conforme o [guia de contato](../docs/contato.md). Faça backup antes da atualização e confira páginas e contatos em HTTPS depois da publicação.

## Fechar release

1. Desenvolva em `feature/*` ou `fix/*`, integrando em `develop`.
2. Valide o site com `py scripts/validate-site.py` e a medicao com `py scripts/validate-tracking.py`, atualize `CHANGELOG.md` e gere o pacote.
3. Integre a versao validada em `main`, com commit `chore(release): publica vX.Y.Z` e tag anotada `vX.Y.Z`.
4. Mantenha a mesma versao no changelog, no pacote, no commit e na tag.

Os ZIPs finais podem ser versionados no Git; apenas arquivos temporarios sao ignorados. Use `sandra-barreto-site-hostgator-v1.3.1.zip` para publicar a versao atual em `www.sandrabarreto.com.br`. Os pacotes `v1.0.0`, `v1.0.1`, `v1.0.2`, `v1.1.0`, `v1.2.0` e `v1.3.0` permanecem como historico; o primeiro usa o dominio anterior. Novos pacotes devem usar uma nova versao SemVer.

## Publicar ou atualizar - v1.3.1

1. Faca backup dos arquivos existentes na pasta do dominio.
2. Envie `sandra-barreto-site-hostgator-v1.3.1.zip` pelo Gerenciador de Arquivos da HostGator.
3. Extraia o pacote diretamente em `public_html` ou na pasta vinculada ao dominio. O `index.html` deve ficar na raiz dessa pasta.
4. Confira se nao existe um arquivo inicial de outro site, como `index.php`, sendo servido antes de `index.html`.
5. Acesse o dominio com HTTPS e confira a pagina inicial, a nova pagina de servicos, paginas internas, menu mobile, imagens, formulario de contato e links do WhatsApp.
6. No Tag Assistant, aceite os cookies e confira a tag `AW-18578424521` e a conversao `Click_whatsapp` somente ao clicar no WhatsApp. Em uma sessao nova, recuse os cookies e confira que a tag nao carrega.

O ZIP inclui `index.html`, `servicos.html`, `pages/`, `assets/`, `api/`, `robots.txt` e `sitemap.xml`, com a nova pagina de atendimentos, imagens responsivas AVIF/WebP, medicao do Google Ads e o endpoint PHP do formulario. Configure `SANDRA_CONTACT_TO` na hospedagem antes de validar o envio de contatos. Nao exige instalacao de dependencias ou compilacao. O envio e a extracao na hospedagem sao feitos separadamente da release no Git.

O dominio configurado nos metadados, URLs canonicas, `robots.txt` e `sitemap.xml` e `https://www.sandrabarreto.com.br`. Se a hospedagem usar outro dominio, atualize esses enderecos e gere um novo pacote antes do deploy.

Gerar um ZIP nao publica o site nem cria uma release no Git.
