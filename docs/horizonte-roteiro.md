# Horizonte — roteiro de refinamento (5 etapas)
Uma etapa por vez. Não iniciar a próxima sem validação da anterior com Paulo.
| Etapa | Estado |
|---|---|
| 1. Iluminação atmosférica | V40 implementada; validação visual e de desempenho pendente |
| 2. Vida e comportamento dos moradores | Pendente |
| 3. Identidade arquitetônica | Pendente |
| 4. Segredos e easter eggs | Pendente |
| 5. Realismo operacional dos CDs | Pendente |
## Etapa 1 — iluminação
- [x] Perfis contínuos de amanhecer, dia, poente, hora azul e noite; nuvens influenciam a luz.
- [x] Sombras direcionais quantizadas; reflexos no rio e postes com orçamento gráfico.
- [x] Janelas originais dos sprites iluminadas de forma determinística conforme horário; máscaras derivadas dos atlas próprios.
- [x] Controle Ambiente: horários fixos e comparação V40 / V39.1 sem movimentar a câmera.
- [x] Iluminação atmosférica também no modo 3D experimental (sem máscaras de janelas em WebGL); interiores preservados.
- [ ] Validar comparação no jogo publicado, incluindo celular e tempo de quadro; obter aprovação.
Para A/B: abrir Ambiente, selecionar Céu aberto, Pôr do sol ou Noite e alternar a luz original/refinada sem mover a câmera. O relógio da operação continua independente da hora visual. O clima suaviza a transição; aguarde estabilizar. O diagnóstico `horizonteDiagnostics.lighting()` informa perfil, câmera, clima e tempos de renderização.
Limites: sombras são aproximações 2D e não sombras geométricas de cada telhado; máscaras de vidro não cobrem todos os estilos; o modo leve reduz pontos luminosos e janelas distantes.
