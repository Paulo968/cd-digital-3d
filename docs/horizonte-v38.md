# Horizonte V38 — relevo real e visualização tridimensional experimental

## Fonte de relevo e licenças
- Copernicus DEM GLO-30 Public (2021), tile N/S S16 W050: https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_S16_00_W050_00_DEM/Copernicus_DSM_COG_10_S16_00_W050_00_DEM.tif
- Fonte oficial: https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM
- DSM (superfície, pode incluir vegetação e edifícios), reamostrado de aproximadamente 30 m em uma malha de 60 m, 151 × 141 amostras, valores arredondados a 1 m; isso não implica precisão de 1 m. Área aproximada de 9 × 8,4 km. Cotas na amostra: 524–795 m. Delta codificado: 21.432 bytes antes de base64. Interpolação bilinear. Suavização artística do leito e plataformas dos dois CDs; não é levantamento de engenharia.
- produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved
- The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30
- © OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright. Geometria em planta das matrizes: https://www.openstreetmap.org/way/578232140 e https://www.openstreetmap.org/way/578698221. Fachadas, telhados, alturas e campanários são interpretações simplificadas e ainda não reproduções históricas verificadas. Imóveis e CDs fictícios.
- Gerador: scripts/prepare-horizonte-dem.py (Pillow/numpy). O build normal não depende da rede nem do raster original.

## Técnicas
- Inspirado por restrições de consoles antigos: representação compacta de altura, malhas simples, reutilização de geometria, instâncias, descarte de blocos fora da câmera, níveis de detalhe e iluminação simples. Nenhum asset de jogo externo foi copiado.
- Renderizador Three.js carregado sob demanda, com retorno à vista pixel em caso de falha WebGL. Terreno de 60 ou 30 m por vértice (interpolando amostras reais). Áreas e personagens externos usam as coordenadas dos sistemas existentes; os interiores dos CDs continuam no modo pixel.
- Não é ainda migração integral para 3D: o modo 3D é uma vista exterior experimental; a arquitetura, animações detalhadas, colisões em inclinações, clima 3D e integração de estoque dos CDs exigem etapas posteriores. Não há garantia de FPS em celular.
- A geografia não é o Google Earth, nem uma réplica completa de Ceres/Rialma.
