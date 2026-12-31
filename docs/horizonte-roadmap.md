# Horizonte — checklist de evolução

## V7 — Operação inteligente
- [x] Onda finita de 30 ordens de três caixas, em seis células simultâneas.
- [x] Estoque por SKU, lote, validade, reserva, quarentena e situação da carga.
- [x] FEFO dentro do estoque disponível (lote livre não vencido com quantidade suficiente); urgência primeiro e FIFO dentro da prioridade.
- [x] Reserva no instante da alocação, baixa do picking na retirada, transferência para buffer no depósito, liberação após conferência independente.
- [x] Reposição automática da reserva local quando picking <= 3 caixas; retorno com nova carga, não o pedido anterior.
- [x] 4 conferentes adicionais, 20 colaboradores na equipe paralela; registro de eventos e painel WMS.
- [x] Testes de saldo, liberação, envelopes dos operadores e preservação do HZ-001.
- [ ] Integrar reservas locais aos aéreos por transporte físico compartilhado, com ocupação e controle de cruzamentos. Os três retráteis continuam ciclos demonstrativos independentes.
- [x] Despachar todos os pedidos da onda a destinos reais da simulação, com docas, carregamento e estoque de loja.
- [ ] Verificar desempenho e usabilidade no celular real.

## V8 — Modo supervisor
- [x] Prioridade e suspensão de novas tarefas por célula; onda inicial fixa e reposições por demanda.
- [ ] Alocação de equipe e tarefas conforme capacidade e congestionamento.
- [x] KPIs de produtividade, utilização instantânea, fila e tempo até buffer.
- [x] Divergência simulada, bloqueio da carga, recontagem e gatilho de reposição configurável.
- [x] Modelo teórico comparativo Flow Rack 2.0: caixa final versus intermediária com divisórias; conferência cega, deslocamentos, manuseios e tempo.

## V9 — Economia da cidade
- [x] Seis mercados com vendas simuladas, demanda e estoque por SKU.
- [x] Reposição por ponto de pedido e programação de cargas.
- [x] Expedição e entrega multiordem com rota, descarga e recebimento na loja.
- [x] Retorno do caminhão e reconciliação do estoque finito em toda a rede.
- [ ] Fornecedores e novas entradas físicas.

## V10 — Mundo imersivo
- [x] Dia/noite e 36 moradores com residência, destino comercial e agenda.
- [ ] Turnos completos e deslocamento casa-trabalho.
- [x] Iluminação de ruas e edifícios, ambiente sonoro original.
- [ ] Refinar arte, colisões e desempenho baseado em testes reais.

A cidade e o CD são uma simulação autoral. Nenhum dado interno ou capacidade real da Coty é inferido a partir deste modelo.
