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
