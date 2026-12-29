# Distrito Horizonte · Nova Horizonte

**[Abrir a operação](https://paulo968.github.io/cd-digital-3d/)**

Simulação original e fictícia de um centro de distribuição em funcionamento, executada no navegador com HTML, CSS, JavaScript e Canvas 2D/2,5D. O projeto estuda os fluxos logísticos, a liderança de turno e a visualização operacional sem reproduzir a instalação, as marcas ou os dados de uma empresa existente.

## Escopo atual

- Galpão fictício de 32.000 m²: 18 ruas, 23.040 endereços, 12 docas e 42 equipamentos.
- Recebimento, staging, armazenagem elevada, reposição do nível 1, separação, conferência, consolidação e expedição.
- A experiência principal usa visão aérea da cidade e do CD; a antiga câmera dentro das ruas foi retirada da navegação. As ruas do depósito e máquinas podem ser selecionadas em visão elevada.
- Região urbana fictícia ampliada de 840 × 640 para 1.800 × 1.350 unidades de desenho (4,52 vezes a área); bairros, polo industrial, rio, duas travessias, parques e comércio.
- Rede rodoviária compartilhada entre o desenho e a simulação: 283 ligações, caminho mínimo no grafo, 32 automóveis e 2 ônibus simulados, semáforos e reservas de cruzamento. As cargas só circulam após a expedição real do motor.
- Atalhos para enquadramento regional, polo logístico, centro histórico, bairros e parque; nível de zoom e qualidade ajustáveis no celular.
- Nova Horizonte: cidade original inspirada na organização regional de Cravinhos (SP), com prefeitura, praça, capela, escola, hospital, posto, feira, comércio e 20 pedestres em caminhos próprios. Sem reprodução de Springfield nem uso de dados de uma cidade real.
- Cinco destinos locais integrados ao despacho, incluindo farmácia e supermercado com acessos próprios; os ônibus usam as mesmas reservas de cruzamento do trânsito e fazem paradas programadas fora dos cruzamentos. Entorno rural e arquitetura por bairro são ilustrativos.
- Controle de turno: manutenções, retenção e inspeção de qualidade, fila extraordinária de caminhões, urgências e equipe volante.
- Consulta didática por endereço ou ID de palete, histórico em memória, eventos e balanço de estoque.
- Iluminação e personagens originais estilizados; três perfis gráficos, sem HDRI nem física 3D certificada.
- Código estático sem React, Three.js, Vite ou outras dependências de execução ou compilação.

A [vila piloto](https://paulo968.github.io/cd-digital-3d/vila/) e [Goiânia Viva](https://paulo968.github.io/cd-digital-3d/goiania/) continuam acessíveis como experiências secundárias independentes. Goiânia Viva é uma experiência experimental com rotas aproximadas e geometria do OpenStreetMap quando disponível; não é uma ferramenta de navegação.

## Perfis gráficos

O seletor de qualidade no próprio mapa permite alternar entre **Leve**, **Equilibrado** (padrão) e **Cinemático**. Todos compartilham exatamente o mesmo motor e estoque; a escolha apenas limita a distância e o detalhe do desenho, a resolução da superfície e a cadência de renderização. Não reinicia o turno.

- Leve: horizonte reduzido, sombras simples, menor resolução e sem gradientes de materiais ou partículas.
- Equilibrado: oclusão aproximada, sombras suaves, textura procedural discreta do piso, relevos estilizados, fitas das caixas, rodas e detalhes de máquinas.
- Cinemático: maior distância, gradientes adicionais de metal/papelão, feixes ilustrados, partículas discretas e reflexos difusos de luz no concreto.

Os efeitos são aproximações em Canvas (não mapas de normais/rugosidade PBR, iluminação volumétrica física ou reflexo planar real). O teste automatizado verifica troca de perfis, vista aérea e renderizadores legados, dia/noite, resoluções pequena/grande e ausência de alterações operacionais. Desempenho real depende do dispositivo; o modo leve é recomendado se houver engasgos.

## Turno e expedição por carga

O modo **Observador** inicia automaticamente e permite explorar, consultar WMS e acompanhar as cargas, sem acesso aos comandos de alteração do turno. **Supervisor** acrescenta criação e priorização de cargas, ondas de demanda, retirada/manutenção de equipamentos, qualidade e alocação de reforços. A troca de modo não reinicia o turno. São modos locais de interação, não autenticação/autorização de um serviço.

Cada carga tem destino fictício, 6 a 30 volumes, chegada agendada, meta de saída, prioridade, preferência de doca e identificação por volume. A portaria atribui uma doca **de expedição** livre; prioriza cargas urgentes e prazo, respeita a preferência quando indicada e, no automático, pontua a disponibilidade de volumes, equipe e máquinas do setor. Não reserva duas cargas na mesma doca e não simula transferências entre setores. O relógio é acelerado e a meta é um prazo, não horário obrigatório de partida.

A separação atribui cada volume à carga ativa; a conferência simulada ocorre após o tempo definido; a consolidação só reúne seis volumes conferidos da mesma carga. A saída ocorre após a conferência e o carregamento total. Cada volume contém quatro unidades sintéticas, cada palete seis volumes. A carga e a localização podem ser consultadas pelo palete no WMS. A fila visual externa é simbólica; a aproximação e a saída da doca são animadas, sem simular as manobras completas do pátio.

São cargas mistas de caixas, sem prescrições por SKU, nota fiscal, transportador real, integração com o mapa urbano ou controle certificado de tráfego. Todos os dados permanecem em memória e reiniciam com o turno.

## Máquinas e rastreabilidade — evolução 6

A geometria original em desenho low-poly é compartilhada pelas duas câmeras. A frontal laranja tem contrapeso, cabine e rodas maiores; a retrátil azul tem chassi elétrico estreito, braços de apoio, mastro telescópico e carro porta-garfos de avanço horizontal independente; a transpaleteira amarela tem garfos baixos, rodas pequenas, timão e operador em pé. O movimento da retrátil estende o carro somente depois de parar e elevar; retrai e baixa antes de deslocar. As rodas acompanham a distância percorrida e há atalhos de câmera de cada equipamento. Não se trata de engenharia dimensional ou reprodução de máquina comercial.

O WMS consulta SKU, endereço, lote, data sintética de recebimento e vencimento; a política FIFO/FEFO seleciona paletes livres e não vencidos na **reserva da mesma rua** quando o nível 1 precisa de reposição (não reordena paletes já posicionados no picking). O supervisor pode mudar a política sem interromper o turno. Cada volume separado carrega SKU, lote e palete de origem, preservados na consolidação e expedição. O coletor RF é uma interface de eventos automáticos do motor, não um leitor físico/manual; o painel de produtividade conta tarefas concluídas, volumes e leituras, com reforço agregado à estação. Datas e lotes são inventados, com calendário-base de 01/01/2027. Cargas ainda são mistas, sem ordem específica por SKU.

Validação automatizada adicional cobre FIFO/FEFO com casos de retenção e vencimento, expansão e deslocamento da retrátil, limites de elevação, conservação do estoque, rastreabilidade por volume, produtividade e câmeras de perto nos três perfis gráficos.

## Vila Horizonte — evolução 7

A nova maquete isométrica é original, inspirada na técnica de separar cenário estático de elementos animados. Não usa imagens, arquivos, código nem dados de mapas terceiros. O cenário sintético inclui residências, parque, lago, comércio, vias, carros decorativos, pedestres e pássaros. No modo cidade, o fundo é armazenado em um canvas auxiliar quando a câmera está parada; apenas a animação é redesenhada. As três opções de arte (maquete ilustrada, pixel retrô e clássico) não alteram o motor. O preset retrô usa resolução reduzida e escalonamento pixelizado, não sprites de terceiros. A maquete ilustrada acrescenta detalhes de pintura, marcações, embalagem, iluminação e cabines ao galpão.

Cada caminhão **de carga** na cidade surge ao concluir uma expedição real do simulador, com o mesmo ID e quantidade de volumes. Três novos destinos são locais e terminam em comércio/terminal fictício; os destinos regionais atravessam a vila e são marcados como saída regional, não entrega final. O painel acompanha trânsito, entregas locais e saídas, e permite seguir a última carga em trânsito. Percursos são esquemáticos e carros/pedestres/pássaros são ambientação sem física de colisão ou semáforo operacional. O estoque não é duplicado no trânsito: o registro da viagem é uma representação dos volumes expedidos. A cidade não é uma reprodução de Goiânia nem um sistema real de roteirização.

## Evolução 8 — cidade viva, luz e navegação

A Vila Horizonte agora tem uma identidade de maquete ilustrada mais variada: telhados e fachadas coloridos, varandas, flores, residências, comércio, praça, lago, quadra, arborização, painéis solares e detalhes do galpão. Os desenhos são procedurais e originais, sem imagens de terceiros. A iluminação pode ser escolhida no botão **Luz** (automático / manhã / fim de tarde / noite). O ciclo automático dura 360 segundos do relógio simulado e não muda estoque, prazos ou tarefas. O modo Leve usa a mesma operação, sem depender dos efeitos mais caros.

- **Trânsito:** 12 carros de ambientação e os caminhões de carga compartilham percursos por faixas. Semáforos alternam prioridades nos cruzamentos e acessos, com intervalo de limpeza. Cada cruzamento possui reserva exclusiva durante a passagem; a aproximação ajusta a velocidade e a fila, e a saída do CD aguarda espaço. A rota de carga conserva ID e volumes; a entrega local ou saída regional só ocorre **depois de percorrer a rota**, não por um temporizador independente. A interface exibe espera, veículos nas vias e permite seguir a última carga ou uma carga ativa da lista.
- **Pedestres:** grafo de caminhos dedicados no parque e Dijkstra para os trajetos, sem atravessar o lago; caminhada articulada, pausas nos destinos e pássaros em movimento. O modelo é intencionalmente simplificado, não um sistema geral de pedestres com travessia de rua.
- **Iluminação e máquinas:** sombras projetadas/de contato, realces e superfícies ilustradas, correção de cor, variação da luz ao longo do dia, brilho da água e reflexos estilizados recortados no plano do lago, iluminação de postes/janelas, partículas discretas e pequenas trilhas de movimento no modo Cinemático. No CD, piso com brilho de luminária, reforço de detalhe visual das empilhadeiras, operadores com postura e braços associados ao movimento e às curvas. Os garfos, mastro, avanço da retrátil e carga permanecem vinculados ao estado real do motor.
- **Desempenho:** cache do cenário fixo e máscaras de profundidade das construções (veículos e postes não aparecem sobre telhados) por enquadramento e perfil, passo do trânsito de aproximadamente 0,10 segundo simulado, posições interpoladas na renderização, cálculo de poses reaproveitado e efeitos limitados por perfil. No celular a abertura da vila prioriza a vizinhança do CD; os botões **Enquadrar vila** e **Ver praça de perto** ajustam a câmera. A lista de cargas é real, não uma animação de amostra.
- **Tecnologia:** permanecem HTML, CSS, JS e Canvas 2D/2,5D, sem dependências novas. A ideia de um grafo navegável e de personagens articulados foi aproveitada sem importar Recast, ozz-animation, Jolt, Effekseer, Terrain3D, Voxel Tools ou Wicked Engine. Recast/ozz/Jolt podem ser avaliados se houver migração justificada a 3D; Terrain3D e Voxel Tools dependem de uma mudança de arquitetura que não foi necessária. O código atual não utiliza essas bibliotecas.

**Limites:** sem PBR ou iluminação HDRI verdadeira, simulação física de dispersão de luz/volume, reflexo planar de câmera espelhada ou motion blur por amostras; os efeitos são aproximações econômicas em 2,5D. As faixas, sinais e reservas são um modelo didático de trânsito, não física de colisão, roteirização real ou certificação de segurança. O desempenho em celulares físicos ainda precisa ser medido.

O teste `verify-traffic.mjs` valida fases dos semáforos, detecção de cruzamentos intermediários, reserva e passagem, espera efetiva, limites de posição, caminhada sem entrar na lagoa, seis cargas/36 volumes com conservação (três entregas locais e três saídas regionais) e que a seleção de iluminação não altera a operação. A etapa anterior, incluindo FIFO/FEFO e a consulta WMS, continua coberta pelos testes existentes.

## Evolução 11 — Nova Horizonte regional

Nova malha fictícia de 4.050 × 3.250 unidades de simulação (5,42 vezes a área anterior), com 456 residências, 15 galpões de terceiros além do CD principal, 925 árvores modeladas, 62 novas quadras e 283 segmentos navegáveis. Quatro novos bairros, um parque empresarial ao norte, comércio e serviços já existentes, áreas rurais, vegetação ciliar, rio sinuoso e a Rodovia do Cerrado estruturam os deslocamentos. As saídas regionais usam os acessos rodoviários e o fluxo logístico anterior permanece integrado. As ruas, lotes e prédios são desenhados proceduralmente; não houve importação de dados vetoriais ou imagens do Google Earth/Maps. A referência de organização urbana foi o [mapa municipal de Cravinhos do IBGE](https://www.ibge.gov.br/biblioteca/visualizacao/periodicos/2971/momun_se_sp_cravinhos.pdf#page=17), não uma reprodução cartográfica real.

No celular a vista da cidade agora ocupa a maior parte da tela, com controles de turno recolhíveis, atalhos horizontais para bairros, centro, rodovia, parque e polo logístico, além de alternância de luz. A renderização mantém o cache estático e os perfis gráficos existentes. Não há nova dependência nem captura de imagem externa. Os testes validam conectividade, ausência de cruzamentos geométricos sem nó de tráfego, conservação de estoque e expedição, e a região expandida. O desempenho em aparelho físico ainda não foi medido.

## Evolução 13 — Uma região, duas vistas

O acesso principal mostra **Cidade** e **Centro de distribuição** diretamente, com controles do turno recolhidos. Dentro da cidade, Região / Nova Horizonte / Goiânia são enquadramentos do mesmo mapa; dentro do CD, Geral / Recebimento / Estoque / Expedição são enquadramentos aéreos da mesma operação. A câmera de rua não faz parte da navegação principal.

A região ilustrada tem oito distritos e 6.500 × 3.250 unidades de simulação. A Goiânia fictícia tem três bairros originais, torres, praças, arborização e terminal ligado por rodovia ao CD de Nova Horizonte. A carga com destino Goiânia percorre esse trecho no mesmo grafo viário; não é uma reprodução cartográfica de Goiânia. As experiências piloto antigas permanecem arquivadas nos endereços diretos, fora da navegação principal.

Acabamento de maquete: fachadas contínuas com vãos de docas, marquises metálicas, pilares, iluminação, base em relevo, redução dos rótulos em visão geral e melhorias nos equipamentos. Continua sendo Canvas 2.5D com geometria procedural e perfis gráficos; o visual não equivale a uma renderização física 3D. Os dados operacionais e os modos supervisor e observador foram preservados.

## Evolução 12 — Distrito Horizonte Ultra (acabamento e fotografia)

O renderizador Canvas 2,5D continua independente da lógica de estoque e expedição. A vista aérea passa a ter concreto com variações procedurais, marcas de superfície, iluminação elíptica e sombra de contato, estrutura da parede posterior, docas com moldura, proteção e portas ilustradas, estantes com detalhes de perfuração e viga, caixas com costuras, etiquetas e brilho do filme, operadores com detalhes de vestuário, e as três máquinas com painéis distintos, rodagem, mastros, mecanismos e acabamento. Os efeitos são aproximações gráficas autorais, não HDRI físico, mapas PBR, ray tracing ou um solver de colisões.

Os perfis **Leve**, **Equilibrado** e **Cinemático** permanecem disponíveis. **Ultra** amplia o orçamento de detalhes e sombreamento em dispositivos capazes. **Adaptativo** monitora o custo do desenho e reduz/recupera a resolução do canvas com limites e histerese; não altera velocidade, tarefas, inventário ou posição de veículos. Os efeitos de alto custo permanecem limitados por visibilidade, zoom e orçamento.

O botão **4K** exporta a vista atual em PNG nativo 3840 × 2160, desenhada em canvas separado, com enquadramento horizontal e perfil Ultra. Não é um upscale de captura do celular e não exige executar toda a operação nessa resolução. A memória temporária e a geração do PNG podem ser pesadas em aparelhos limitados. O estado da operação, a câmera e o perfil escolhido são preservados. O teste de gráficos cobre os cinco perfis, resolução adaptativa e dimensões/restauração da captura 4K em três vistas.

## Evolução 14 — cidade ampliada e laboratório visual

A região fictícia continua com 6.500 × 3.250 unidades de desenho, mas agora tem **10 distritos, 688 residências, 38 torres, 16 galpões (incluindo o terminal metropolitano e excluindo o CD principal), 1.055 árvores no acervo de vegetação e 479 segmentos viários**. Dois novos bairros com acesso conectado à malha principal ampliam Goiânia ilustrada: Jardim do Lago e Vila das Orquídeas. Quatro novos carros circulam em vias dos novos distritos; todas as 42 unidades urbanas compartilham as regras de trânsito. As cidades são ficcionais, sem copiar a geometria de Cravinhos ou Goiânia. As cargas continuam saindo do mesmo CD e trafegando no grafo.

O modo cidade abre próximo à zona central de Nova Horizonte, com maior preenchimento do visor; Região enquadra as duas cidades e Goiânia aproxima seu centro, sem abrir outro aplicativo. Os controles do CD continuam Geral / Recebimento / Estoque / Expedição. Pinça de dois dedos, arraste e botões de zoom funcionam na mesma câmera; a câmera de rua legada permanece isolada e indisponível na navegação pública. Iluminação, clima, cor e perfis gráficos ficam no mesmo grupo de opções.

### Acabamento visual

- Materiais ilustrados: superfícies com gradientes orientados à geometria, fachadas e telhados de cores variadas, detalhes de cobertura e estrutura, juntas de asfalto e concreto.
- Clima seco ou chuva: asfalto e pátio escurecidos com brilhos estilizados no plano da via; reflexo artístico de faróis, brilho emissivo de postes, camada de névoa, gotas em movimento e gradação azulada. O interior do CD não recebe chuva.
- Luz de manhã, fim de tarde e noite, texturas procedurais leves, sombras e realces do galpão. Os efeitos são aproximações em Canvas 2,5D, não materiais PBR físicos, bloom por buffer HDR, reflexos planares de câmera, luz volumétrica física ou GPU instancing.
- A vegetação de entorno e os raios das junções são calculados uma vez; geometrias fora do enquadramento e efeitos caros são limitados. A opção Adaptativo e o exportador de foto 4K permanecem.

### Organização do projeto

O HTML principal agora é um template. CSS e JavaScript autorais ficam em `src/distrito/`, divididos por responsabilidades (motor de estoque/cargas, renderização do CD, efeitos, câmera legada, malha e tráfego, desenho urbano, cenário e interface). O build Node sem dependências concatena as partes em uma única página estática, preservando a ordem e a execução compartilhada do motor. O código da vila piloto e da antiga Goiânia fica preservado somente por compatibilidade histórica, fora da navegação principal. Esta é uma modularização do source/build, não uma reescrita de todas as dependências em módulos ES independentes.

### Checklist de teste no aparelho

1. Abra a cidade; teste Nova Horizonte, Região e Goiânia. Arraste com um dedo, aproxime com dois e volte ao enquadramento.
2. Abra Centro de distribuição e os quatro atalhos aéreos; acompanhe uma máquina.
3. Em Iluminação, clima e qualidade, alterne Noite + Chuva + Cinemático. Se engasgar, tente Adaptativo ou Leve. Verifique a fluidez e a legibilidade.
4. Alterne Observador/Supervisor em Controles do turno; crie uma carga e acompanhe a expedição e o trânsito.
5. Experimente o PNG 4K (pode consumir memória temporária) e confira se o turno continua.

O teste automatizado de interface verifica pinça simulada, foco, clima, desenho de cidade/CD e invariantes operacionais. Os testes de carga, estoque, tráfego e iluminação permanecem. A qualidade visual e a taxa de quadros em aparelho físico precisam de validação do autor.

## Próximas etapas

- Detalhar pedidos por SKU e unidade, composição de cargas e planejamento de capacidade.
- Evolução do picking, produtividade, alocação de equipe e eventos de turno.
- Identidade visual e desempenho em dispositivos móveis.

Esses itens são propostas futuras, não funcionalidades já concluídas.

## Histórico — 27/12/2026

O CD Digital 3D original (React, TypeScript, Three.js e Vite) foi o primeiro protótipo do projeto. Ele explorava a visualização 3D, layout, estoque, movimentação e simulações operacionais. A fase atual prioriza o novo motor e a experiência visual estilizada, com fluxos autônomos e uma implementação mais leve.

A versão original e a documentação técnica histórica estão preservadas na branch [archive/cd-digital-3d-react-2026-12-27](https://github.com/Paulo968/cd-digital-3d/tree/archive/cd-digital-3d-react-2026-12-27), no [commit anterior à migração](https://github.com/Paulo968/cd-digital-3d/commit/3e6f001444b8988e82c5133691d89cd646a1538c). O registro de imagens anterior/posterior à mudança fica no acervo privado do autor; não foi republicado no repositório.

Os endereços das experiências novas foram preservados. A página inicial agora leva diretamente ao Distrito Horizonte. O repositório continua sob o nome histórico para evitar quebrar links.

## Desenvolvimento e validação

Requisitos: Node.js 22 ou superior. Não há pacotes externos.

```sh
npm ci --no-audit --no-fund
npm run lint
npm test
npm run build
```

O build copia o conteúdo estático de `public/` para `dist/` e gera a página principal com os arquivos de `src/distrito/`. Para servir localmente via HTTP, se tiver Python instalado:

```sh
npm run build
python3 -m http.server 8000 --directory dist
```

Abra http://localhost:8000/. A publicação na branch `main` continua automatizada com GitHub Pages.

Os testes isolados simulam 20 minutos de operação da vila piloto e do distrito, verificam identidade e conservação do estoque, transformações finitas, distância entre centros de máquinas e cenários de liderança. O teste de cargas valida prioridade, janela de chegada, reserva exclusiva de doca, conferência, quantidade expedida e vínculo palete/volume. Os links locais e a sintaxe dos scripts também são verificados. A distância entre centros é um controle regressivo do cenário, não certificação de segurança.

## Limites

Todos os dados, dimensões, tempos, famílias de produto e processos são sintéticos. Este é um projeto de estudo, não um WMS de produção, treinamento certificado, simulador físico de segurança ou controlador de equipamentos. O turno fica em memória e reinicia ao recarregar.

O código não possui licença de código aberto. Sua publicação não concede automaticamente permissão para redistribuição ou trabalhos derivados.


### Evolução 15 — acabamento de maquete e iluminação

- 707 casas (19 novos lotes pequenos no tecido existente), com telhas, soleiras, jardins, cores de fachadas e placas solares decorativas; ruas e rotas de veículos permanecem as mesmas.
- 982 luminárias procedurais e 424 árvores de calçada, distribuídas conforme as vias; postes e vegetação são componentes ilustrativos, não agentes físicos.
- Folhagem graduada, contraste de materiais, janelas acesas no plano real de cada fachada e camada de emissão com máscaras de profundidade. A iluminação estática reaproveita o cache até a câmera, qualidade ou faixa de iluminação mudar; sem filtro por pixel a cada quadro.
- Galpão: barreiras com aberturas, juntas de piso, marcas discretas de pneus, faróis projetados no chão, pés dos paletes, contraventamentos nas estantes e acabamento adicional nas três famílias de máquinas. Menos placas repetitivas em zoom intermediário.
- Exportação 4K preservada. Tudo em Canvas 2.5D; não é um renderizador PBR, iluminação volumétrica física ou reflexos por ray tracing.
- Renderizações PNG reais do Canvas (motor nativo auxiliar, 640×720) para revisão visual; validação de FPS em um telefone físico ainda pendente.

## Evolução 16 — maquete operacional didática (prévia)

A abertura passa a mostrar uma maquete isométrica de um setor com recebimento, três ruas de estoque, separação/conferência, duas docas e expedição. Os seis setores compartilham o mesmo modelo operacional: 32.000 m², 18 ruas, 23.040 endereços e 42 equipamentos; não foi criado um segundo estoque. Em cada setor, oito módulos por face representam os 80 vãos reais agrupados por dez. As quatro prateleiras ilustradas resumem a ocupação real de oito níveis; não são endereços individuais nem uma planta em escala. O desenho comprime as distâncias e as elevações para leitura no celular. Use **CD inteiro** e os botões das quatro etapas para abrir a visão aérea detalhada. Os contadores são os reais da simulação local, não dados empresariais.

Cidade permanece opcional; o enquadramento abre mais próximo da área urbana, e a navegação Região / Nova Horizonte / Goiânia continua disponível. Os renderizadores gráficos são independentes da simulação. A maquete aproveita modelos de máquinas orientados, paletes transportados, carga visível na carroceria, trilhos, prateleiras coloridas, concreto procedural, sombreamento de contato, luz e gradação de cor existentes. O renderizador da maquete fica em módulo separado; não requer migração de tecnologia. Os efeitos são ilustrativos, não PBR, HDRI físico ou iluminação volumétrica 3D. O desempenho precisa ser medido em aparelhos reais; exportação 4K não significa renderização contínua em 4K.

## Evolução 17 — galpão aberto contínuo (prévia)

A maquete começa perto do setor Aurora e se prolonga ao fundo pelos seis setores do CD, com um único piso, uma fachada traseira e corredores contínuos. O seletor leva a cada setor; **Ver todos** enquadra os seis setores e seus 42 equipamentos; **Mapa técnico** preserva a visão aérea anterior, inclusive consulta às ruas e endereços. As dimensões operacionais não foram ampliadas: a projeção esquemática reorganiza/comprime a geometria para dar legibilidade ao fluxo. O mapa representa três ruas por setor, quatro níveis ilustrativos e 2 docas por setor, com blocos agrupando os oito níveis e os 80 vãos reais do motor.

Caminhões com cabine, grade, espelhos, para-choques, rodas e carroceria aberta representam cargas reais; automóveis estacionados de serviço são apenas decoração. As máquinas próximas mostram os mecanismos articulados do motor; as distantes usam formas reduzidas, preservando tipos, movimento, altura ilustrativa e carga. **Acompanhar seleção** aproxima e segue a máquina dentro da própria maquete, e arrastar ou parar acompanhamento devolve o controle manual. Os desenhos das estantes em sprites transparentes são reutilizados por chave de ocupação e qualidade, com limite de 500 entradas e 3,5 milhões de pixels; culling e nível de detalhe reduzem a geometria recalculada. A exportação 4K desenha separadamente sem alterar o cache nem o simulador. Efeitos, dimensões e veículos são ilustrativos, não um modelo digital gêmeo validado. Desempenho foi comparado em Canvas nativo auxiliar; ainda deve ser medido em aparelhos reais.


## Evolução 18 — maquete viva e navegação direta (prévia)

Removido o botão de exportação de foto 4K e seu código; os perfis Leve, Adaptativo, Equilibrado, Cinemático e Ultra continuam sendo qualidade da visualização ao vivo, não uma promessa de 4K. As etapas e a lista de equipamentos agora aproximam dentro da maquete; estantes que ocultam a máquina acompanhada ficam translúcidas, e a etiqueta permanece legível. A vista Ver todos agrega os indicadores dos seis setores. Docas identificadas, sinalização visual dos estados de caminhões, proteções, esteiras/estações mais detalhadas, acabamentos nos paletes e máquinas, luz de piso ilustrativa nos perfis altos. Na cidade, portas, vasos e acabamento nas calçadas do comércio aparecem de perto sem alterar o traçado ou o trânsito. Nenhuma mudança na lógica logística. A versão é 2.5D, sem PBR físico.

## Evolução 19 — biblioteca visual híbrida (prévia)

Primeira etapa gráfica híbrida: 29 sprites originais em um atlas WebP incorporado ao HTML, gerados por modelos 3D procedurais no Blender (Workbench, câmera ortográfica, bevels, sombras e cavidade). Inclui três chassis de máquinas em quatro direções, seis paletes, seis conjuntos de caixas de estantes, três árvores e duas cabines de caminhão. O atlas é carregado uma vez; funciona sem CDN, servidor de modelos ou WebGL no dispositivo. A projeção da maquete usa eixos ortográficos coerentes com a câmera offline. O renderizador vetorial permanece como fallback completo, incluindo curvas, estados de manutenção, outros estilos e perfil Leve; equipamentos continuam seguindo posição, direção, tarefas, elevação e extensão do motor. Nos chassis pré-renderizados os operadores e rodas têm pose fixa, não animação esquelética; curvas e vistas muito próximas usam a geometria viva. As cargas mistas/parciais e posições agregadas continuam vinculadas ao estado real; sprites de caixas são usados apenas em prateleiras praticamente cheias. Árvores usam os lotes e pontos já existentes da cidade. Docas ganham cobertura nervurada e luzes; acompanhamento aproxima mais. Não é um renderizador PBR em tempo real; é uma composição 2.5D com geometria viva e ativos pré-renderizados.

Reprodução (offline, Node + Blender + Python/Pillow):

```sh
node scripts/export-machine-geometry.mjs /tmp/horizonte-machine-geometry.json
blender -b -t 4 --python scripts/render-visual-atlas.py -- /tmp/horizonte-machine-geometry.json /tmp/horizonte-atlas19
python scripts/pack-visual-atlas.py /tmp/horizonte-atlas19 src/distrito/visual-atlas-data.js
npm run build
```

## Evolução 20 — entorno vivo (prévia)

O CD deixa de ser uma ilha sobre um fundo vazio. A vista da maquete passa a compartilhar um terreno contínuo em coordenadas de mundo: vias perimetrais e arteriais se prolongam além do enquadramento, acessos às docas, calçadas, estacionamento, portaria, abrigo de ônibus, habitações, oficinas, comércio, praça arborizada e campos no entorno. O corte do galpão e os seis setores continuam operacionais. A vegetação reutiliza os ativos 3D existentes quando apropriado; o fundo e as formas respeitam distância, enquadramento e perfil gráfico.

As dez viaturas ambientais (incluindo ônibus), pedestres e aves são cenografia animada e determinística, avançam com o relógio da simulação (pausam junto), não representam novos pedidos nem funcionários ou veículos operacionais. O início de trajetos de cargas efetivamente expedidas é projetado na via arterial a partir do ledger da cidade; essa projeção é ilustrativa e não é um modelo físico de manobras ou circulação rodoviária no pátio. Não altera cargas, endereços, estoques, 42 equipamentos, equipe simulada, regras de tráfego urbano ou indicadores. As ruas do entorno são uma representação local fictícia, não um levantamento geográfico de Goiânia.
