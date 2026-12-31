# Ceres e Rialma — referência geográfica do Horizonte Pixel

O cenário é um projeto independente de simulação, não um mapa para navegação nem uma réplica de instalações reais.

- **Fonte vetorial:** © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- **Extração:** 30/12/2026, [API de mapa com a área utilizada](https://api.openstreetmap.org/api/0.6/map?bbox=-49.627,-15.339,-49.558,-15.279).
- **Limites aproximados:** longitude −49,627 a −49,558; latitude −15,339 a −15,279. Coordenadas projetadas localmente em metros, sem pretensão de precisão topográfica.
- **Dados derivados:** 1.130 trechos viários (não 1.130 ruas distintas), 51 geometrias de edificações, 66 áreas verdes, eixo do Rio das Almas e posição das duas cidades. O script `scripts/extract-ceres-rialma.py` recria `src/city-geo.js` a partir da extração XML; o arquivo derivado continua sob ODbL 1.0. A arte e o motor são projetos independentes. A extração disponibilizada é reduzida e não inclui contas de editores do mapa.
- A ordem dos trechos do rio é validada por seus nós finais; o traçado não liga artificialmente segmentos desconexos.
- **Referência adicional:** [IBGE — mapas do Censo 2022](https://www.ibge.gov.br/geociencias/cartas-e-mapas/mapas-municipais/38790-mapas-de-setores-censitarios.html). Consultado para confirmar a divisão entre as duas cidades e as travessias. Não foi copiada nenhuma imagem do Google Earth.
- **Ficção e arte:** CD Horizonte, acesso final, casas adicionais, vegetação, frota, dimensões de desenho e texturas são ilustrativos; as edificações mapeadas são representadas por formas aproximadas. O trajeto de cerca de 4,2 km é calculado sobre o grafo geográfico, com acesso fictício. Não verifica mão única, sinalização, restrições de tráfego ou condições reais; não deve ser usado para dirigir. A animação tem 10 veículos espaçados num circuito de ida e volta, não simula prioridade de cruzamentos nem tráfego real.

Para atualizar a referência, obtenha o XML a partir da API conforme a política de uso do serviço e execute, na raiz do repositório:

```sh
python scripts/extract-ceres-rialma.py /caminho/map.xml
npm test
npm run build
```

## Uso na versão 0.5

A mesma base OSM e projeção local foram conservadas; a vista regional agora é a única cena principal. O CD fictício de 250 × 160 m é instalado no ponto ilustrativo já documentado, com acesso próprio desenhado até o nó viário existente. Os seis mercados digitais são fictícios, localizados em lotes ilustrativos fora da via, com entrada própria, e não correspondem a empresas ou endereços reais. O grafo conserva os segmentos e travessias disponíveis na extração e usa vias bidirecionais simplificadas; não é um roteador para dirigir. Não há imagens do Google Earth, e a malha geográfica não foi ampliada além da extração anterior. A paisagem procedural não pretende indicar ocupação real fora da área mapeada.
