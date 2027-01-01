# Horizonte — operação logística 3D
Uma única cena 3D, sem rotas de protótipo, seletor de mundos ou renderizador alternativo. O motor de operação é independente da apresentação.

## Executar
`npm ci` → `npm run lint` → `npm test` → `npm run build`. Servir `dist` por HTTP.

## Estrutura
- `src/engine.js`: regras e estado da operação, preservados.
- `src/warehouse.js`: novo galpão modular, piso de 32 × 19 unidades, três docas, 210, 211, separação, conferência e staging.
- `src/scene.js`: câmera, renderização e ligação da operação aos modelos.
- `src/actors.js` e `src/materials.js`: articulação e materiais procedurais; modelos individuais de máquinas e equipe em `public/assets/equipamentos.glb.gz`.

Os indicadores aparecem somente no painel Operação. O botão de alvo acompanha a atividade. Os dados são didáticos (2 DTs/12 volumes/3 SKUs); as posições de armazenamento adicionais e as docas 1 e 3 são cenário. Não representa uma operação industrial certificada. Movimentos cinemáticos com aceleração e desaceleração, transferência de caixas entre mãos e superfícies, palete único com encaixe e transporte pelos garfos. Colisões simplificadas por varredura de volumes do veículo, com parada diante de obstáculos; sem rigid bodies, gravidade geral ou rotas automáticas. Tempos de animação ampliados para permitir contato e movimento. Sombras dinâmicas no desktop; perfil móvel com mesma geometria/texturas, sem mapas de sombra dinâmicos.

### Contato manual e marcha
As orientações importadas são normalizadas para rotação pura de guinada; a marcha vira no lugar antes de seguir o vetor de deslocamento. O passo usa distância percorrida, e as solas medidas limitam a altura do corpo. A caixa em transporte acompanha a posição das luvas, com alcance dos braços para pegar e apoiar volumes e inclinação simplificada do tronco. A composição ainda é cinemática (não é IK anatômica completa nem simulação de massa); os braços ainda não têm colisores individuais.

### Física e segurança de movimento
O cenário possui volumes de colisão das estruturas, equipamentos, pessoas, caixas, estoque e paletes, com teste de orientação e altura e índice espacial. As rotas da paleteira foram revistas para evitar giros dentro do corredor estreito; há uma bancada de entrega para o 211. As cargas levantam antes de atravessar suportes e descem por gravidade controlada ao apoiar. A lógica avança em passos de até 25 ms; se houver interpenetração não autorizada, volta ao estado anterior e interrompe a operação. Encaixes de garfos, contatos das mãos e partes do mesmo conjunto são tratados como relações intencionais. Não é um solver universal de corpos rígidos, peso, deformação ou atrito; colisores são envelopes simplificados e não abrangem cada dedo, roda ou componente individual.

### Operação simultânea (V7)
O módulo `src/parallel.js` gerencia atividades independentes de reabastecimento, picking, alimentação da esteira, transporte, retirada da esteira, conferência e expedição. Cada posto tem capacidade explícita e as duas filas intermediárias aceitam um volume cada, propagando espera quando o próximo posto está ocupado. Uma divergência bloqueia a conferência daquele volume; a operação a montante continua até a fila atingir capacidade. A cena mantém caixas independentes com vínculo físico ao posto, mãos, esteira ou palete; a gestão de colisões da V6 continua ativa. O painel Operação informa atividades simultâneas, filas e volumes movimentados.

Referências conceituais de fulfillment: Mercado Livre (consolidação de pedidos), Amazon (picking, packing e classificação por destino) e DHL (processamento de pedidos). O fluxo é original e didático, não uma reprodução dos centros dessas empresas.

Cenário de teste: duas DTs, 12 volumes, até quatro atividades simultâneas, estoque reconciliado. Ainda há um único palete/caminhão de expedição ativo por vez; a roteirização dinâmica de vários equipamentos e docas fica para uma próxima etapa. A redução de tempo observada compara apenas os dois motores no mesmo cenário simulado, não representa ganho industrial medido.

### V8 — CD expandido
A planta 3D passou de 32 × 19 para 68 × 34 unidades (2.312 unidades quadradas de piso, 3,8 × a área anterior). O núcleo V7 permanece nas mesmas coordenadas. A expansão acrescenta três docas de recebimento e duas de expedição (oito no total, uma ativa para caminhão), conferência de entrada, reserva aérea, devoluções, embalagem, consolidação, insumos, manutenção e gestão do turno; a navegação por setor está no painel Operação. São nove personagens articulados, com mãos de dedos individuais agrupadas em uma malha por mão, preservando os pontos de contato, e prancheta do líder com papel voltado ao leitor.

`src/inbound.js` descreve três volumes do manifesto de recebimento separado do estoque de saída: inspeção, transporte manual até a bancada, validação e retorno. Os volumes são acompanhados por colisores na mesma física da V7. Trata-se de um fluxo de recebimento simplificado, não inclui descarregamento de caminhão, armazenagem aérea real nem lançamento de estoque no 210; os setores novos restantes têm mobiliário e personagens de ambientação, sem integração completa ao motor. A transferência de estoque recebido para reserva, as docas adicionais ativas e a frota concorrente ficam para uma etapa posterior. Não houve consumo de créditos Tripo ou novos arquivos de modelos externos; os materiais procedurais e o GLB existente são reutilizados. O desempenho em aparelhos físicos ainda precisa ser medido.

Para integrar ativos Tripo: exportar GLB texturizado, conservar uma versão fonte, normalizar escala em metros, orientação e pivôs; harmonizar cores, rugosidade e iluminação; reduzir polígonos e comprimir texturas para o perfil móvel; manter peças móveis separadas, rig e colisores independentes. Validar dentro da cena antes de substituir o ativo.

### V9 — Rede logística e primeira conexão viária
O módulo `network.js` orquestra o motor de operação V7/V8, a reserva de entrada e o transporte externo, sem duplicar o relógio. Os três lotes RE-101/102/103 (um F de cada SKU, total de 72 N) são conferidos e levados fisicamente para uma bancada de reserva recebida; o saldo é registrado apenas após a deposição, separado do saldo 210/211. Ainda falta o transporte da reserva recebida para o 210 e a armazenagem em altura.
 
O módulo `city.js` contém os primeiros nós de uma rede viária (saída, acesso, curva, dois destinos), posição e rumo do caminhão ao longo do caminho. Cada viagem nasce de uma DT realmente expedida, carrega uma cópia visual do palete e termina no destino simulado. A troca de caminhões na doca tem uma janela de segurança antes da próxima aproximação. O turno continua até os dois caminhões chegarem aos seus destinos (sem descarregamento no destino). A física continua usando o mesmo índice espacial e colisores; os caminhões de rota têm envelopes orientados. O painel informa reserva recebida, viagens e entregas. O terreno e os dois postos logísticos externos são geometria modular original, não uma cidade completa nem uma rota real até Goiânia/Anápolis.

Para evoluir a cidade: manter a mesma cena, materiais e unidades em metros; adicionar quadrantes carregáveis, grafo de ruas com faixas, cruzamentos e destinos, agentes com rotas/filas próprias, colisores simplificados e níveis de detalhe. A lógica logística, o relógio, a movimentação e os eventos podem ser compartilhados, enquanto as regras urbanas (semáforos, pedestres e tráfego) devem ser módulos independentes. Não há ainda navegação dinâmica, tráfego urbano ou integração de múltiplas docas. Os tempos são didáticos; o teste não mede performance de um celular físico.

### V10 — Primeiro bairro Horizonte
O distrito é um módulo 3D original (`district.js`), implantado em quatro quadras ao norte do CD e conectado à via da V9. Possui dez casas de três famílias de arquitetura, dois galpões industriais, três comércios, uma praça, um posto de apoio, estacionamentos, calçadas, vegetação, postes, telhas geradas proceduralmente e seis veículos estacionados. O botão Cidade/CD muda apenas a câmera da mesma cena; o painel permite acessar setores urbanos. A DT 071 agora segue do CD até o acesso do bairro pela via de ligação, enquanto a DT 072 mantém seu destino regional. Chegada não significa descarregamento.

O módulo `district-motion.js` utiliza o relógio em segundos do motor logístico, seis carros com espaçamento constante em circuito dirigido e quatro pedestres no circuito da praça. Os veículos e pedestres participam do mesmo sistema de colisões 3D; casas, árvores, postes, bancos e carros estacionados têm envelopes estáticos. Não há ainda cruzamento dinâmico, semáforos funcionais, escolha livre de rota ou rotina individual de moradores. Ao concluir o turno o relógio para, como na V9. A animação respeita o controle de pausa/velocidade do CD.

A arquitetura usa malhas instanciadas, paleta e materiais compartilhados, sem arquivos externos ou créditos do Tripo. O distrito é ocultado por distância quando o CD está em foco; isso é descarte de renderização, não streaming completo de quadrantes nem LOD adaptativo. Testado em viewport móvel em navegador automatizado; desempenho em hardware físico ainda não medido.

### V11 — Complexo logístico de 40.000 m²
Planta conceitual original de **250 × 160 m**, pé-direito de 10,5 m e cumeeira de 13,5 m. O núcleo operacional original de 68 × 34 m, oito docas e seus estados/coordenadas permanecem; a expansão acrescenta 34 docas cenográficas, pátio de manobras, alas de armazenagem, reserva de alta densidade, embalagem e consolidação. Os modos **Pátio / Dentro / Cidade** alternam a mesma cena, com cobertura e fachadas externas próprias; os setores podem ser selecionados no painel.

Os porta-paletes de cinco níveis, cargas, estrutura e marcações usam malhas instanciadas compartilhadas, com colisores por envelope de estante; os detalhes da expansão são ocultados no modo de cobertura. A planta não reproduz dimensões ou layout de nenhuma instalação real. Os milhares de posições de reserva e as 34 novas docas são ambientação, sem saldo SAP nem novas atividades de motor; apenas a operação didática original está ativa. Não foram gastos créditos do Tripo, pois a arquitetura repetitiva beneficia de geometria modular original. Performance em celular físico permanece pendente de medição.

### V12 — Operação viva de paletes (recebimento → rua → reserva aérea)
Na ala oeste há agora três paletes identificados (PA-101 a PA-103), um conferente, uma transpaleteira elétrica embarcada e uma retrátil, com três endereços reservados nos níveis 3, 4 e 5. A conferência antecede a liberação; a transpaleteira leva a unidade ao pulmão da rua O-01, e a retrátil recolhe, eleva, avança a carga e deposita no endereço. O próximo transporte começa antes de terminar a armazenagem anterior. O manifesto é demonstrativo e independente do estoque 210/211 e do manifesto de caixas original.

O botão **Paletes** segue a carga em movimento; o painel de operação mostra os endereços e estados individuais. As duas máquinas têm geometria original leve e grupos móveis para rodas, garfos e mastro telescópico, com operadores derivados dos modelos existentes, uniformes diferenciados e postura embarcada. Não foram importados os GLBs grandes de referência nem consumidos créditos Tripo. A operação é determinística (rotas pré-definidas), não uma IA de despacho, um WMS real ou um modelo de física industrial certificado. Os envelopes simplificados foram testados em todos os 11.041 instantes de 25 ms de seu ciclo; os contatos funcionais com garfos e a estante de destino são permitidos. A arquitetura preserva os 40.000 m² e troca doze módulos cenográficos por espaço de recebimento/manobra. 27 testes automatizados incluem os modelos reais dos operadores e as articulações dos novos equipamentos. Renderização WebGL no dispositivo do usuário e desempenho em hardware físico ainda precisam de validação.

### Horizonte Pixel — piloto 0.1 (nova camada visual)
A versão 3D V12 continua disponível na raiz. O piloto isométrico independente abre em [`/pixel/`](https://paulo968.github.io/cd-digital-3d/pixel/). Ele conserva o motor de estoque e tarefas de V12 (`network.js`, `parallel.js`, `putaway.js`), mas troca a visualização WebGL por Canvas 2D puro. Escolha deliberada para esta primeira validação: reutilizar o JavaScript e o esbuild existentes, sem dependência de novo framework; Phaser segue uma opção para a futura arquitetura, se a expansão justificar.

O recorte operacional representa cerca de 2.714 m² conceituais (46 × 59 m), não os 40.000 m² completos. Três paletes recebem conferência, transporte, entrega ao pulmão e armazenagem nos três endereços aéreos da V12. Cinco colaboradores fictícios são selecionáveis, com tarefas, destino da retrátil e contador de conclusões; as atividades de separação e conferência usam o manifesto de pedidos existente. Caminhões, esteira, água e cargas têm animações de apresentação. Arraste, use zoom ou setores; selecione um colaborador e acompanhe-o pela câmera. Controles de pausa, velocidade e reinício operam o relógio compartilhado. O motorista rodoviário e as posições cenográficas de estoque ainda não compõem uma simulação nova de WMS; as rotas do piloto são programadas e modelos de colisão visual próprios para a camada 2D ainda não foram implementados.

A estética é procedural original, rasterizada em Canvas: racks, paletes, veículos, edifícios e pessoas leves, sem consumo de créditos Tripo, sem arquivos de textura externos e sem dependência de WebGL. A arte ainda não possui o acabamento da imagem-conceito e precisa de um kit de sprites dedicado. O bundle adicional tem cerca de 41 KB antes de compressão. Testado em Chromium headless com desktop e celular e 29 testes automatizados; desempenho no aparelho do usuário continua a validar.

**Registro visual do piloto real (não é a imagem conceitual):**

![Visão geral do piloto Pixel](docs/pixel-piloto-overview.webp)

![Retrátil elevando um palete na rua O-01](docs/pixel-piloto-storage.webp)

[Registro em tela de celular](docs/pixel-piloto-mobile.webp).

### Horizonte Pixel — 0.2: operação física e Ceres–Rialma

O piloto passa a ter seu próprio motor de recebimento e armazenagem (`pixel-operations.js`): ordens dependem de conferência, disponibilidade da área de transferência e posição física da carga. A transpaleteira e a retrátil executam rotas A* com envelopes e checagem orientada de colisões, incluindo os garfos e a carga; movimentos são subdivididos em incrementos de no máximo 3,5 cm equivalentes. A coleta só acontece com garfos e palete alinhados; o palete acompanha a transformação da máquina e só é depositado quando o piso ou endereço designado está alinhado. São três paletes distintos e seis coletas/seis depósitos (transferência e armazenagem). Uma barreira interativa permite testar o desvio de rota. A separação e a conferência conservam o motor paralelo já validado, com caixas visualmente vinculadas às mãos, bancadas e esteira. Ainda não há corpo rígido universal, colisão anatômica de mãos ou física individual de todas as caixas.

A vista **Ceres–Rialma** é baseada em geografia aberta real, com ruas, Rio das Almas, travessias e BR-153. Casas, vegetação e o CD são arte original procedural, não um levantamento de todos os imóveis. Dez veículos circulam por uma rota geográfica com duas faixas e retornos contínuos. O acesso do CD é fictício, clicável para retornar à operação. A camada urbana possui cache de rasterização e movimento separado da geometria estática. A rota urbana é de ambientação; não está ainda vinculada à entrega real de cada DT. Consulte [fonte, limites e licença](docs/geo-source.md). O piloto continua na área operacional de 2.714 m²; a versão 3D de 40.000 m² permanece intacta.

**Registro da versão executada:**

![Ceres e Rialma com o Rio das Almas](docs/pixel-02-city.webp)

![Recebimento físico e armazenagem](docs/pixel-02-physics.webp)

### Horizonte Pixel — 0.3: distrito integrado

Uma única cena isométrica em metros reúne o piloto operacional, o bairro comercial inspirado em Rialma, o bairro ribeirinho inspirado em Ceres, o Rio das Almas estilizado e duas pontes. Os botões **Distrito**, **CD**, **Rialma**, **Ceres** e os setores são somente câmeras da mesma cena; arrastar e ampliar percorrem a mesma planta. O mapa regional de geografia OSM real da versão 0.2 segue disponível em **Mapa**, separado da maquete local intencionalmente compacta. A maquete local é ficcional, não uma reprodução cadastral de Ceres e Rialma.

A arte original é procedural em Canvas: 20 edificações com diferentes usos, fachadas com vitrines e letreiros, telhados inclinados e terraços, jardins, estacionamento, portaria, postes, bancos, passarelas, água, calçadas, faixas e pontes. O botão de cobertura alterna galpão fechado e corte aberto sem alterar o estado da operação. Há 14 veículos de ambientação (incluindo ônibus), 25 pedestres em circuitos de calçada e dois caminhões de expedição ligados às DTs do motor existente; os caminhões usam fase e progresso das viagens simuladas para percorrer trajetos locais partindo da doca. Não há ainda roteamento urbano dinâmico com semáforos nem descarga no destino. Testes amostrais verificam os volumes dos veículos em movimento contra as edificações, a separação dos carros e as duas viagens no turno padrão. Rotas de empilhadeiras, colisões, manifesto, encaixe e armazenagem da versão 0.2 permanecem ativos. O motor da operação continua limitado ao recorte de 2.714 m². A renderização usa cache por sprite e descarte do bairro fora da tela, sem dependências novas; teste em Chromium desktop/celular emulado, não em hardware físico.

![Distrito e CD em corte aberto](docs/pixel-03-district.webp)

![Cobertura fechada, mesmo CD e mesmo distrito](docs/pixel-03-roof.webp)

![Centro comercial de Rialma, maquete estilizada](docs/pixel-03-rialma.webp)

[Margem de Ceres](docs/pixel-03-ceres.webp) · [Detalhe do CD](docs/pixel-03-cd.webp).

### Horizonte Pixel — 0.4: mundo contínuo

O CD e os bairros iniciais são um recorte de um mundo navegável, não os limites de Ceres e Rialma. O botão **Entorno** afasta a câmera; arrastar e usar o zoom mantém a continuidade do cenário sem um tabuleiro retangular aparente. O piso é gerado deterministicamente em blocos de 64 × 64 metros, conforme a área visível; o cache LRU de até 128 blocos limita a retenção de terreno. A paisagem utiliza variações coerentes de vegetação e solo. O rio curvo e as vias de ligação continuam além do recorte inicial, com 91 moradias adicionais e 509 árvores detalhadas na faixa de expansão. À distância, a vegetação passa a uma representação mais leve no próprio terreno.

A expansão é cenográfica e ficcional: não representa o cadastro completo das duas cidades, nem todos os bairros novos têm tráfego ou lógica operacional. O mapa regional **Mapa** conserva sua fonte OSM e seus limites documentados. O CD piloto de 2.714 m², o motor de movimentação de paletes, as colisões, o despacho e as viagens locais continuam funcionando no mesmo distrito. Não houve remoção do projeto 3D de 40.000 m².

![Vista geral do entorno, rio e bairros](docs/pixel-04-entorno.webp)

![O CD integrado à paisagem](docs/pixel-04-distrito.webp)

[Terreno após deslocar a câmera](docs/pixel-04-pan.webp).

### Horizonte Pixel — 0.5: cidade logística integrada

A antiga vista regional independente foi substituída por uma única cena geográfica navegável. **Cidade**, **CD 40.000 m²**, **Ceres**, **Rialma**, **Recebimento**, **Armazenagem**, **Separação**, as etiquetas de comércio e **Seguir carga** são posições de câmera no mesmo mundo, com projeção isométrica única, coordenadas em metros e um relógio comum. O CD fictício de 250 × 160 m (40.000 m²) ocupa o terreno ilustrativo já identificado na camada OSM. O piloto físico de 2.714 m² permanece no interior. A cobertura pode ser fechada ou aberta; a expansão contém 661 módulos de racks cenográficos, 49 docas desenhadas, áreas de reserva, picking, transferência, expedição e corredores. A reserva regional usa posições de piso derivadas do seu estoque efetivo (convenção ilustrativa de 12 volumes/palete), e as cargas adicionais usam doca própria. A malha estrutural e as posições de rack não são um projeto de engenharia para construção.

A arte procedural original usa 10.060 edificações ilustrativas, 3.509 árvores, cobertura vegetal de ruído suave sem um retângulo de recorte visível, 52 circuitos de deslocamento viário local, 216 pedestres em caminhos demarcados (36 nos mercados e 180 nas calçadas); 1.130 trechos de via provêm da extração OSM e 3.642 nós são alcançáveis a partir do acesso fictício do CD. Os objetos são redesenhados em níveis de detalhe conforme a escala; o buffer de cenário tem margem para o deslocamento da câmera sem recriar a cena em todos os quadros. Não se trata da reprodução exata de cada imóvel, nome de comércio ou localização comercial real. O cenário continua além dos limites dos dados como paisagem, não como vias reais inventadas.

**Rede logística persistente:** seis mercados fictícios com saldos, venda simulada, demanda não atendida, pedidos de reposição e recebimento independente. As DTs 071 e 072 são originadas no motor de picking existente; novas DTs consomem reserva regional. A frota percorre rotas calculadas no grafo OSM (Dijkstra), com acesso/estacionamento fictícios, carregamento, chegada, descarga antes da entrada no estoque, espera e retorno. Fornecedores trazem volume de reposição à reserva. Viagens em ondas de até quatro cargas evitam conflito entre fluxos nos acessos e carros locais seguem corredores separados. A lógica conserva volumes: reserva + estoque em loja + vendas + carga em trânsito + manifestos em fila = estoque inicial + entradas de fornecedores + manifestos do piloto. Não há automação de SAP ou dados operacionais reais da Coty. O tempo é acelerado para demonstração.

O tráfego viário utiliza testes de envelopes orientados a cada incremento de até 1,1 m, com distância entre veículos e espera; não implementa sinalização real, restrições de vias, simulação completa de cruzamentos ou física rígida de veículos. A física original de encaixe de garfos, colisões e rotas A* continua validada no piloto, enquanto os operadores da expansão, carregamento adicional e descarga são animações representativas vinculadas às fases dos pedidos. A arquitetura de rotas, agentes e demanda foi pesquisada na documentação pública do [Eclipse SUMO](https://sumo.dlr.de/docs/SUMO_at_a_Glance.html), sem incorporar o simulador nem copiar jogos ou assets externos.

**Validação do cenário padrão:** 44 testes automatizados, incluindo uma hora simulada com 18 entregas concluídas, 540 volumes recebidos de fornecedores, 845 vendidos, os seis mercados abastecidos, balanço conciliado e amostragem de envelopes de veículos sem sobreposição. O fluxo foi exercitado em Chromium desktop e dispositivo móvel emulado, com cobertura, deslocamento, zoom, seleção do mercado, acompanhamento de cargas e detalhes de armazenagem. Os resultados não representam desempenho de hardware real ou capacidade de uma instalação.

![Cidade e rota logística na mesma cena](docs/pixel-05-cidade.webp)

![CD de 40.000 metros quadrados em corte aberto](docs/pixel-05-cd.webp)

![DT 071 chegando ao mercado e descarregando](docs/pixel-05-mercado.webp)

[CD com cobertura fechada](docs/pixel-05-telhado.webp) · [Piloto físico de armazenagem](docs/pixel-05-piloto.webp).

## Horizonte Pixel 0.6 — cidade viva

[Explorar o bairro e o CD](https://paulo968.github.io/cd-digital-3d/pixel/?v=6)

- Atlas original de oito sprites urbanos (WebP local, cerca de 150 KB), famílias de fachadas de inspiração brasileira, varandas, telhados, lojas e vegetação rasterizada; casas substituem os polígonos em zoom de bairro. O mapa distante ainda é sintetizado para preservar a fluidez.
- 60 personagens fictícios identificáveis: nove por mercado (54) e seis residentes que se deslocam à portaria do CD. Cada morador tem casa, destino, atividade, horário, ida/volta e histórico de viagens. Clientes incrementam o consumo real do mercado no instante da chegada, respeitando a conservação do estoque.
- Rotas caminham por ligações de calçada e acessos na geografia existente; trajetórias verificam edifícios, travessias, margens do rio e colisões com veículos. Pequenos desvios locais resolvem congestionamentos de pedestres. Pessoas em ambientes internos não são desenhadas no exterior.
- O seletor Moradores permite acompanhar uma pessoa, visitar sua residência e visitar seu trabalho; a câmera inicial abre o bairro vivo. CD e bairro mostra a unidade de 40.000 m² junto à vizinhança, sem separar a simulação.
- Mantém o piloto físico de 3 paletes, as tarefas de cinco operadores, a cadeia separação→conferência→expedição, a rede de seis mercados, frota e estoque conciliado. Os seis funcionários do entorno chegam à portaria; ainda não são operadores adicionais do piloto. A física detalhada não abrange todo o galpão e a arte de equipamentos continua em evolução.
- Testes: quatro casos adicionais cobrem identidade, destino e retorno; deslocamento fora de edifícios; espera diante de veículos; compras e conciliação de estoque. A simulação continua ilustrativa e não representa a operação interna oficial de nenhuma empresa.

Arte original gerada para este projeto (arquivo: `public/pixel/assets/urban-atlas.webp`), com recorte, ancoragem e rasterização em runtime. Geografia © OpenStreetMap contributors, ODbL; consulte `docs/geo-source.md`.

## Horizonte — reconstrução territorial (etapa 01)

[Novo mapa e terreno](https://paulo968.github.io/cd-digital-3d/horizonte/) · [Documentação e checklist](docs/horizonte-fundacao.md) · [Arquivo Horizonte Pixel 0.6](https://paulo968.github.io/cd-digital-3d/pixel/?v=6)

Motor visual novo e isolado mantendo apenas a referência geográfica OSM: mapa contínuo, terreno procedural, água, ruas, vegetação, câmera e reserva de 40.000 m². Nesta etapa ainda não há edificações nem operação. As versões anteriores permanecem intactas para comparação.

## Horizonte — etapa 02: arquitetura urbana

[Explorar a cidade](https://paulo968.github.io/cd-digital-3d/horizonte/?v=2) · [Documentação técnica e capturas](docs/horizonte-arquitetura.md)

7.152 lotes fictícios validados (25 mercados), 8 famílias de edificações originais assadas pelo Blender em 64 sprites fixos, quintais, ruas, travessias e paisagismo. Motor e projeção permanecem os da fundação. O CD e os moradores/veículos serão as próximas etapas.

## Horizonte — etapa 03: CD modular

[Visitar o CD](https://paulo968.github.io/cd-digital-3d/horizonte/?v=3) · [Documentação técnica e capturas](docs/horizonte-cd.md)

Galpão de 40.000 m² integrado à cidade: 24 docas, nove setores, 13.600 endereços de paletes teóricos, 1.344 canais Flow Rack teóricos, 20 bancadas, telhado alternável e câmera por setor. Rede de 243 corredores validada geometricamente. Arte modular original rasterizada no Blender. O galpão e inventário visual ainda são estáticos; a próxima fase implementará o ciclo físico de movimentação.

## Horizonte — etapa 04: primeiro ciclo logístico

[Operação ao vivo](https://paulo968.github.io/cd-digital-3d/horizonte/?v=4) · [Documentação e capturas](docs/horizonte-operacao.md)

Pedido piloto HZ-001: um palete com 12 caixas passa por recebimento, armazenagem aérea, reabastecimento, separação, conferência, expedição e entrega física a um mercado ilustrativo de Rialma. Suportes e estoque conservados, garfos e operador articulados, caminhos sobre corredores e vias mapeados, intertravamento geométrico a cada 50 ms de simulação e câmera de acompanhamento. Piloto serial; o restante da operação permanece ilustrativo. 69 testes aprovados.

## Horizonte — etapa 05: foco seletivo e cidade detalhada

[Explorar a nova versão](https://paulo968.github.io/cd-digital-3d/horizonte/?v=5) · [Documentação técnica](docs/horizonte-foco.md)

Efeito miniatura alternável com centro nítido e periferia suavizada, níveis de detalhe, 128 sprites originais de arquitetura em dois atlas compactos, quintais e mobiliário ancorados aos lotes, praças ilustrativas, vegetação mais variada e preservação integral do piloto HZ-001. 72 testes aprovados.

## Horizonte — etapa 06: turno vivo e clima dinâmico

[Explorar o turno](https://paulo968.github.io/cd-digital-3d/horizonte/?v=6) · [Documentação técnica](docs/horizonte-turno.md)

16 colaboradores adicionais em 14 células independentes, com movimentos físicos de paletes e caixas, separação/conferência, inspeção e limpeza. Chuva gradual, nuvens, vento, pássaros e raios procedurais, com controle de clima. O pedido HZ-001 continua separado do estoque de treinamento.

## Horizonte — etapa 07: operação inteligente

[Explorar cenário](https://paulo968.github.io/cd-digital-3d/horizonte/?v=7) · [WMS e validação](docs/horizonte-v7.md) · [Checklist V7–V10](docs/horizonte-roadmap.md)

Onda de 30 ordens simultâneas em seis células, 6 SKUs e 18 lotes (6 bloqueados), alocação FEFO/urgência, conferência independente, reabastecimento da reserva local e painel WMS. Resultado de teste: 90 caixas liberadas no buffer, 36 no picking e 18 em quarentena, total 144; 30 reposições; 81 testes aprovados. Entregas multiordem e integração com reserva aérea ainda pendentes.

## Horizonte — V8 a V10: supervisor, rede logística e cidade viva

[Explorar Horizonte V10](https://paulo968.github.io/cd-digital-3d/horizonte/?v=10) · [Documentação técnica](docs/horizonte-v8-v10.md) · [Checklist](docs/horizonte-roadmap.md)

Gestão da operação com prioridades, pausas por célula, divergência/recontagem e comparação teórica Flow Rack 2.0. Seis mercados recebem pedidos conferidos pela mesma rede viária, com vendas, retorno do caminhão e reposição por estoque baixo. 36 moradores com residência e rota comercial, ciclo de dia/noite, luzes e ambiente sonoro opcional. 86 testes automatizados.

## Horizonte — V11: primeira lapidação

[Explorar V11](https://paulo968.github.io/cd-digital-3d/horizonte/?v=11) · [Notas de engenharia](docs/horizonte-v11.md)

Curvas explícitas e marcha à ré com carga, paletes e caixas vinculados aos seus suportes, movimentação de mão a mão até o caminhão e a loja, agendas de pedestres com reservas temporais, cache da camada de terreno/ruas e modo leve opcional. Câmera que acompanha a entrega. Mapa, 40.000 m² e WMS preservados. 92 testes automatizados.

## Horizonte — V12: gerente de operações

[Explorar V12](https://paulo968.github.io/cd-digital-3d/horizonte/?v=12) · [Documentação](docs/horizonte-v12.md)

Paulo Zaqueu assume a gerência do CD, com central física, avatar em ronda, painel de exceções por célula, SLA simulado, histórico de decisões e um turno-desafio com divergência e célula suspensa. A gerência usa o WMS existente, sem criar estoque paralelo.

## Horizonte — V13: recebimento simultâneo

[Explorar V13](https://paulo968.github.io/cd-digital-3d/horizonte/?v=13) · [Documentação](docs/horizonte-v13.md)

Três docas de entrada independentes (R01, R03 e R11), seis manifestos de entrada, seis colaboradores dedicados, janelas de chegada, fila, transpaleteiras, conferência e inspeção simuladas. Os paletes saem dos veículos sobre garfos e permanecem nos endereços de entrada. Gerência controla novas admissões por doca. O estoque de treinamento de entrada ainda é segregado do WMS de saída.

## Horizonte — V14: ciclo integrado e fechamento

[Explorar V14](https://paulo968.github.io/cd-digital-3d/horizonte/?v=14) · [Documentação](docs/horizonte-v14.md)

Os quatro paletes aprovados do recebimento chegam aos endereços aéreos, passam por reabastecimento físico e entram no mesmo WMS das ondas de picking. Painel de OTs, lote rastreável, bloqueio de quarentena, novas ondas de reposição e fechamento com conciliação. O estudo Flow Rack 2.0 continua disponível como comparação teórica.

## Horizonte — V15: laboratório de melhoria contínua

[Explorar V15](https://paulo968.github.io/cd-digital-3d/horizonte/?v=15) · [Notas do modelo](docs/horizonte-v15.md)

Comparação AS-IS/TO-BE por eventos discretos, filas e recursos finitos. Equipe, frequência de chegada, quantidade e retorno de caixas intermediárias configuráveis; conferência independente em ambos. Indicadores do laboratório são separados do WMS principal. Gerência mostra gargalos observados e permite localizar células.

## Horizonte — V16: iluminação independente e Casa dos Ipês

[Explorar V16](https://paulo968.github.io/cd-digital-3d/horizonte/?v=16) · [Documentação](docs/horizonte-v16.md)

Correção de contraste do amanhecer, noite legível e galpão iluminado de forma independente, com luzes industriais no piso e postes externos. Casa dos Ipês: cenário original de vizinhança, com família, carro e cachorro, perto do CD.
