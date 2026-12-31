# Horizonte — reconstrução, etapa 01 (31/12/2026)

A versão nova é independente: `public/horizonte/` e `src/horizonte/`. O piloto 0.6 continua em `/pixel/` e todo o histórico e documentação ficam preservados. Nenhum renderizador, objeto, NPC ou simulação legado entra na fundação; só os dados geográficos ODbL em `src/city-geo.js`. O planejamento estrutural reaproveita as lições anteriores.

## Entrega e limites

- 1.130 trechos de ruas, dez trechos de pontes, o Rio das Almas, duas cidades, parques na extração existente. Fonte: OpenStreetMap, ODbL 1.0; veja [geo-source.md](geo-source.md). Não é Google Earth nem mapa de trânsito. Área da extração permanece finita; o terreno continua proceduralmente sem ilha quadrada. As pontas do rio fora da extração são ilustrativas.
- Projeção dimétrica 2:1, coordenadas locais em metros, zoom contínuo, câmera arrastável e atalhos para os locais. Uma geometria única. O nível de amostragem da textura muda para evitar trabalho desperdiçado, não o tipo de casa ou mapa.
- Terreno procedural determinístico por setor de 512 m, até 768 texturas e 768 listas de vegetação em cache, descarte LRU. Sprite de árvore de seis variações, pivô no chão, ordem de profundidade. Render estático redesenhado apenas em mudança de câmera/viewport; glints da água têm camada independente de 8 Hz, pausável. A resolução interna é 1,4 vezes menor que a resolução CSS.
- Terreno, campos, vegetação e dimensões de ruas são interpretações artísticas, não dados altimétricos nem cadastrais.
- O lote fictício do CD mudou cerca de 412 m em relação ao cenário anterior para não interceptar as vias da extração; centro local (2368, -1042), lote de 350 × 260 m (91.000 m²), galpão de 250 × 160 m (40.000 m²); acesso fictício a uma artéria real. O prédio, docas, lotes urbanos, casas, veículos e operações serão a próxima etapa; ainda não existem nesta versão.
- O código não depende de novas bibliotecas externas ou de Tripo. O PDF sugeria Godot e C++; preferimos manter a publicação Web e celular e não importar motores e plugins antes de precisar deles.

## Checklist visual: adaptação para pixel art

| Técnica | Situação |
|---|---|
| Ruído procedural | Implementado, terreno e distribuição vegetal determinísticos |
| Normais / PBR / rugosidade | Etapa de materiais e sprites assados; não há PBR em runtime |
| Oclusão ambiente | Contato da árvore pintado no sprite; não SSAO |
| HDRI / iluminação emissiva / sombras | Direção de luz e sombras pintadas nos sprites básicos; HDRI e iluminação dinâmica pendentes |
| Água / reflexo planar | Margens, cores de profundidade, glints animados; não há reflexo planar físico |
| Dispersão/partículas/luz volumétrica | Posterior, somente se fizer sentido para Cerrado e operação |
| Desfoque de movimento | Desativado por projeto para preservar pixels |
| Color grading | Paleta coerente de luz quente e vegetação; não pós-processamento cinematográfico |

## Critérios de evolução

1. Fundação: mapa/terreno, câmera, água, rede viária, reserva logística; aprovar estética e escala.
2. Loteamento urbano: lotes sem interseções com ruas ou rio; uma família de casas com dimensões e pivô padronizados, uma paleta, sprites consistentes em todos os zooms. Usar Blender para assar modelos próprios/Tripo e testar antes de gastar créditos.
3. CD modular: footprint 40.000 m², docas, recebimento, ruas de racks, picking, Flow Rack, conferência e expedição; testes de acesso e circulação.
4. Simulação: grafo navegável, veículos/operadores, estado de cada entidade, colisões, posse física dos volumes, conservação de estoque, rotina de trabalho e entrega aos mercados; não reutilizar os atalhos visuais como substituto de física.
5. Medir no celular real antes de adicionar efeitos caros; testar colisões e saldo desde o início. Nenhuma métrica local implica garantia de FPS em dispositivos reais.

## Rodar

```sh
npm ci
npm run build
npm test
python -m http.server 8080 --directory dist
# http://localhost:8080/horizonte/
```

O bundle novo contém somente a base geográfica e os módulos novos. Testes adicionais verificam projeção/zoom, geometria, reserva sem sobreposição e unidade métrica, acesso e determinismo procedural.
