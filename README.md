# Distrito Horizonte · Vila do Palete

**[Abrir a operação](https://paulo968.github.io/cd-digital-3d/)**

Simulação original e fictícia de um centro de distribuição em funcionamento, executada no navegador com HTML, CSS, JavaScript e Canvas 2D/2,5D. O projeto estuda os fluxos logísticos, a liderança de turno e a visualização operacional sem reproduzir a instalação, as marcas ou os dados de uma empresa existente.

## Escopo atual

- Galpão fictício de 32.000 m²: 18 ruas, 23.040 endereços, 12 docas e 42 equipamentos.
- Recebimento, staging, armazenagem elevada, reposição do nível 1, separação, conferência, consolidação e expedição.
- Câmera imersiva dentro das ruas coordenada com o motor de simulação, visão geral e acompanhamento de máquinas.
- Controle de turno: manutenções, retenção e inspeção de qualidade, fila extraordinária de caminhões, urgências e equipe volante.
- Consulta didática por endereço ou ID de palete, histórico em memória, eventos e balanço de estoque.
- Iluminação e personagens originais estilizados; três perfis gráficos, sem HDRI nem física 3D certificada.
- Código estático sem React, Three.js, Vite ou outras dependências de execução ou compilação.

A [vila piloto](https://paulo968.github.io/cd-digital-3d/vila/) e [Goiânia Viva](https://paulo968.github.io/cd-digital-3d/goiania/) continuam acessíveis como experiências secundárias independentes. Goiânia Viva é uma experiência experimental com rotas aproximadas e geometria do OpenStreetMap quando disponível; não é uma ferramenta de navegação.

## Perfis gráficos

O seletor de qualidade no próprio mapa permite alternar entre **Leve**, **Equilibrado** (padrão) e **Cinemático**. Todos compartilham exatamente o mesmo motor e estoque; a escolha apenas limita a distância e o detalhe do desenho, a resolução da superfície e a cadência de renderização. Não reinicia o turno.

- Leve: horizonte reduzido, sombras simples, menor resolução e sem gradientes de materiais ou partículas.
- Equilibrado: oclusão aproximada, sombras suaves, textura procedural discreta do piso, relevos estilizados, fitas das caixas, rodas e detalhes de máquinas.
- Cinemático: maior distância, gradientes adicionais de metal/papelão, feixes ilustrados, partículas discretas e reflexos difusos de luz no concreto.

Os efeitos são aproximações em Canvas (não mapas de normais/rugosidade PBR, iluminação volumétrica física ou reflexo planar real). O teste automatizado verifica troca de perfis, vista invertida/geral, dia/noite, resoluções pequena/grande e ausência de alterações operacionais. Desempenho real depende do dispositivo; o modo leve é recomendado se houver engasgos.

## Turno e expedição por carga

O modo **Observador** inicia automaticamente e permite explorar, consultar WMS e acompanhar as cargas, sem acesso aos comandos de alteração do turno. **Supervisor** acrescenta criação e priorização de cargas, ondas de demanda, retirada/manutenção de equipamentos, qualidade e alocação de reforços. A troca de modo não reinicia o turno. São modos locais de interação, não autenticação/autorização de um serviço.

Cada carga tem destino fictício, 6 a 30 volumes, chegada agendada, meta de saída, prioridade, preferência de doca e identificação por volume. A portaria atribui uma doca **de expedição** livre; prioriza cargas urgentes e prazo, respeita a preferência quando indicada e, no automático, pontua a disponibilidade de volumes, equipe e máquinas do setor. Não reserva duas cargas na mesma doca e não simula transferências entre setores. O relógio é acelerado e a meta é um prazo, não horário obrigatório de partida.

A separação atribui cada volume à carga ativa; a conferência simulada ocorre após o tempo definido; a consolidação só reúne seis volumes conferidos da mesma carga. A saída ocorre após a conferência e o carregamento total. Cada volume contém quatro unidades sintéticas, cada palete seis volumes. A carga e a localização podem ser consultadas pelo palete no WMS. A fila visual externa é simbólica; a aproximação e a saída da doca são animadas, sem simular as manobras completas do pátio.

São cargas mistas de caixas, sem prescrições por SKU, nota fiscal, transportador real, integração com o mapa urbano ou controle certificado de tráfego. Todos os dados permanecem em memória e reiniciam com o turno.

## Próximas etapas

- Detalhar pedidos por SKU e unidade, composição de cargas e planejamento de capacidade.
- Evolução do picking, produtividade, alocação de equipe e eventos de turno.
- Identidade visual e desempenho em dispositivos móveis.

Esses itens são propostas futuras, não funcionalidades já concluídas.

## Histórico — 27/12/2026

O CD Digital 3D original (React, TypeScript, Three.js e Vite) foi o primeiro protótipo do projeto. Ele explorava a visualização 3D, layout, estoque, movimentação e simulações operacionais. A fase atual prioriza o novo motor e a experiência visual estilizada, com fluxos autônomos e uma implementação mais leve.

A versão original e a documentação técnica histórica estão preservadas na branch [archive/cd-digital-3d-react-2026-12-27](https://github.com/Paulo968/cd-digital-3d/tree/archive/cd-digital-3d-react-2026-12-27), no [commit anterior à migração](https://github.com/Paulo968/cd-digital-3d/commit/3e6f001444b8988e82c5133691d89cd646a1538c). O registro de imagens anterior/posterior à mudança fica no acervo privado do autor; não foi republicado no repositório.

Os endereços das experiências novas foram preservados. A página inicial agora leva diretamente ao Distrito Horizonte. O repositório continua sob o nome histórico para evitar quebrar links.

## Desenvolvimento e validação

Requisitos: Node.js 22 ou superior. Não há pacotes externos.

```sh
npm ci --no-audit --no-fund
npm run lint
npm test
npm run build
```

O build copia o conteúdo estático de `public/` para `dist/`. Para servir localmente via HTTP, se tiver Python instalado:

```sh
python3 -m http.server 8000 --directory public
```

Abra http://localhost:8000/. A publicação na branch `main` continua automatizada com GitHub Pages.

Os testes isolados simulam 20 minutos de operação da vila piloto e do distrito, verificam identidade e conservação do estoque, transformações finitas, distância entre centros de máquinas e cenários de liderança. O teste de cargas valida prioridade, janela de chegada, reserva exclusiva de doca, conferência, quantidade expedida e vínculo palete/volume. Os links locais e a sintaxe dos scripts também são verificados. A distância entre centros é um controle regressivo do cenário, não certificação de segurança.

## Limites

Todos os dados, dimensões, tempos, famílias de produto e processos são sintéticos. Este é um projeto de estudo, não um WMS de produção, treinamento certificado, simulador físico de segurança ou controlador de equipamentos. O turno fica em memória e reinicia ao recarregar.

O código não possui licença de código aberto. Sua publicação não concede automaticamente permissão para redistribuição ou trabalhos derivados.
