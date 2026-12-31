# Horizonte — etapa 04: piloto HZ-001

Uma entrega física simulada no CD modular, sem trocar o mapa, sem inventário duplicado e sem substituir a cidade.

## Fluxo

1. Doca R06: um palete com 12 caixas (quatro grupos identificados de três caixas) é recebido.
2. Juliana opera a transpaleteira até o ponto de transferência. A retrátil de Rafael recolhe o palete, baixa os garfos para viajar, eleva ao nível do endereço A10-04-E-4-1 (5,55 m), estende e deposita-o no módulo reservado.
3. Rafael recupera o mesmo palete e o põe no corredor de serviço de F01-04.
4. Camila transfere grupos para o Flow Rack e separa os 12 itens de volta no carro de pedido. As unidades continuam sob suporte explícito: palete, mão, estante, carro, bancada, caminhão e loja.
5. Diego transfere os grupos para B11, conta fisicamente as quatro parcelas simuladas e só libera o pedido se os 12 itens conferidos retornarem ao carro.
6. Doca E06: cada grupo vai do carro às mãos da operadora e até a carroceria. O despacho exige carga completa e conferida.
7. Bruno percorre o pátio e a malha de vias OSM compartilhadas, aproximadamente 1,17 km do acesso do CD ao acesso do mercado ilustrativo de Rialma (lote 1026), então descarrega cada grupo à entrada da loja. O estoque da loja fica em 12 somente após o recebimento.

## Motor e arte

- Um programa determinístico em coordenadas métricas, com caminhos de menor custo sobre o grafo de corredores e vias. Nenhum movimento logístico é iniciado por uma troca de imagem; as poses dos corpos, garfos, palete e caixas são interpoladas e vinculadas aos suportes.
- Intertravamento de envelopes de corpos e palete, com índice espacial de 8 m e subpassos máximos de 50 ms. A exceção de contato do palete é exclusiva ao módulo de armazenagem reservado. Operadores e carrinho conservam posição ao acoplar; o corpo do veículo e o carregamento são animados por partes.
- Personagens e máquinas originais desenhados no Canvas em pixel-dimetria, braços, pernas, garfos e mastro; atlas Blender existente refinado apenas para deixar o módulo, estante e bancada do piloto vazios. Câmera de acompanhamento com transparência seletiva dos racks que ocultam um operador. Controles de pausa, velocidade, acompanhar e reiniciar. Nenhum crédito Tripo usado.
- Ao afastar a câmera, apenas a marca de atividade é animada no mapa distante; a camada estática permanece. A operação continua em tempo simulado.

## Escopo e limites

É um piloto serial de um pedido (aprox. 825 segundos simulados, não uma medição de produtividade). O estoque dos demais módulos e as seis carretas de cenário são ilustrativos. Não é um motor de dinâmica rígida tridimensional; o contato é por poses e suportes, a conferência cega é modelada em grupos, e o deslocamento viário usa centro de vias, sem tráfego concorrente ou manobras de direção avançadas. A validação dos envelopes não certifica segurança operacional. Na próxima fase a fila de tarefas, reserva de rotas e desvio em tempo real devem permitir múltiplas cargas e equipamentos simultâneos.

## Evidência

69 testes automatizados, incluindo conservação das 12 caixas em todas as etapas, armazenamento no quarto nível, conferência/expedição, trajetória, intertravamento e descarga fora das edificações. Testado em navegador desktop e móvel.

![Transpaleteira](horizonte-04-recebimento.jpg)

![Conferência](horizonte-04-conferencia.jpg)

![Entrega concluída](horizonte-04-entrega.jpg)
