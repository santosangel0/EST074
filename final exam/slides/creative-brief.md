# Creative brief — "Henshin do modelo" (Exam 04, EST074)

## Respostas do usuário (entrevista 10/10)
| # | Decisão | Resposta |
|---|---|---|
| 1 | Público e transformação | Professor e turma de EST074; validar metodologicamente cada decisão (de `roteiro_apresentacao_likes.Rmd`). |
| 2 | Mensagem central | De 22 colunas em n = 29 a `Views + Comments` (p = 3), validado e lido dentro dos limites da amostra. |
| 3 | Emoção | **Rigor + nostalgia toku**: rigor estatístico domina, sabor contido das aberturas tokusatsu dos anos 80. |
| 4 | Conceito | **Henshin do modelo**: o modelo se transforma de 22 colunas à forma final; passagens‑chave como estágios. |
| 5 | Uso | Ao vivo, 16 min (14–18 tolerado), 12 slides numerados, HTML estático no GitHub Pages, controle pelo celular via QR Code (P2P). |
| 6 | Matéria | Textos aprovados em `mensagens_slides_likes.Rmd`; visuais em `visual_slides_likes.Rmd`; números das etapas 01–05. |
| 7 | Arco | Roteiro aprovado (triagem → exploratória → multicolinearidade → testes → seleção → diagnóstico → Box‑Cox → modelo final → fechamento). |
| 8 | Identidade | **Painel de transformação**: preto fosco + dourado + um único vermelho; Chakra Petch + B612. |
| 9 | Imagens | Somente SVG nativo com dados reais (decidido em `visual_slides_likes.Rmd`); sem fotos nem imagens geradas. |
| 10 | Movimento | **Varredura do visor**: faixa de luz varre a cada troca; gráficos se desenham; clarão único reservado à virada. |

## Decisões assumidas
- **Resultado dominante:** explicar e convencer (banca); "fazer sentir" só na abertura e na virada do Slide 7.
- **Tese visual:** o deck é o visor de um dispositivo de transformação. O dourado é a *energia do modelo* (o que fica), o vermelho é *alerta* (o que viola um critério), o cinza é *o que saiu*. Toda passagem é uma varredura de leitura do visor; a única descarga de energia (clarão dourado) acontece quando `Views + Comments` se forma.
- **Nostalgia contida:** cartela de estágio no canto (`ESTÁGIO 2 · QUESITO 1b`), cantoneiras de visor, grão fino de scanline estático no fundo; nenhuma marca, logotipo, personagem ou emissora real é imitada.
- **Paleta (tokens):** fundo `#0B0B0D` (preto fosco), superfície `#141417`, linha `#2A2A30`, texto `#ECE8DF`, texto secundário `#9A968C`, destaque `#E2B33C` (dourado), alerta `#E0413A` (vermelho único), neutro de dados `#5C6470`. Razão: preto fosco e dourado evocam a armadura/visor; o vermelho único permanece semântico.
- **Tipografia:** Chakra Petch 500/600/700 (títulos, rótulos de estágio) — cantos chanfrados e largura moderada dão precisão de painel e acomodam os títulos longos aprovados; B612 400/700 (apoio) e B612 Mono 400/700 (tabelas e números) — desenhadas para cockpit, numerais inequívocos à distância. Arquivos locais (latin + latin‑ext) em `fonts/`, licença SIL OFL 1.1 (Google Fonts). Letras gregas (λ, κ, β, σ, χ, α) não existem nesses subsets: usam fallback deliberado `Cambria Math / STIX / serif` em spans `.gk`, nunca no meio de uma palavra latina.
- **Movimento:** passagem = varredura dourada esquerda→direita (≈700 ms) que encobre a origem e deixa a superfície vazia; entradas = stagger curto + draw‑on de SVG; clarão único no Slide 7 (bloco final). `prefers-reduced-motion`: fusão breve e conteúdo direto.
- **Remoto:** PeerJS 1.5.5 (servidor de sinalização público da PeerJS — dependência de rede) + qrcode‑generator 2.0.4. Celular mostra botões, número do slide e a fala de `transcricao.Rmd`. Teclado/clique funcionam sem rede.

## Restrições e clichês a evitar
- Não acrescentar números, legendas ou conclusões ao texto aprovado; texto em tela integral de `mensagens_slides_likes.Rmd` (cabeçalho com nomes e matrículas no Slide 1).
- Evitar: neon roxo, glitch contínuo, estrobos, HUD com dados falsos, imitação de logotipos de séries/emissoras, sombras pesadas, gráficos 3D.
- Barras partem de zero; escalas honestas; o detalhe ampliado do Box‑Cox mostra λ = 1 fora do IC sem maquiar.

## Revisão (registro)
Ver seção final de `storyboard.md` para o que foi verificado no navegador.
