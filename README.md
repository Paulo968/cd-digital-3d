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
