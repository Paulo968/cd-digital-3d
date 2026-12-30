# Evolução visual — Distrito Horizonte

Registro de decisões do projeto, de Paulo Zaqueu, em 30/12/2026.

| Etapa | O que aprendemos | Estado |
| --- | --- | --- |
| 1. Primeiro 3D | Protótipo React/Three.js, construção de volumes e primeiras câmeras. A aparência e a legibilidade ainda eram simples. | [Arquivado](https://github.com/Paulo968/cd-digital-3d/tree/archive/cd-digital-3d-react-2026-12-27) |
| 2. 2,5D | Canvas isométrico estilizado, com motor de turno, estoque, cargas, filas, visões da cidade e perfis gráficos. Priorizamos desempenho e operação didática. | Arquivo histórico e retorno seguro |
| 3. 3D com modelos Blender | Primeiro módulo real: Doca 07, com geometria, materiais PBR e textura procedural de concreto no navegador. | Piloto experimental |
| 4. Migração gradual | Expandir armazém, rua, veículos e personagens; ligar posicionamento, animações e interações ao motor existente. | Iniciada: CD, cidade, ruas e frota em geometria real |
| 5. 3D principal | Após validar desempenho e comportamento, tornar o 3D a experiência padrão e manter o 2,5D como fallback até a aprovação final. | 3D padrão a partir desta migração; acabamento e validação Android continuam |

## Piloto Doca 07

- Modelo original em Blender, 180.848 triângulos, GLB descomprimido 5.267.488 bytes; pacote gzip de 1.402.330 bytes.
- SHA-256 do GLB original: `edb9795658c0b91b21619bd7619f48575ce8e5d008cfbcac6271a35d86ab6345`.
- Geometria de uma doca fictícia, flow rack, separação, conferência, esteira, staging, empilhadeira, caminhão e operadores estilizados. Materiais glTF PBR com cores/metálico/rugosidade, textura de concreto gerada em execução. Ainda não há conjunto completo de mapas de textura, reflexos físicos de ambiente ou animações esqueléticas.
- Three.js 0.170.0 empacotado localmente para o GitHub Pages, sem CDN ou instalação pelo visitante; navegador com WebGL2 e descompressão gzip necessários.
- No CD, abra **Doca 07 · detalhe**. O ambiente visual Doca 07 representa de forma conceitual a saída S01 do setor Aurora. A ponte de leitura mantém o mesmo turno e envia um retrato de carga, status, volumes, caminhão, staging e tarefas do equipamento. Não cria cargas, paletes nem estoque. A fila geral é do CD. O motor continua enquanto a vista principal é suspensa.
- O caminhão, a presença de um palete consolidado, caixas na esteira e até dois paletes visíveis no baú respondem ao estado. Quantidades completas estão no painel; posições de trabalhadores, empilhadeira e letreiros estáticos ainda são ilustrativos. A faixa de ronda delimita a exploração lateral, sem física real, e as animações da esteira são representações visuais.
- O [acesso direto ao modelo](https://paulo968.github.io/cd-digital-3d/vila/doca3d/) é uma visita demonstrativa sem conexão ao motor.
- `npm run build:3d` recompila o viewer. O bundle e a licença são versionados para a publicação estática; `npm run build` copia os arquivos públicos.
- Qualquer dado logístico do piloto é fictício.

## Portões para tornar o 3D padrão

- [ ] Testar em aparelhos Android reais: carga inicial, fluidez, temperatura e retomada sem perda do contexto WebGL.
- [ ] Medir FPS e orçamento de malhas/texturas em cenas maiores, com níveis de detalhe.
- [ ] Vincular posições/ações das máquinas, trabalhadores e carga com a fidelidade necessária, sem duplicar o motor.
- [ ] Validar paridade do recebimento ao despacho, WMS, qualidade, manutenção, supervisor, cidade e acessibilidade.
- [ ] Aprovar visual com Paulo e comparar antes/depois (capturas com o mesmo fluxo e câmera).
- [ ] Só então trocar a experiência padrão; retirar o 2,5D apenas depois de confirmar a estabilidade e preservar o histórico.

## Migração do renderizador principal — 30/12/2026

Com a aprovação do Paulo, o 3D passa a ser a experiência padrão, sem iniciar um novo motor de estoque e cargas. A versão anterior foi congelada no commit [3b5aa1a](https://github.com/Paulo968/cd-digital-3d/commit/3b5aa1a4e7e4edd882ae5ca482d9c2542f69ccdd), na [branch de arquivo](https://github.com/Paulo968/cd-digital-3d/tree/archive/2.5d-2026-12-30). Os [registros visuais](capturas/README.md) mostram a transição.

- Visualização 3D principal: seis setores, 18 ruas, 23.040 posições possíveis, paletes ocupados lidos diretamente de S.aisles, 42 máquinas com posição, orientação, elevação, extensão e carga; 14 colaboradores lidos de S.people.
- Cidade: 283 conexões da malha viária existente, construções e árvores derivadas do plano fictício, veículos, viagens e pedestres com posições do motor.
- Câmeras aéreas, orbitais, rua acompanhando retrátil, seleção por painel, controles do turno e Doca 07 detalhada. Empilhadeira frontal selecionada pode carregar o modelo Blender original; outras máquinas e construções usam malhas procedurais estilizadas.
- O Canvas não é desenhado em segundo plano quando o WebGL está ativo. Fallback automático apenas se a renderização 3D falhar. O motor continua compartilhado.
- A contagem de ocupação e a individualidade de paletes continuam operacionais; a representação da carga em trânsito, das pessoas e dos veículos ainda é simplificada. A cidade tem escala própria, não uma travessia contínua em primeira pessoa. A doca detalhada representa S01; é um módulo separado do mapa 3D.
- Os testes do motor, balanço de estoque, reservas de doca, trânsito e ponte Doca 07 continuam. O teste de navegador utiliza Chromium com GPU por software e viewport móvel, não mede FPS em aparelho Android real.

Próximas melhorias visuais: modelos Blender da retrátil e transpaleteira, operadores articulados, caixas texturizadas, som ambiente original, iluminação e sombras mais sofisticadas, expansão dos detalhes para todas as docas.
