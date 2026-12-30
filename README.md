# Horizonte · CD 3D — reinício
Em 30/12/2026 o laboratório foi reiniciado com foco exclusivo no centro de distribuição. O histórico anterior permanece na [branch de backup](https://github.com/Paulo968/cd-digital-3d/tree/backup/horizonte-antes-reinicio-2026-12-30); não apagar antes da aprovação e documentação do sucessor.

## Executar
`npm ci`, `npm run lint`, `npm test`, `npm run build`. Servir a pasta `dist` por HTTP. O modelo Blender da Doca 07 foi reaproveitado integralmente (GLB compactado sem perda); Three.js é empacotado localmente. Não há renderizador 2.5D, cidade ou menu de mundos.

## Módulo inicial
Simulação didática de duas DTs, seis volumes por carga e três SKUs fictícios: reserva 210 → reposição 211 → separação → esteira → conferência cega → consolidação → staging → carregamento e saída. Uma divergência simulada bloqueia o fluxo até reconferência. Os indicadores e a cena leem o mesmo estado. O saldo inicial é de 306 N equivalentes; cada F equivale a 24 N neste cenário. Não conectado ao SAP.

`src/engine.js` contém regras determinísticas e `src/scene.js` contém a visualização 3D. As câmeras não são renderizadores diferentes. O estoque 210 foi acrescentado modularmente.

## Qualidade e limites
Modelo original, texturas aplicadas a concreto e papelão, sombras 3D no desktop e sombras de contato no perfil móvel, sem troca por desenhos 2.5D. As animações de caixas, empilhadeira e caminhão são didáticas; personagens fixos ainda precisam de rig/animação e não há física industrial validada. Este é o primeiro módulo, não o galpão completo. Próxima etapa: ampliar posições e corredores, reabastecimento aéreo, equipa e estações; só depois bairro/cidade.

Os testes automáticos cobrem duas cargas completas, preservação do saldo, ordem das fases, divergência e reset. Capturas em [docs](docs/). 

## Evolução v2
Armazenagem ampliada, sete materiais procedurais PBR de 1024×1024, cinco personagens articulados por juntas rígidas a partir do GLB existente, movimento de rodas e gestos ligados ao fluxo. `src/actors.js` e `src/materials.js` isolam essas responsabilidades. Os racks adicionais representam outras posições visuais, sem saldo contabilizado. Animação é procedural e didática; não usa mocap, malha deformável ou detecção de colisão. Consulte `docs/EVOLUCAO.md`.
