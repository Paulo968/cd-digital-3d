# Horizonte — etapa 05: foco seletivo e cidade detalhada

[Explorar a etapa 05](https://paulo968.github.io/cd-digital-3d/horizonte/?v=5)

## Um único mundo, outra qualidade visual

O novo botão **Foco** alterna uma aproximação óptica de profundidade de campo (efeito miniatura): o centro fica nítido e a periferia é suavizada gradualmente. A imagem original permanece intacta; uma versão reduzida é recomposta por máscara radial. Essa imagem reduzida contém aproximadamente 4–6,25% dos pixels do quadro, dependendo do zoom, não uma segunda cidade. Não é uma simulação física de lente. O efeito pode ser desligado e o mapa mantém coordenadas, lotes e escala.

- Oito famílias de edifícios originais, duas variantes de cores/geometria por família e oito orientações (128 quadros). Fachadas, janelas, telhados, varandas, placas de comércio, caixas de ar-condicionado e painéis solares foram detalhados no Blender. Dois atlas WebP de 1920 × 1920, 307.828 bytes comprimidos em conjunto; a memória decodificada é maior.
- Muros e cercas por lote, carros estacionados, floreiras, bancos, iluminação pública, pavimentação, texturas de jardim e árvores de diferentes espécies e cores. Sombras ancoradas na geometria e fundos com tonalidades de vegetação.
- Duas praças fictícias — jardim com fonte e quadra — incluídas em áreas livres de Ceres, com passagens conectadas às vias existentes. Não representam praças oficiais.
- Detalhamento condicionado ao zoom e à distância do foco. Cache de planos de lote limitado a 768 entradas; cache de sprites de mobiliário limitado a 256; cache de texturas de terreno limitado a 24 MiB. A renderização do mapa distante continua derivada da mesma geometria que o mapa próximo.
- A câmera inicial abre Ceres e recolhe o painel de operação para permitir explorar a cidade. CD Horizonte abre o galpão; Operação + reabre o painel. O pedido HZ-001 continua a usar os corredores e o inventário da etapa 04.

## Validação

72 testes automatizados aprovados localmente, lint e build concluídos. Os três novos casos verificam níveis de detalhe, limites do cache, ancoragem e determinismo dos mobiliários e a geometria das praças e acessos. Os testes anteriores continuam cobrindo a conservação das 12 caixas, suportes, intertravamento e rota ao mercado.

A cidade é autoral e ilustrativa, sobre geografia OSM; a referência visual inspirou a técnica, não forneceu mapa artístico nem ativos. Os carros novos são decoração estática; a densidade, a diversidade de pessoas ativas e o acabamento artístico ainda não equivalem aos exemplos metropolitanos de referência. Sem consumo de créditos Tripo nesta etapa.
