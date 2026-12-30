# Horizonte — operação logística 3D
Uma única cena 3D, sem rotas de protótipo, seletor de mundos ou renderizador alternativo. O motor de operação é independente da apresentação.

## Executar
`npm ci` → `npm run lint` → `npm test` → `npm run build`. Servir `dist` por HTTP.

## Estrutura
- `src/engine.js`: regras e estado da operação, preservados.
- `src/warehouse.js`: novo galpão modular, piso de 32 × 19 unidades, três docas, 210, 211, separação, conferência e staging.
- `src/scene.js`: câmera, renderização e ligação da operação aos modelos.
- `src/actors.js` e `src/materials.js`: articulação e materiais procedurais; modelos individuais de máquinas e equipe em `public/assets/equipamentos.glb.gz`.

Os indicadores aparecem somente no painel Operação. O botão de alvo acompanha a atividade. Os dados são didáticos (2 DTs/12 volumes/3 SKUs); as posições de armazenamento adicionais e as docas 1 e 3 são cenário. Não representa uma operação industrial certificada. Movimentos procedurais, sem colisão física ou rotas automáticas. Sombras dinâmicas no desktop; perfil móvel com mesma geometria/texturas, sem mapas de sombra dinâmicos.
