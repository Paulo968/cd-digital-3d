# Horizonte — ciclo V33–V37 (primeira rodada)

O mundo e as duas operações existentes foram preservados. O mapa permanece um
mundo métrico único; sem empilhar imagens de mapa.

## Checklist de implementação

- [x] V33: canoa vazia que navega contra a corrente sobre o eixo OSM do Rio das Almas; rastro, reflexo, névoa e desaparecimento gradual. A aparição automática é noturna, a cada três dias simulados, quando o jogador se aproxima; visita direta pelo menu/ponto de interrogação continua disponível. A lenda é tradição oral, não fato comprovado.
- [x] V34: vegetação ripária com palmeiras e árvores verdes específicas, também em zoom regional; transição procedural entre cerrado, solo e áreas cultivadas. A geometria OSM anterior é preservada.
- [x] V35: luz exterior com reflexos úmidos junto a luminárias, iluminação separada dos interiores de ambos os CDs, áudio de água por distância ao rio. Limite de detalhes a distância mantido.
- [x] V36: reposição da rede de seis mercados orientada por estoque, procura histórica não atendida, lotes livres e pedidos em curso; sem gerar estoque artificial. O painel Rede & cidade mostra os parâmetros. Lote de 3 caixas, ponto 3 ou 6, alvo 9 ou 12 (hipóteses do simulador).
- [x] V37: laboratório de processos mostra picking, reserva livre e quarentena por célula; mantém conferência independente, controle por lote e balanço de estoque pré-existentes.
- [x] Regressões automatizadas: canoa, raridade, terreno, reposição e visibilidade do estoque.

## Próximas fases (não entregues neste ciclo)

- DEM/topografia real georreferenciada, com estradas, casas, colisões e rios na mesma altura.
- Levantamento e novos modelos próprios dos marcos arquitetônicos reais de Ceres e Rialma, com licenças e fontes.
- Sombras solares dinâmicas de todos os objetos, reflexos físicos completos, iluminação volumétrica 3D; o renderer atual é Canvas 2D.
- Demanda por loja em duas redes de distribuição, frota concorrente e integração contábil entre CD convencional e Tech; atualmente o circuito tem seis mercados e produtos fictícios, com o Tech mantendo seu motor separado.
- Avaliar FPS e latência em aparelhos reais, incluindo navegação e toque fora das cenas.
