# Horizonte V8–V10 — Uma única simulação integrada

A planta de 40.000 m², a geografia OSM e os atlas originais da V7 foram preservados. Não há segundo mapa. O piloto HZ-001 mantém seu próprio saldo de 12 caixas; a onda HZ tem 144 caixas iniciais, 18 em quarentena.

## V8 — Supervisor e laboratório Flow Rack
- Prioridade de pedidos na fila, suspensão de alocação global ou por célula após a tarefa corrente, gatilho de reposição de 3/6 caixas.
- Divergência experimental impede expedição da célula até a recontagem simulada; lotes e estoque continuam conciliados.
- KPIs: taxa média de liberações por hora simulada, espera antes da alocação, ciclo até o buffer, utilização instantânea e divergências.
- Modelo comparativo AS-IS/TO-BE com quantidade, linhas e unidades configuráveis; pressupostos explícitos de tempo e manuseios. Mesma demanda, caminhada e conferência cega. Não é medição de campo nem animação física específica da caixa intermediária.

## V9 — Rede de entregas
- Três mercados ilustrativos de cada cidade com um SKU distinto por mercado. Cada pedido existente percorre buffer, transpaleteira, doca E01, caminhão, loja e venda. O transporte aguarda o piloto HZ-001 e a conclusão da onda para separar os fluxos.
- Caminhos de coleta incluem verificação geométrica estática do corpo e carga; rota rodoviária utiliza o grafo mapeado. Um caminhão serial retorna ao CD a cada viagem. A carga/descarga é simplificada, não uma física rígida completa.
- Comércio registra compras, demanda não atendida e saldo por SKU. Lojas com até três caixas geram novas ordens quando o saldo livre local permite. Sem gerar estoque do nada; sem fornecedores externos. Os três retráteis demonstrativos não alimentam fisicamente todas as reservas locais.
- Teste completo: 30 ordens, 90 caixas entregues; 72 vendidas e 36 caixas adicionais entregues em 12 ordens de reposição. Estoque total conciliado em 144 caixas, incluindo quarentena e vendas.

## V10 — Vida urbana
- 36 moradores fictícios têm residências únicas, mercados de destino e trajetos de ida e volta verificados contra edificações e rio. Compras diárias afetam a demanda. Moradores dentro das construções não são desenhados; não há ainda agenda profissional, simulação integral de tráfego ou colisão dinâmica de todos os pedestres.
- Dia/noite automático (120 segundos de simulação por hora) e visualização diurna/noturna manual; luzes de rua e CD, clima gradual existente, pássaros e vento, efeitos sonoros procedurais originais opcionais.
- Desenho seletivo, cache de terreno/atlas e taxa de atualização adaptativa preservados. Desempenho em aparelhos reais e validação visual móvel ainda pendentes.

## Uso
CD Horizonte → Operação · WMS → Supervisor, Rede & cidade ou Flow Rack 2.0. Use Localizar caminhão para ver o veículo, e 1×–32× para o tempo de operação. Reiniciar cenário zera piloto, estoque e moradores conjuntamente. Os controles de clima e iluminação são visuais e separados do tempo de logística.

Todos os nomes, lotes, mercados, horários e volumes são ilustrativos. A simulação não representa nem afirma reproduzir dados operacionais de empresa real.
