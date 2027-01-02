# Horizonte — roteiro de refinamento (5 etapas)
Uma etapa por vez. Não iniciar a próxima sem validação da anterior com Paulo.
| Etapa | Estado |
|---|---|
| 1. Iluminação atmosférica | Concluída · V40 publicada e aprovada por Paulo em 01/01/2027 |
| 2. Vida e comportamento dos moradores | Concluída · V43 aprovada por Paulo; ajuste final V44 publicado e verificado |
| 3. Identidade arquitetônica | Concluída tecnicamente · V47, validação visual de Paulo pendente |
| 4. Segredos e easter eggs | Em andamento · V52 |
| 5. Realismo operacional dos CDs | Pendente |
## Etapa 1 — iluminação
- [x] Perfis contínuos de amanhecer, dia, poente, hora azul e noite; nuvens influenciam a luz.
- [x] Sombras direcionais quantizadas; reflexos no rio e postes com orçamento gráfico.
- [x] Janelas originais dos sprites iluminadas de forma determinística conforme horário; máscaras derivadas dos atlas próprios.
- [x] Controle Ambiente: horários fixos e comparação V40 / V39.1 sem movimentar a câmera.
- [x] Iluminação atmosférica também no modo 3D experimental (sem máscaras de janelas em WebGL); interiores preservados.
- [x] Build, lint e 146 testes automatizados aprovados; publicação concluída.
- [x] Comparação visual no jogo publicado: Ceres, céu aberto, 22:00, V39.1 vs V40 na mesma câmera; janelas e postes visivelmente mais luminosos. Poente às 18:09 também confirmado. Indicador do desenho do mapa: 5 ms em ambas as versões na amostra noturna em modo econômico automático (não é FPS total nem benchmark de celular).
- [x] Aprovação de Paulo recebida. Teste específico de desempenho no celular permanece sem medição formal.
Para A/B: abrir Ambiente, selecionar Céu aberto, Pôr do sol ou Noite e alternar a luz original/refinada sem mover a câmera. O relógio da operação continua independente da hora visual. O clima suaviza a transição; aguarde estabilizar. O diagnóstico `horizonteDiagnostics.lighting()` informa perfil, câmera, clima e tempos de renderização.
Limites: sombras são aproximações 2D e não sombras geométricas de cada telhado; máscaras de vidro não cobrem todos os estilos; o modo leve reduz pontos luminosos e janelas distantes.

## Etapa 2 — vida e comportamento
- [x] Rotinas sociais distintas ao longo do dia, com praça, quadra e quintais existentes.
- [x] Caminhada, passeio com cachorro, leitura, conversa, basquete, manutenção do quintal.
- [x] Moradores saem dos locais seguindo percursos na chuva, e retornam com tempo firme; horário noturno reduz atividades externas.
- [x] Menu Vida: horários visuais, locais, atividades e acompanhamento explícito de um morador.
- [x] Compras e logística existentes permanecem independentes das cenas sociais.
- [x] Lint, build e 149 testes aprovados; publicação GitHub Pages concluída.
- [x] Verificação ao vivo no navegador: menu Vida, praça de Ceres às 06:09, passeio de Rafael com Tico, acompanhamento opt-in e quadra às 18:09 com dois jogadores. Sete locais, treze moradores novos; testes locais também cobrem chuva, noite e trajetórias.
- [x] Paulo aprovou as melhorias de vida e comportamento na V43.
- [ ] Teste de desempenho no celular.
As cenas locais são uma simulação ilustrativa, não itinerários completos de casa a praça. O horário visual escolhido controla as cenas sociais; a economia usa seu relógio próprio. O cão e a bola são modelos procedurais no modo pixel e formas simplificadas no modo 3D experimental.

### V42 — ampliação da etapa 2, por solicitação de Paulo
- [x] Circuitos de pedestres nas ruas de Ceres e Rialma, validados contra ruas, lotes e rio; mais visitantes nas praças.
- [x] População de 281 personagens locais, em 60 pontos, incluindo 52 circuitos de calçada; horários diferentes e saída gradual pela chuva.
- [x] Menu Vida com contador de ativos/total e acesso a todos os pontos sem sobrecarregar a navegação.
- [x] Visita fictícia de Oliver: limusine branca original em percurso sobre ruas existentes, acompanhável pelo menu Vida; trilha instrumental original `Estrada de Domingo`, tocada apenas com som habilitado e câmera próxima. Sem áudio, melodia, figurino ou assets de clipe de Oliver Tree.
- [x] Build, lint e 152 testes aprovados; GitHub Pages publicado com sucesso.
- [x] Navegador: 279 de 281 moradores ativos às 18:09; acesso direto à limusine em movimento no mapa às 12:00 e rótulo da homenagem visível.
- [ ] Aprovação de Paulo, desempenho em celular e audição efetiva da trilha ainda não verificados.
A limusine é um veículo cenográfico com espera por tráfego próximo, não um simulador completo de trânsito; circuitos de calçada são percursos locais, não deslocamentos completos de origem/destino.

### V43 — refinamento da etapa 2
- [x] Limusine branca com teto solar aberto e personagem fictício original com cabelo arredondado, jaqueta colorida e gesto animado; teto fechado na chuva.
- [x] Legenda genérica, câmera mais próxima sem cobrir o passageiro; nome Saulo corrigido em casa, rotina e gestão, com link antigo preservado.
- [x] Oito testes locais, CI completo e publicação aprovados; navegador verificou personagem, teto solar, legenda genérica e Casa do Saulo.
- [x] Paulo aprovou a V43 e solicitou explicação das três versões do Rio das Almas.
- [ ] Teste no celular.

### V44 — história local no passeio do rio
- [x] Três versões orais: promessa religiosa dos garimpeiros, enchente e canoas vazias. Fonte: Mauro Cruz, portal de Pirenópolis, 27/08/2019. Curiosidade documentada sobre Rialma, fonte Prefeitura de Rialma.
- [x] Introdução uma vez por sessão ao visitar pescaria ou lenda; botão para reler, e opção de rever cena fictícia. Fechamento preserva câmera; lenda começa após leitura na primeira visita.
- [x] Dois testes locais, CI completo e publicação aprovados; navegador confirmou introdução nas duas visitas, retorno à lenda, replay, releitura e retorno à pescaria.
- [ ] Teste de desempenho em celular e revisão de Paulo do ajuste final V44.


### V45 — início da etapa 3
- [x] Pescador e cachorro visíveis também de noite; cena inicia com proximidade, permite replay e espera leitura do histórico do rio.
- [x] Casa de Saulo: mesmo projeto, close noturno, violino e família se aproxima após a música.
- [x] Teatro das Almas em terreno livre, estilo romano original; interior isolado da renderização urbana, apresentação noturna, aplausos e cortina.
- [x] Trecho final de Paganini, Capricho 24, edição Ricordi c.1818–20, p.46, chapa 403 (IMSLP 330985); síntese própria, sem gravação comercial.
- [ ] Validar com Paulo antes de concluir a etapa 3.

### V46 — acabamento de Paganini
- [x] Personagem original em pixel art, maior e detalhado, com arco vinculado às notas e reverência após o recital.
- [x] Violino solo renderizado localmente com banco de amostras TimGM6mb (licença GPL-2), em MP3 leve; fonte e créditos em docs/horizonte-paganini-audio.md.
- [ ] Validar o novo timbre no celular de Paulo.

### V47 — fechamento arquitetônico
- [x] Pavimentos, remendos, marcas de desgaste, sarjetas, grelhas e juntas de calçada em escala métrica e detalhe limitado por zoom.
- [x] Faixas de pedestres com listras dimensionadas, linhas de aproximação e rampas ilustrativas.
- [x] Ceres: postes clássicos e iluminação quente; Rialma: postes de LED e iluminação fria, posições verificadas junto às vias.
- [x] Variedade regional de jardins, calçadas, cercas e variantes dos modelos; margens com pedras e vegetação.
- [x] Preservação das vias reais, CDs e locais interativos; nenhum easter egg novo nesta etapa.
- [ ] Validação de Paulo no celular antes de iniciar a etapa 4.

### V48 — entrevista na Estação 07
- [x] Diálogo em duas etapas, com pergunta do repórter, breve pausa e resposta original do visitante.
- [x] Legendas por interlocutor, microfone animado e áudio anterior do visitante preservado; voz do repórter via síntese de fala do navegador, quando disponível.
- [x] Repetição da entrevista e cancelamento de fala ao sair.
- [ ] Validação da voz do repórter em celular.

### V49 — voz e legenda da entrevista
- [x] MP3 de fala em português brasileiro integrado ao bundle; usa o mixer Web Audio existente, sem síntese nativa do navegador.
- [x] Uma legenda estável por interlocutor, com contraste, quebra de linha e tempos ajustados à duração das gravações.
- [x] Botão Rever entrevista aceita toque; reprodução reinicia e cancela áudio anterior.
- [x] Paulo aprovou a cena V49 no celular.

### V50 — o capitão de quatro patas
- [x] Mantida a sequência de 30 segundos: fisgada, equilíbrio perdido, queda, nado, subida e recuperação.
- [x] Chapéu voa até o cachorro e retorna ao pescador; cachorro sentado, abana o rabo e reage às tentativas de recuperar a pesca.
- [x] Gotas de água, detalhes visuais nos personagens e falas/som sincronizados; frase cômica original gravada em português brasileiro.
- [x] Botão Rever pescaria aceita toque, interrompe áudio anterior e reinicia; legenda estável.
- [x] Paulo aprovou a pescaria V50 no celular.

### V51 — lenda do Rio das Almas
- [x] Visita noturna temporária, sem alterar o horário escolhido para a cidade; névoa localizada, canoa vazia seguindo a linha do rio no sentido contrário à correnteza e glimmers discretos.
- [x] Narração original em português brasileiro e quatro legendas sincronizadas com a gravação. Sons externos suavizados e retomados ao final.
- [x] História anterior preservada com as três versões populares, distinção entre tradição e fato e links das fontes; cena de ficção explícita.
- [x] Reprodução por proximidade noturna ou visita guiada, botão rever, cancelamento ao sair. Duração preservada de 18 segundos.
- [ ] Validar V51 no celular de Paulo.

### V52 — visitante excêntrico
- [x] Cena guiada de 32 segundos em trecho livre validado à margem da via; limusine branca existente chega, porta abre, motorista e personagem original desembarcam.
- [x] Moradores reagem e fotografam, roupa voxel original, pequena dança e trilha eletrônica independente pelo sintetizador já existente.
- [x] Balões coloridos, voo fantástico com câmera acompanhando a subida, desfecho de humor gravado em português e legenda sincronizada.
- [x] Voltar e rever sem alterar permanentemente horário, clima, conteúdo musical protegido ou geometria urbana.
- [ ] Conferência de V52 no celular de Paulo; revisão final da etapa 4.

### V53 — visitante expressivo e áudio sincronizado
- [x] Sprite ilustrado original, cabelo arredondado, óculos estreitos, jaqueta bicolor, jeans boca de sino, mãos e sapatos articulados.
- [x] Plano próximo durante a dança e retorno ao plano geral antes do voo.
- [x] Tentativa automática de áudio ao entrar; a cena aguarda quando a política de reprodução do navegador impede som. Primeira interação normal já libera quando suportada; opção explícita sem som.
- [x] Volume da trilha do espetáculo reforçado, fala e efeitos preservados.
- [ ] Validar áudio e legibilidade no dispositivo de Paulo antes de fechar a etapa 4.
### V54 — sincronização e continuidade
- [x] Visitante retorna à porta traseira, entra, pega os balões e reaparece segurando-os antes de caminhar até o ponto de decolagem.
- [x] Motorista chega à porta dianteira aberta, entra completamente, fecha a porta e somente então parte.
- [x] Cena dura 34 segundos; no final o carro é devolvido à simulação de tráfego na mesma posição e continua a rota, sem duplicatas e sem passageiro no teto solar.
- [x] Câmera acompanha a limusine depois da partida; retorno à cidade e replay preservados.
- [ ] Validar a sequência visual no celular.
### V55 — áudio uniforme dos easter eggs
- [x] Removida a escolha exclusiva de assistir à limusine com ou sem som.
- [x] A cena começa imediatamente, com tentativa automática de áudio e primeiro gesto normal da cidade liberando o mixer compartilhado.
- [x] Se o navegador bloquear autoplay em um link direto, a cena não congela nem exibe solicitação própria; o primeiro gesto normal libera a trilha e reinicia a apresentação uma única vez se ela ainda estiver em andamento.
