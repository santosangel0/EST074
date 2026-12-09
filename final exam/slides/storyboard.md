# Storyboard — Henshin do modelo (12 slides, 16 min, ao vivo)

Contrato de cena para todas as passagens: **varredura → superfície vazia → entradas → leitura estável** (`ciclo-de-cena.md`). Passagem padrão: faixa dourada com borda de luz cruza o palco da esquerda para a direita em 700 ms (`cubic-bezier(.7,0,.3,1)`); a origem é recoberta por uma cortina preta que acompanha a faixa; ao fim, a cortina sai e o destino aparece **vazio** (só fundo, cartela de estágio e número). Gatilho: avanço do apresentador (teclado, clique, celular). Retorno: mesma varredura da direita para a esquerda. Movimento reduzido: fusão 200 ms + conteúdo estável direto. O tempo da passagem está incluído no tempo de cada slide.

Entradas (todas no DOM, ocultas antes da superfície aparecer): título por wipe `clip-path` (450 ms) → visual dominante (draw‑on de linhas/barras 600–900 ms) → apoios (fade+deslocamento 8 px, stagger 60 ms). Leitura estável em ≈1,6 s após o gatilho.

| Slide | Papel na história | Mensagem / texto em tela | Composição e imagem | Movimento / passagem | Tempo |
|---|---|---|---|---|---|
| 1 | Abertura + desafio dimensional (Estágio 1 · 1a) | Cabeçalho (curso + nomes/matrículas), título aprovado, Y, 4 filtros, base do modelo completo | **Diagrama anotado** horizontal: bloco "22 colunas" → 4 portões de filtro com desvio para baixo das colunas removidas (cinza) → bloco final dourado (Y + 10 preditoras, p = 14, 15 g.l.). Foco: o fluxo; o cabeçalho é pequeno no topo. | Abertura: palco vazio → linha de fluxo se desenha (draw‑on 900 ms) → portões acendem em sequência → desvios caem → bloco final carrega dourado. Estável em ~2,2 s. | 1:15 |
| 2 | Exploratória univariada | Título; tabela enxuta; box‑plots; rótulos #3/#5; nota de leitura | **Gráfico + tabela**: 4 box‑plots verticais em escalas próprias (2/3 da largura), média como losango dourado, só #3 e #5 rotulados; tabela à direita. | Varredura → caixas crescem a partir da mediana (500 ms) → atípicos surgem com rótulo → tabela. | 1:15 |
| 3 | Exploratória categórica e bivariada | Título; resumo das 4 qualitativas; 3 dispersões com r | **Painel**: 4 fileiras de 29 quadrados (esq.), `#22 Spectreman` isolado em vermelho‑alerta; 3 dispersões (dir.) com #3/#5. | Varredura → quadrados preenchem por fileira (stagger) → quadrado #22 destaca → pontos das dispersões aparecem. | 1:15 |
| 4 | Alerta de multicolinearidade (Estágio 2 · 1b) | Título; faixa EMQ com sinal invertido; 13 VIFs; espectral | **Gráfico protagonista + apoio lateral**: barras horizontais (0–30) com corte tracejado em 5; 3 barras vermelhas rotuladas; 10 neutras + nota; à direita 3 barras divergentes do autovetor + equação + λ/κ. | Varredura → linha de corte desenha → barras crescem (as vermelhas por último) → barras divergentes abrem do zero. | 1:20 |
| 5 | Correção | Título; estratégia; Antes → Depois; 12 VIFs | **Mesmo gráfico do Slide 4** (mesma escala, mesma posição) agora com 12 barras curtas neutras; quadro *Antes → Depois* à direita. | Varredura → barras crescem e param junto do zero (o vazio à direita do corte é a mensagem) → quadro entra linha a linha. | 1:15 |
| 6 | Significância (Estágio 3 · 1c) | Título; manchete ANOVA; \|t_c\| de 13 colunas; blocos | **Manchete + gráfico protagonista**: barras de \|t_c\| com linha crítica 2,1314; Views/Comments douradas; quadro de 2 linhas dos blocos. | Varredura → manchete wipe → barras crescem; só duas cruzam a linha. | 1:20 |
| 7 | Seleção e **virada (henshin)** | Título; trilha de 7 remoções; comparação; F conjunto | **Passo a passo horizontal**: 7 fichas que se apagam em sequência → bloco final `Views + Comments`; tabela Completo vs. Reduzido e linha do F abaixo. | Varredura → fichas entram e cada uma esmaece (stagger 120 ms) → **clarão dourado único (260 ms) + brilho metálico** no bloco final → tabela/linha do F. | 1:25 |
| 8 | Diagnóstico de resíduos (Estágio 4 · 1d) | Título; painel 2×2; faixa‑resumo | **Painel de indicadores** 2×2 de pesos iguais; #5 e #15 sempre na mesma cor (dourado); bandas ±3 vermelhas tracejadas. | Varredura → eixos/bandas desenham → pontos aparecem por quadrante (stagger 80 ms) → faixa. | 1:20 |
| 9 | Influência e estabilidade | Título; Tabela 1; regra; Tabela 2 | **Tabela com destaque**: células acima do corte em vermelho; Covratio > 1 de #3/#5 em dourado (ganho de precisão); Tabela 2 limpa. | Varredura → Tabela 1 linhas → células sinalizam → regra → Tabela 2. | 1:25 |
| 10 | Transformação? | Título; curva Box‑Cox; detalhe ampliado; mini‑tabela; decisão | **Gráfico protagonista + detalhe**: curva λ −1 a 2 com IC sombreado e marcos 0 / 0,5 / 1; inset 0,95–1,25 mostrando λ = 1 fora do IC por 0,010. | Varredura → curva desenha da esquerda (900 ms) → marcos → inset abre → tabela. | 1:10 |
| 11 | Modelo final (Estágio 5 · 1e) | Título; equação; tabela t(26); Obs vs Pred | **Conceito + exemplo**: equação dourada no topo, tabela central com coluna "Escala prática" realçada; gráfico pequeno à direita. | Varredura → equação wipe → tabela → pontos sobre y = x. | 1:30 |
| 12 | Fechamento do arco | Título; Bloco 1; Bloco 2 | **Comparação em duas colunas** só tipográfica; trajetória em linha com `Views + Comments` em dourado metálico. | Varredura → colunas entram → brilho metálico único na palavra final. Estável para perguntas. | 1:30 |

**Total:** 16:00 (passagens incluídas).

## Shaders / intervenções de luz
| cena | função | área | técnica | fase | estado inicial | duração | leitura | pausa/limpeza | fallback |
|---|---|---|---|---|---|---|---|---|---|
| todas | passagem | palco inteiro, camada própria | CSS (gradiente + clip-path) | transição | fora do quadro | 700 ms | encerra antes das entradas | removida ao fim | fusão 200 ms |
| 7, 12 | revelação (energia) | só o bloco final | `background-clip:text` com gradiente dourado animado (WAAPI) | entrada | gradiente fora do texto | 900 ms, uma vez | termina estático dourado | cancelado ao sair | cor sólida |
| 7 | virada | palco, camada própria | flash dourado opacity 0→.35→0 | entrada | 0 | 260 ms, único | — | removido | omitido |
| fundo | atmosfera | fundo, fora do texto | scanline/grão SVG estático | sempre | — | estático | não varia sob texto | — | — |

## Registro de verificação
Inspeção em Chrome via Playwright (`build/shoot.py`), servidor local `python -m http.server 8765`.

**Rodada 1 (1920×1080):** erro de JS no waffle (`Rede Record` com 1 vídeo exportado como escalar) impedia a montagem; corrigido. Achados visuais corrigidos em lote: linha dourada do S1 atravessando títulos dos filtros; vírgula decimal separada por espaço (B612 Mono com `fmt` pt-BR) em tabelas e eixos → números passam a B612 proporcional; rótulos de gráfico sem contorno; textos pequenos nos S1, S7, S9, S11, S12; chapéu de `Likes` deslocado no S11; controles de navegação visíveis demais.

**Rodada 2:** colisões residuais de rótulos — tick "3 mi" sob rótulo do #3 RX (S2), `λ̂` e "sem transformação" sobre a curva (S10, painel e detalhe), "y = x" sobre #3 RX (S11). Corrigidas.

**Rodada 3 (confirmação):** 12 slides atingem estado estável, sem overflow do palco, console limpo, fontes Chakra Petch/B612/B612 Mono carregadas. Frames da passagem 6→7: meio da varredura mostra só a origem sendo recortada; destino aparece vazio (só título) e as entradas começam depois.

**Funcional:** navegação rápida (6 toques durante a varredura) perdia um passo → alvo em andamento passou a contar; agora chega ao slide 7. `End` → 12. `prefers-reduced-motion`: troca em fade de 200 ms e conteúdo estável imediato. Viewport 1366×768: palco não centralizava ao escalar → corrigido (`position: fixed` + translate). Página `?remote=` em 390×844 carrega e conecta ao servidor PeerJS (erro `peer-unavailable` esperado com id falso).

**Limitações:** controle pelo celular não testado em aparelho real; depende do servidor público PeerJS e de rede no dia (sem rede, use teclado/clicker). Nenhuma publicação no GitHub Pages foi feita.

**Revisão 2 — cronômetro e limpeza de texto:** removidas as 16 ocorrências de "(visto nessa disciplina)" do texto em tela (slides 4–12). Cronômetro no canto inferior direito: dígitos grandes, estado (em espera / em curso / pausado / tempo esgotado), ritmo contra a janela planejada do slide atual (no ritmo / adiantado / atrasado, a partir de `acum.` da transcrição) e 12 segmentos proporcionais às metas. Controlado pelo celular (Iniciar/Pausar; Zerar pede confirmação) ou teclado (`T` / `Shift+T`); o estado persiste ao recarregar. Teste ponta a ponta com dois navegadores via PeerJS: iniciar, pausar, zerar, atraso e tempo esgotado conferidos; 12 slides sem sobreposição com o painel.

**Revisão 3:** cronômetro retirado da tela a pedido — permanece só no celular (o apresentador guarda o estado, que sobrevive a recarregar; atalhos `T`/`Shift+T` removidos por não terem retorno visual). Nome corrigido para Daniel Vieira (slide 1 e documentos Rmd/HTML). Teste com dois navegadores: iniciar, avançar, recarregar o apresentador (tempo continua) e zerar conferidos; regressão dos 12 slides limpa.

**Revisão 4:** retirado do slide 6 o quadro de testes F parciais por SQ Extra (Category e Broadcast), junto com o trecho correspondente da fala em `transcricao.Rmd` (notas do celular regeneradas), `mensagens_slides_likes.Rmd` e `visual_slides_likes.Rmd`.
