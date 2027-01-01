# V15 — Laboratório de melhoria contínua

O simulador operacional da V14, cidade, frota e inventário continuam intactos. O laboratório é um experimento separado, determinístico, sem alterar o WMS.

## Comparação controlada
- Mesmos pedidos, chegadas, SKUs, unidades por SKU, equipe, caminhada, leitura, contagem e recontagem em ambos os métodos.
- AS-IS: separação em caixa final, reagrupamento/conferência cega e transferência para a caixa final; TO-BE: organização durante separação em caixa retornável, conferência cega e transferência para caixa final.
- Recursos finitos: separadores, conferentes, embaladores e caixas retornáveis. A caixa só retorna ao conjunto disponível após transferência/conferência e tempo de retorno. Filas FIFO; sem duplicação de caixa. A entrega a expedição não precede conferência e fechamento.
- Indicadores: prazo para concluir a onda, pedidos/hora, P90 desde chegada até fechamento, horas-pessoa, manuseios estimados, ocupação por recurso, picos e esperas de fila, espera por caixa, devoluções e cronograma dos seis primeiros pedidos.
- Premissas interativas, incluindo teste de escassez. A unidade de picking não necessariamente é uma unidade de venda (ex.: uma caixinha de seis esmaltes). A recontagem é programada igualmente, não representa taxa observada de erro.

## Cenário padrão testado
30 pedidos × 6 SKUs × 4 unidades de picking = 720 unidades; 180 leituras e 3 recontagens em cada cenário; 3 separadores, 2 conferentes, 1 embalador, 8 caixas retornáveis. 46,05 min AS-IS e 20,19 min TO-BE; diferença de 56,16% no prazo simulado, redução de 0,76 horas-pessoa. Com apenas uma caixa retornável e retorno de 180 s, TO-BE demora 171,90 min, versus 46,05 min AS-IS. Não são dados de produtividade de uma empresa.

## Limites e verificação
Tempos hipotéticos uniformes, sem calibração de campo; não simula ergonomia, layout de devolução, custo ou avaria. Retorno de vazias usa atraso sem consumir trabalhador; manuseios são uma proxy (4 vs 2 por unidade), não contagem observada. Não alteramos o fluxo físico da V14 para o novo método sem teste de campo. As filas reais do cenário WMS são exibidas separadamente, com P90 observado, espera máxima, bloqueios e localização da célula.
