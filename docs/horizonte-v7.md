# Horizonte V7: onda de pedidos e WMS

[Abrir cenário](https://paulo968.github.io/cd-digital-3d/horizonte/?v=7)

## Onda de exemplo
30 ordens fictícias de 3 caixas (6 SKUs, 5 ordens por SKU). Cada célula possui dois lotes livres e um lote em quarentena. Saldo inicial: 144 caixas (126 livres, 18 em quarentena). As ordens têm horários escalonados de chegada e duas prioridades. A data de referência do cenário é 01/01/2027.

O motor aloca ordens por urgência e chegada em células compatíveis com o SKU, escolhe o primeiro lote disponível por validade e reserva as caixas; movimenta o lote entre reservado, em processo e buffer, e exclui lotes vencidos ou bloqueados. No Flow Rack, a ordem passa pela bancada existente; as quatro células de caixas possuem conferentes locais adicionais que contam a carga na posição de buffer. Essa conferência representa uma contagem determinística de três caixas, sem erros humanos ou leitura real de código de barras. Após a conferência, o pedido é liberado para futura expedição. A reposição física da célula usa outra carga de uma reserva local, não a carga do pedido concluído. Não há aporte infinito de mercadoria; o saldo de quarentena nunca é selecionável.

## Resultado automatizado
- 30 pedidos liberados, 90 caixas no buffer, 36 no picking, 18 em quarentena, total 144.
- 30 reabastecimentos locais e 20 colaboradores paralelos (incluindo serviço e retráteis), além da equipe do HZ-001.
- As rotas de seis células reutilizam trajetórias da V6; quatro novos conferentes têm envelopes validados em amostras. Transferências associam caixas às mãos, bancada, reserva e buffer; estoques de lote são representados por volumes visuais agregados.
- 81 testes, lint e build aprovados localmente. O HZ-001 continua completando a entrega original das suas 12 caixas.

## Usar
CD Horizonte → Pedidos · WMS. O painel tem fila e prioridade, status das ordens, estoque por lote e eventos recentes. Reiniciar onda recria somente os 30 pedidos e seus saldos. O play/pausa e velocidade da operação também governam a onda. Os recursos de cidade, foco e clima foram preservados.

## Limites
Onda finita de demonstração; buffer limitado a cinco ordens por célula, que aguardam integração com expedição e mercados. O picking e a reserva local estão conciliados; os retráteis da etapa 6 não alimentam essa reserva fisicamente nesta etapa. Não há otimização global de alocação entre SKUs, múltiplos lotes por pedido, tratamento de erro de conferência, interface de SAP, manutenção entre sessões ou medição do desempenho real do CD. Cenário visual não certificado para segurança. A inspeção visual final em navegador não pôde ser repetida neste ambiente.

[Checklist de evolução](horizonte-roadmap.md)
