# Imagens responsivas, SEO local e desempenho móvel

**Data:** 06/11/2026

**Branch:** `feature/seo-imagens-mobile`

**Escopo:** versão migrada em HTML, CSS e JavaScript puro, servida localmente.

## Alterações implementadas

- Home com título `Podóloga no Campo Belo, SP | Sandra Barreto` e H1 `Podologia clínica no Campo Belo, São Paulo`.
- Descrição e metadados Open Graph da home alinhados ao conteúdo e ao endereço no Campo Belo.
- Títulos, descrições, H1 e introduções de Brooklin, Campo Limpo, Itaim Bibi, Moema, Zona Sul, reflexologia e unhas de gel esclarecem onde o atendimento ocorre. A página de manicure e os links compartilhados também foram alinhados.
- 68 variantes AVIF/WebP, em diferentes larguras, geradas a partir dos 12 JPGs existentes. Os arquivos originais foram preservados como fontes e alternativa de compatibilidade.
- Imagens em `<picture>` com `srcset` e `sizes`, permitindo a escolha do formato e da largura pelo navegador.
- Dimensões reais declaradas em todas as imagens, incluindo Instagram, cartões e artigos do blog; carregamento prioritário para capa e imagens dos artigos, e adiado nas seções inferiores.
- Camadas da capa isoladas para exibir a imagem abaixo da sobreposição e do texto.
- Sincronização dos componentes atualizada para ajustar todos os caminhos relativos de `srcset`; validador ampliado para conferir candidatos, arquivos e dimensões.

As rotas e URLs canônicas foram preservadas. As alterações estão incluídas no pacote `deploy/sandra-barreto-site-hostgator-v1.0.2.zip`. Os ZIPs de releases anteriores permanecem preservados; a publicação na hospedagem é feita separadamente.

## Condições da medição

Comparação entre a versão local anterior às alterações e a versão local modificada, usando `scripts/measure-mobile.py` e o mesmo Chrome instalado:

| Condição | Configuração |
| --- | --- |
| Navegador | Chrome 156.0.8078.80, headless |
| Viewport | 390 × 844 pixels CSS |
| Densidade de pixels | 3 |
| Emulação | Dispositivo móvel com toque e user agent Android |
| Rede | Download de 1,6 Mbps, upload de 0,75 Mbps e latência de 150 ms |
| CPU | Desaceleração emulada de 4 vezes |
| Cache | Desativado; contexto isolado a cada navegação |
| Movimento | Preferência por movimento reduzido |
| Amostra | 3 navegações por página e por versão; valores apresentados pela mediana |
| Janela observada | Carregamento inicial e mais 1,5 s após `load`, sem rolagem ou interação |
| Servidor | HTTP local temporário, restrito a `127.0.0.1` |

O teste usa PerformanceObserver e a API de desempenho do navegador. **Não é uma nota do Lighthouse/PageSpeed, medição em aparelho físico ou dado de usuários reais.** A comparação inclui as mudanças de conteúdo e layout da abertura, além da otimização das imagens. Tempos podem variar com a máquina e as condições de execução, como explica a [documentação do Chrome sobre variabilidade das medições](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring#why-your-score-fluctuates).

## Resultados

LCP indica quando o maior elemento de conteúdo da área visível foi apresentado. A medição local ajuda no diagnóstico; os resultados de usuários reais precisam ser verificados após a publicação, conforme a [orientação sobre LCP](https://web.dev/articles/optimize-lcp).

| Página | LCP antes | LCP depois | Redução do LCP | FCP antes | FCP depois | CLS antes/depois |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 3,412 s | 2,080 s | 39,0% | 1,944 s | 2,008 s | 0 / 0 |
| Brooklin | 3,376 s | 2,048 s | 39,3% | 1,924 s | 1,968 s | 0 / 0 |
| Manicure | 3,600 s | 1,880 s | 47,8% | 1,772 s | 1,816 s | 0 / 0 |
| Artigo sobre laser para micose | 3,660 s | 1,672 s | 54,3% | 1,548 s | 1,628 s | 0 / 0 |

O FCP, que representa a primeira apresentação de conteúdo, oscilou para cima entre 44 e 80 ms. A melhora observada está no LCP e na transferência de imagens; a amostra não demonstra melhora de todas as métricas. CLS igual a zero descreve somente a janela inicial observada, sem rolagem. Não foi medido INP de usuários reais.

### Imagens transferidas durante a abertura

Valores somados de `transferSize` dos recursos de imagem, incluindo cabeçalhos informados pelo navegador. Não incluem a rolagem completa da página. KB nesta tabela corresponde a 1.000 bytes.

| Página | Antes | Depois | Redução aproximada |
| --- | --- | --- | --- |
| Home | 211,4 KB | 70,5 KB | 66,6% |
| Brooklin | 211,4 KB | 70,5 KB | 66,6% |
| Manicure | 268,1 KB | 104,7 KB | 60,9% |
| Artigo sobre laser para micose | 238,9 KB | 72,4 KB | 69,7% |

Na viewport e densidade testadas, o navegador escolheu `hero-1200.avif` para a capa e `blog-photo-1579684385127-1ef15d508118-1200.avif` para o artigo. Outros dispositivos podem escolher larguras diferentes, conforme `sizes` e `srcset`; essa é a finalidade das [imagens responsivas](https://web.dev/articles/serve-responsive-images).

### Exemplos dos arquivos gerados

Tamanhos dos arquivos, sem cabeçalhos HTTP:

| Imagem | JPG original | AVIF de 480 px | AVIF de 1200 px |
| --- | --- | --- | --- |
| Capa | 211,1 KB / 1600 px | 19,3 KB | 70,2 KB |
| Foto do artigo sobre pé diabético | 305,7 KB / 1200 px | 33,2 KB | 106,1 KB |
| Foto do artigo sobre laser para micose | 238,6 KB / 1200 px | 23,0 KB | 72,1 KB |

As 68 variantes somam aproximadamente 2,09 MB no repositório. Como são mantidos formatos e tamanhos alternativos, o pacote total cresce; o navegador baixa apenas o candidato escolhido para cada imagem, e não todos os arquivos gerados.

## Verificações realizadas

- `py scripts/validate-site.py`: 29 páginas aprovadas, incluindo links, âncoras, JSON-LD, dimensões e caminhos de `srcset`.
- Navegação HTTP local das 29 páginas em Chrome: respostas 200, um H1 por página, título consistente com Open Graph e todas as imagens decodificadas com dimensões declaradas.
- Seleção de AVIF e testes de alternativa WebP e JPG no navegador, desabilitando os tipos anteriores de `<source>`.
- Testes de ausência de rolagem horizontal da página em larguras de 320, 390, 640, 768, 1024, 1280, 1536, 1920 e 2560 px, na home, no Brooklin e em um artigo.
- Menu móvel abrindo e fechando por Escape, abertura de artigo por arquivo local e inspeção visual de capturas de tela.
- Nenhum erro de JavaScript ou resposta de recurso com status 400 ou superior na verificação HTTP das páginas.
- As 68 imagens geradas foram abertas e decodificadas com Pillow.
- Sincronização repetida dos componentes sem alterar os arquivos novamente.

## Reproduzir e consultar os dados

As ferramentas de desenvolvimento são opcionais. O site publicado continua sem dependências de Python ou de frontend adicional.

```powershell
py -m pip install 'Pillow>=11.3' playwright
py scripts/optimize-images.py
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/sync-components.ps1
py scripts/validate-site.py
py scripts/measure-mobile.py --output "$env:TEMP/sandra-mobile.json"
```

O Chrome deve estar instalado. A variável `CHROME_PATH` pode indicar outro executável compatível. Os [dados das navegações antes e depois](metricas-mobile.json) registram as configurações, amostras e arquivos escolhidos. A medição usa servidor local e não acessa o domínio público.

Após publicar a versão atualizada, conferir as páginas e os recursos no domínio real, executar uma medição móvel em PageSpeed Insights e acompanhar os dados disponíveis no Search Console. CDN, cache, compressão HTTP e tempo de resposta da hospedagem não são representados por este servidor local.
