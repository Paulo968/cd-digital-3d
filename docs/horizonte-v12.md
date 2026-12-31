# V12 — Gerência de operações

A central de apoio é parte do mesmo galpão de 250 × 160 m. Paulo Zaqueu é representado por avatar original estilizado, não reprodução facial, com tablet, mesa e painel de indicadores em uma área de apoio com ronda de quatro estações. A câmera acompanha o personagem e permite aproximar a saída de cada uma das seis células. O mapa de células é alternável.

No botão **Gerente · Paulo**: liberação de pedidos da onda inicial, pedidos concluídos dentro da meta simulada, atrasos abertos, alertas, ocorrências resolvidas, entregas e decisões. A meta é configurável entre 2 e 8 minutos de tempo simulado (não uma meta de empresa). O painel visualiza picking, reserva, fila e buffer por SKU.

**Novo turno-desafio (reinicia)** reinicia explicitamente todo o cenário de treinamento: HZ-101 recebe divergência simulada e a última célula de caixas é suspensa. A operação continua nas outras células. Solicitar recontagem independente simulada e retomar a célula pelo painel produz registro de autoria. Prioridade e gatilho de reposição são comandos controlados; não há comando de liberar quarentena, alterar lote ou ignorar conferência. A onda e os mercados continuam usando o mesmo estoque finito e as rotas anteriores.

Limites: a recontagem é simulada pelo motor V8, não leitura de coletor real. Não existe integração com SAP/Coty. A ronda é restrita à área de apoio; os testes verificam espaço físico e rotas de expedição, não uma solução geral de colisão dinâmica de todos os trabalhadores. Os números são fictícios para treinamento.
