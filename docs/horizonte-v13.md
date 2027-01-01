# V13 — recebimento simultâneo e controle de qualidade

## Fluxo simulado

- Seis veículos fictícios, com um palete de 12 caixas cada, chegam em janelas escalonadas. Três docas (R01, R03 e R11) têm filas independentes e podem atuar simultaneamente.
- Três transpaleteiros retiram cada palete da plataforma do caminhão (deck de 1,12 m), com ajuste de elevação e marcha à ré. O palete tem um único suporte: caminhão, garfos ou posição de entrada.
- Três inspetores realizam contagem e inspeção simuladas após a descarga. Cada lote tem SKU, identificação, validade e endereço físico. Dois lotes seguem em quarentena local, quatro são liberados para futura armazenagem.
- O gerente pode suspender novas admissões por doca, sem interromper uma descarga em andamento. O painel mostra fila, ocupação, conferidos, caixas livres, bloqueadas e eventos.
- Resultado do cenário: 72 caixas recebidas, 48 liberadas para armazenagem, 24 bloqueadas. Nenhuma entrada é contabilizada na onda de saída: a integração física com reserva aérea e reposição é a próxima etapa.

## Limites

A fila de agendamento é lógica: veículos fora da área de manobra não são desenhados. Os veículos animados aparecem na entrada de cada faixa reservada, encostam e saem pela mesma faixa. Não há simulação de rodovia/portaria completa nem liberação manual indevida de quarentena. A conferência e a decisão de qualidade são temporizadas e predefinidas pelo cenário, não coleta real. As duas posições de retenção local são demarcadas; transferência à área central de qualidade permanece pendente. Layout fictício, não projeto construtivo ou certificado de segurança.

## Verificação

Testes validam três docas ocupadas simultaneamente, seis identificações e endereços únicos, balanço finito, suspensão sem interrupção, bloqueio de qualidade, continuidade dos suportes a cada 50 ms e separação das trajetórias testadas em relação ao piloto e aos veículos estacionados.
