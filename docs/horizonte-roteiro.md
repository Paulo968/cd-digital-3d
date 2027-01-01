# Horizonte — roteiro de refinamento (5 etapas)
Uma etapa por vez. Não iniciar a próxima sem validação da anterior com Paulo.
| Etapa | Estado |
|---|---|
| 1. Iluminação atmosférica | Concluída · V40 publicada e aprovada por Paulo em 01/01/2027 |
| 2. Vida e comportamento dos moradores | V41 publicada; 149 testes aprovados, cenas verificadas em desktop; aprovação de Paulo pendente |
| 3. Identidade arquitetônica | Pendente |
| 4. Segredos e easter eggs | Pendente |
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
- [ ] Aprovação de Paulo e teste de desempenho no celular.
As cenas locais são uma simulação ilustrativa, não itinerários completos de casa a praça. O horário visual escolhido controla as cenas sociais; a economia usa seu relógio próprio. O cão e a bola são modelos procedurais no modo pixel e formas simplificadas no modo 3D experimental.
