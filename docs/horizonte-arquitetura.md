# Horizonte — etapa 02: arquitetura urbana

Continuação da fundação independente em `/horizonte/`. Nada do motor visual legado foi incorporado. Os dados da malha viária seguem [a documentação ODbL](geo-source.md). O centro logístico de 40.000 m² permanece reservado.

![Vista urbana desktop](horizonte-02-bairro.jpg)
![Zoom de bairro no viewport móvel](horizonte-02-mobile.jpg)

## Edificações, loteamento e escala

- 7.152 lotes fictícios procedurais, incluindo 25 mercados e 198 comércios. O restante é residencial, incluindo casas, sobrados e edifícios pequenos. Cada lote tem ID estável, tipo, endereço **interno à simulação**, orientação, posição em metros, referência ao trecho viário e ponto de acesso geométrico. Não são endereços, imóveis, comércios ou mercados reais.
- 8 famílias originais de arquitetura, 8 orientações por família (64 sprites), câmera ortográfica dimétrica 2:1, 8 pixels por metro no atlas-fonte, pivô comum de contato com o terreno. Modelo, escala e textura são os mesmos em todos os zooms; a distância só altera a amostragem. Há telhados de duas águas e quatro águas, lajes, varandas, sobrados, vidros, toldos, janelas e fachadas. Iluminação e oclusão são assadas pelo Blender Workbench; não há processamento PBR 3D em tempo real.
- Quintais estendidos somente quando a área livre permite. Verificação de lotes orientados contra os corredores viários, margens do Rio das Almas, parques, área logística e outros lotes; árvores naturais são filtradas contra os lotes e árvores menores decoram os quintais elegíveis. Acessos pontuais preservados para futura simulação; ainda não são rotas pedonais completas.
- 36 tratamentos paisagísticos ilustrativos em polígonos verdes mapeados e 1.630 marcas de travessia visual nas junções elegíveis; não representam a situação real da sinalização. Casas e praças são criações originais, não reproduções de imóveis existentes.
- Toque/clique em lote para consultar tipo, identificador, dimensões do prédio e conexão viária. Atalhos Ceres, Rialma, CD e Região. Zoom máximo ampliado para ver detalhes. No celular, a abertura é no bairro; região continua disponível.

## Pipeline reproduzível e desempenho

O arquivo `scripts/bake-horizonte-houses.py` cria toda a geometria original no Blender. O script `scripts/pack-horizonte-atlas.py` empacota o render com paleta limitada (WebP lossless e manifesto de recortes). O atlas final pesa aproximadamente 100 KB.

```sh
blender -b -t 4 -P scripts/bake-horizonte-houses.py -- /tmp/horizonte-houses.png
python scripts/pack-horizonte-atlas.py /tmp/horizonte-houses.png
npm run build
npm test
```

O build gera o plano urbano determinístico com `scripts/generate-horizonte-lots.mjs`; o arquivo gerado é ignorado no Git. O bundle contém os dados já calculados, sem distribuir Blender ou modelos 3D para o navegador. Cache de texturas de chão com descarte LRU e teto explícito de 24 MiB (pixels RGBA), além dos caches existentes. Busca espacial de lotes e renderização somente no campo da câmera. O atlas é carregado uma única vez. A camada dinâmica de água continua independente.

Testes: 56 aprovados na suíte inteira, incluindo quatro novos casos de determinismo, ausência de interseções, vínculo com vias e consistência do atlas. Chromium headless em desktop e tela móvel emulada: abriu, zoom, arraste, seleção de lote, visitas aos quatro destinos, sem erros JS. Não é medição em celular físico. Pan próximo com cache aquecido mediu cerca de 2 ms de execução do desenho estático nesta máquina; o primeiro desenho regional é significativamente mais caro (aprox. 0,5–0,85 s nesta execução). Não equivale a FPS garantido.

## Próxima etapa

Construir o CD modular físico no lote já definido (galpão 250 × 160 m), docas, recebimento, ruas de racks, picking e conferência. Depois conectar as entidades e veículos ao grafo, criar rotas válidas, colisão, vínculo equipamentos/cargas e fluxos de estoque entre galpão e mercados. Nenhum NPC, tráfego ativo, estoque ou operação logística foi implementado na reconstrução nesta etapa. Não houve consumo de créditos Tripo.
