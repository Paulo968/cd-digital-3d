# Horizonte — etapa 03: CD modular

O centro de distribuição original faz parte do mesmo mundo métrico da etapa 02, no terreno reservado em Rialma. Não há troca de mapa ao aproximar a câmera. Geografia © OpenStreetMap contributors (ODbL); galpão, lotes, interiores e operação são fictícios.

## Estrutura

- Galpão de 250 × 160 m (40.000 m²), terreno de 350 × 260 m, pé-direito visual de 11,5 m, cobertura de cinco águas duplas com claraboias e abertura visual para inspeção do interior.
- 12 docas de recebimento e 12 de expedição, pátio, acesso conectado à rua, guarita, estacionamento e seis carretas estacionadas.
- Nove setores: recebimento, inspeção/qualidade, apoio e recarga, pulmão, expedição, picking de caixas, reserva aérea, conferência e Flow Rack.
- 680 módulos de porta-paletes (cinco níveis, duas faces, duas posições por face, 13.600 endereços teóricos), 112 módulos de Flow Rack (1.344 canais teóricos), 20 bancadas e 184 posições demarcadas no chão. As quantidades são decisões de projeto para simulação; não representam estoque disponível, capacidade homologada ou medidas reais de uma empresa.
- Corredores: 192 nós, 243 arestas conectadas e um envelope geométrico de 1,3 m de cada lado validado contra estruturas e posições de espera. Esse envelope não é certificação de segurança, manobra, circulação ou projeto de engenharia.
- 16 sprites originais produzidos com Blender e empacotados em um atlas de 768 × 768 pixels, com âncora comum e escala de 8 pixels/m. Reuso de módulos evita milhares de imagens ou modelos individuais. Não houve uso de créditos Tripo.

## Validação

Testes de área, setores, sobreposição, endereços únicos, corredores, conectividade e atlas. Lint, build e 62 testes automatizados aprovados. Teste de navegador em 1440 × 900 e 390 × 844: carga inicial, abrir/fechar telhado, rede de corredores, navegação por setor, seleção de área e retorno à cidade. Os 7.152 lotes da etapa anterior foram preservados.

## Capturas do funcionamento

![Interior](horizonte-03-interior.jpg)

![Telhado](horizonte-03-exterior.jpg)

## Próxima etapa

Implementar inventário físico por endereço, em vez de caixas puramente ilustrativas; equipamentos articulados com dimensões e estados; reserva de rotas e prevenção de colisão dinâmica; transportar uma carga real simulada desde a doca até um endereço, depois picking, conferência e expedição. Nenhum trabalhador, equipamento ou caminhão possui movimento operacional nessa etapa; as carretas e os produtos visuais são estáticos.
