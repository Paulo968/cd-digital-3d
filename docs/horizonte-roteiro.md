# Horizonte — roteiro de refinamento (5 etapas)
Uma etapa por vez. Não iniciar a próxima sem validação da anterior com Paulo.
| Etapa | Estado |
|---|---|
| 1. Iluminação atmosférica | V40 publicada; verificada no navegador desktop; aprovação de Paulo e celular pendentes |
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
- [x] Build, lint e 146 testes automatizados aprovados; publicação concluída.
- [x] Comparação visual no jogo publicado: Ceres, céu aberto, 22:00, V39.1 vs V40 na mesma câmera; janelas e postes visivelmente mais luminosos. Poente às 18:09 também confirmado. Indicador do desenho do mapa: 5 ms em ambas as versões na amostra noturna em modo econômico automático (não é FPS total nem benchmark de celular).
- [ ] Validar no celular de Paulo e obter aprovação.
Para A/B: abrir Ambiente, selecionar Céu aberto, Pôr do sol ou Noite e alternar a luz original/refinada sem mover a câmera. O relógio da operação continua independente da hora visual. O clima suaviza a transição; aguarde estabilizar. O diagnóstico `horizonteDiagnostics.lighting()` informa perfil, câmera, clima e tempos de renderização.
Limites: sombras são aproximações 2D e não sombras geométricas de cada telhado; máscaras de vidro não cobrem todos os estilos; o modo leve reduz pontos luminosos e janelas distantes.
