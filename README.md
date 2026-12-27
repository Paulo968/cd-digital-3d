# CD Digital 3D

[![Abrir CD Digital 3D](https://img.shields.io/badge/ABRIR-CD%20DIGITAL%203D-0ea5e9?style=for-the-badge&logo=github)](https://paulo968.github.io/cd-digital-3d/)

**Acesso direto:** https://paulo968.github.io/cd-digital-3d/

Protótipo de centro de distribuição em 3D para visualização operacional, rastreabilidade, testes de layout e construção gradual de uma simulação logística realista.

> Projeto demonstrativo. Não é um WMS de produção nem um controlador certificado de equipamentos reais.

## Distrito Horizonte — ruas vivas

[Abrir o CD em modo imersivo](https://paulo968.github.io/cd-digital-3d/vila/distrito/).

A versão atual abre no interior de uma rua, com câmera em perspectiva acompanhando a retrátil, seletor das 18 ruas, ronda automática, direção inversa e câmera livre. A geometria de armazenagem e os paletes próximos são desenhados a partir dos endereços do mesmo motor de eventos. O painel mostra palete transportado, altura do garfo, etapa de movimento, próximo endereço de tarefa e ocupação; as estantes distantes usam simplificação visual. A visão geral, recebimento, separação, expedição, liderança e WMS continuam disponíveis. A cidade permanece em uma experiência independente. A iluminação é estilizada, não HDRI, e o cenário não representa uma instalação real ou um sistema certificado.

## Goiânia Viva — cidade e CD conectados

[Abrir Goiânia Viva](https://paulo968.github.io/cd-digital-3d/goiania/) · experiência autônoma, sem alterar o Distrito Horizonte original.

A cidade tem seis mercados fictícios. O mesmo motor de eventos do Distrito Horizonte processa cada expedição: uma carga de cinco paletes (120 unidades) passa pelo trânsito e só entra no estoque do destino após descarregamento. Pedidos urbanos simulados acrescentam 30 caixas à demanda prioritária de um setor e vinculam a próxima carga expedida desse setor ao destino; o abastecimento é agregado, não rastreia cada caixa por pedido. O usuário pode acompanhar os caminhões, criar pedidos, abrir o CD e retornar à cidade sem reiniciar o turno.

Renderização Canvas 2,5D, com fundo estático e camada de veículos animada. A geometria real, quando disponível, é carregada dos tiles vetoriais públicos do [OpenStreetMap](https://www.openstreetmap.org/copyright) apenas para a área visível, sem pré-carregamento. A alternativa ilustrada usa referências geográficas públicas em um desenho fictício. Rotas sobre vias visíveis são aproximadas, com corredor ilustrativo quando não há conectividade suficiente. Não é navegação, não contém instalações ou fluxos reais de empresas e não usa GPS. O relógio e a velocidade de deslocamento são acelerados. A execução é local no navegador, sem persistência de turno ao recarregar.

## Modos

### Operacional

Mantém as ferramentas de consulta, layout, estoque, movimentação, rastreabilidade e simulações dirigidas já existentes.

#### Reabastecimento do picking

No menu **Operacional → Reabastecimento**, selecione um endereço abaixo do mínimo. Os botões de localização mostram o picking e a reserva no 3D. Revise a quantidade, informe o operador e confirme a transferência para atualizar os dois saldos e registrar o evento em **Rastreabilidade**.

No cenário sintético, o endereço A-01-01 começa com 8 unidades, mínimo de 16 e máximo de 40. A reserva A-01-02 tem 48 unidades compatíveis. Ao confirmar a sugestão de 32 unidades, o picking termina com 40 e a reserva com 16. Há também exemplos de ruptura e de falta de reserva.

O planejamento usa uma origem por sugestão. Prioriza o picking com menor cobertura do mínimo, limita a quantidade ao saldo disponível e evita alocar as mesmas unidades para dois destinos. Um picking ocupado aceita o mesmo SKU, lote e validade. Para picking vazio, o SKU fixo orienta a busca e a ordem de validade prioriza a data conhecida mais próxima. O cálculo exclui bloqueios, divergências e lotes vencidos na data mostrada no painel. O cenário demonstrativo usa uma data fixa para permitir repetir o exercício.

Os limites podem ser configurados por endereço ou importados como colunas opcionais no CSV: `sku_picking`, `minimo_picking` e `maximo_picking`. Use saldos em unidades e converta caixas com o fator do material antes de importar. Cadastros anteriores continuam disponíveis. A referência para o gatilho abaixo do mínimo é o [reabastecimento planejado descrito pela SAP](https://learning.sap.com/courses/processes-in-sap-s-4hana-ewm/applying-replenishment-methods).

### Vila do Palete — operação viva

[Abrir a simulação fictícia](https://paulo968.github.io/cd-digital-3d/vila/) · interface independente do modo Operacional e Realista V2.

A Vila do Palete é um ambiente isométrico 2,5D original, executado em Canvas no navegador, sem vídeo, dados de empresas reais, imagens de instalações ou dependência de serviços externos. O centro de distribuição, famílias de produtos e equipe são fictícios.

- Frontal de entrada: retirada e depósito de paletes, com saída de ré da carroceria.
- Transpaleteira elétrica: transporte horizontal entre staging e entrega à retrátil.
- Retrátil: armazenagem em altura e reposição do nível 1 quando esvaziado.
- Separação por demanda, conferência didática, consolidação de caixas e carregamento pela frontal de saída.
- Giro e elevação interpolados; reservas de áreas de entrega e endereços; rastreamento de identidade e quantidade dos paletes.
- Controle de turno, velocidade, onda de pedidos extra, pausa, reinício, zoom, câmera de acompanhamento e trajetos.

O motor utiliza rotas dedicadas e regras sintéticas; não reproduz dimensões, produtividade, sistemas, protocolos de segurança ou layout de uma empresa. A reposição demonstra palete inteiro no endereço vazio, não se confunde com a política de mínimo/máximo do modo Operacional. Não é WMS, treinamento certificado, nem simulação física de colisões. Elementos decorativos fora do fluxo são cenográficos.

Verificação isolada (sem instalar dependências): `node scripts/verify-vila.mjs`. O teste simula 30.000 passos fixos (20 minutos), verifica conservação de unidades e IDs únicos a cada passo, elevação, fluxo completo e distância mínima entre centros das máquinas no cenário. A distância entre centros é controle regressivo, não certificação de segurança.

### Realista V2

É um ambiente independente do operacional. Nesta fase contém somente a primeira célula de recebimento:

- um caminhão com seis pallets;
- uma empilhadeira RX 20-20;
- entrada reta na carroceria;
- retirada de um pallet por vez;
- saída de ré antes de qualquer giro;
- depósito no staging;
- saída do caminhão vazio;
- intervalo de um segundo;
- chegada automática do próximo caminhão;
- ciclo contínuo.

## Staging preparado para a próxima fase

Os seis pallets são organizados em um bloco compacto de **duas colunas por três fileiras**, no canto direito da área de recebimento.

A ordem de depósito começa no fundo e termina na fileira mais próxima. Isso evita que a RX20 precise atravessar pallets já posicionados.

Ao lado do bloco existe uma faixa reservada para a futura transpaleteira, com:

- entrada independente;
- largura livre de circulação;
- área de alinhamento;
- espaço de manobra;
- acesso às três fileiras do staging.

## Validação local

```bash
npm ci
npm run lint
npm run test
npm run build
```

A `main` publica automaticamente a aplicação no GitHub Pages.

## Documentação técnica

- [`docs/auditoria-tecnica-negocio-v0.4.md`](docs/auditoria-tecnica-negocio-v0.4.md)
- [`docs/modo-realista-animado.md`](docs/modo-realista-animado.md)
- [`docs/central-operacional-viva.md`](docs/central-operacional-viva.md)
- [`docs/fluxo-industrial-realista.md`](docs/fluxo-industrial-realista.md)

## Vila do Palete — Distrito Horizonte

[Explorar Distrito Horizonte](https://paulo968.github.io/cd-digital-3d/vila/distrito/)

Expansão fictícia independente da vila piloto. O galpão sintético tem 250 × 128 m, 18 ruas, 80 módulos por face e 8 níveis (23.040 endereços), distribuídos em seis setores, com 12 docas e 42 máquinas. Os números são escolhas de projeto, não informações de uma instalação existente.

O motor mantém identidade de paletes, estoque por endereço, demanda e transferência de carga entre recebimento, staging, armazenamento, reposição N1, separação, conferência, consolidação e expedição. A câmera reduz o detalhe visual à distância; ao acompanhar uma retrátil, aplica um recorte às estantes em primeiro plano. A iluminação dia/noite é estilizada, sem HDRI. Cargas e tempos são simplificados para aprendizagem, sem validação de engenharia ou integração com um WMS real.

**Referências públicas de escala e processo** (não foram reproduzidos plantas, marcas, personagens ou ativos):
- [IFSP: relato de visita ao CD em Registro, 30.000 m² e capacidade para 24.000 paletes](https://rgt.ifsp.edu.br/portal/index.php/acessibilidade/11-artigos-logistica/26-alunos-do-campus-registro-visitam-unidade-do-boticario).
- [SSI Schäfer: Natura, CD São Paulo, 26.000 m² e fluxo de separação/conferência](https://www.ssi-schaefer.com/pt-br/tendencias-insights/cases-de-sucesso/natura-cd-sao-paulo).
- [Interroll: caso Dafiti, 65.000 m² e transportadores](https://www.interroll.com/references/details/dafiti).

Teste reprodutível, sem dependências adicionais: `node scripts/verify-distrito.mjs`. Exercita 20 minutos de simulação, avalia balanço e identidade de estoque, transformações finitas, distância entre centros das máquinas e passagem pelos seis setores. Não equivale a teste físico de segurança.

### Sala de controle — modo de liderança

A mesma URL do Distrito Horizonte passa a oferecer dois modos visuais, **Cor viva** e **Industrial**. O galpão tem estantes e etiquetas aprimoradas, portaria, áreas de fila e circulação externas. A geometria permanece em projeção isométrica Canvas; não utiliza HDRI, física 3D ou validação de segurança.

- **Retirada de retrátil:** a máquina conclui a tarefa, deixa de receber novas, e permanece parada até manutenção fictícia de 30 s de simulação.
- **Qualidade:** retenção de palete de reserva identificado (sem alterar quantidade), indisponível para reposição. Inspeção fictícia de 35 s e aprovação explícita do parecer são necessárias para liberar. Não imita transações de nenhum WMS real.
- **Portaria e urgência:** fila extraordinária de 3 caminhões e onda de 36 caixas urgentes para o setor. A fila é atendida conforme docas ficam disponíveis; os ícones de espera representam a fila, não manobras físicas.
- **Equipe:** dois operadores volantes compartilhados, efeito na cadência de picking, pausa e retomada por setor.
- **WMS de aprendizagem:** consulta por endereço (ex. `R02-A-080-N1`) ou ID de palete, status, saldo, lote sintético, últimos movimentos e localização da posição. Rastreabilidade em memória durante o turno, sem banco de dados ou integração externa.

O teste `node scripts/verify-distrito.mjs` agora também exercita o ciclo de retirada/retorno, impedimento de liberação antecipada de qualidade, restrição da equipe volante, atendimento da fila, prioridade, pausa/retomada, busca de paletes por endereço/ID e invariantes de estoque. Os indicadores são de um cenário fictício, não benchmarks reais.

## Licenciamento

O repositório ainda não possui licença de código aberto. A publicação do código não concede automaticamente permissão para copiar, redistribuir ou criar trabalhos derivados.
