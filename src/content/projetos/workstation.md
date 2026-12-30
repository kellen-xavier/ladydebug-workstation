---
template: website
category: Portfólio pessoal · 2026
titleLead: LadyDebug
titleEmphasis: Workstation
lead: Um espaço para explorar meus projetos e conhecer minha prática em engenharia de software e qualidade.
liveUrl: https://kellen-xavier.github.io/ladydebug-workstation/
liveLabel: ↗ Visitar o site
endMeta: Desenvolvimento front-end e automação de testes · 2026
scopeLabel: Escopo do site
scopeHeading: O projeto em números.
processLabel: Processo
processHeading: Da estrutura à entrega.
breakPhrase: Da interface ao comportamento.
rolesHeading: Minha atuação
timelineHeading: Linha do tempo · 2026
---

## Capa

![Ilustração em pixel art da LadyDebug Workstation](../../assets/workstation-pixel.webp)

## Visão geral

- Projeto: Portfólio de Kellen Xavier
- Atuação: Design, desenvolvimento e testes
- Entrega: Site estático no GitHub Pages
- Tecnologias: React, TypeScript, Bun e Playwright

## Escopo

- 10 | Páginas | no registro de rotas
- 6 | Relatos | de trabalho
- 10 | Arquivos | de testes de interface
- 4 | Larguras de tela | na suíte de navegador

## Demonstração

- desktop: ![Home no desktop com apresentação à esquerda e fotografia à direita](../../assets/cases/workstation/home-desktop.jpg)
- mobile: ![Home no celular com a apresentação antes da fotografia](../../assets/cases/workstation/home-mobile.jpg)

## Introdução

Quando alguém abre meu portfólio, pode estar procurando um projeto para conhecer ou uma decisão técnica para avaliar.

Organizei a navegação para que *cada pessoa escolha até onde quer se aprofundar.*

## 01 / Contexto {#contexto}

### O que eu fiz? | Como eu fiz?

#### Coluna: Para conhecer as entregas

Em Projetos e Estudos, reuni interfaces, ferramentas e experimentos. A imagem ajuda a reconhecer o produto e a descrição explica qual problema ele resolve.

- link: Explorar as telas ↓ | #projetos

#### Coluna: Para entender as decisões

Em Trabalhos, descrevo minhas contribuições em aplicações web, mobile e backend. Cada relato dá contexto ao código, aos testes e às escolhas de implementação.

- link: Ler os relatos ↗ | ./projetos-e-estudos.html#web

## 02 / O desafio {#desafio | Desafio}

### Como mostrar o trabalho | por trás de cada tela?

Uma lista de tecnologias diz quais ferramentas usei. Para explicar minha contribuição, escolhi mostrar o problema que encontrei, a mudança que fiz e a forma de verificar o resultado.

> Um clique repetido pode gerar dois cadastros. Como evitar o segundo envio enquanto o primeiro ainda está em andamento?

Esse é um dos casos que apresento em Engenharia de software. A interface mostra o relato. Para avaliar a solução, é preciso acompanhar as requisições do formulário.

## 03 / Engenharia e qualidade {#qualidade | Verificação}

### O que a tela mostra. | O que o teste verifica.

#### Subtítulo: Verificações de navegação

Para conferir o caminho entre a Home e um projeto, observo três pontos. A rota precisa levar à página certa, o teclado precisa alcançar os links e a leitura precisa manter a ordem em telas menores.

#### Cartão: Registro de páginas ↗

- destino: <https://github.com/kellen-xavier/ladydebug-workstation/blob/main/src/pages.ts>

Cada página reúne endereço, título, descrição e componente em um registro. Na geração do site, esses dados definem as entradas HTML. O primeiro passo é comparar o destino do link com a rota registrada.

#### Cartão: Navegação por teclado ↗

- destino: <https://github.com/kellen-xavier/ladydebug-workstation/tree/main/e2e>

Partindo da Home, use Tab para chegar a Projetos e Enter para abrir a página. Percorra os cartões, abra um trabalho e volte. Confira em qual elemento o foco reaparece.

#### Cartão: Ordem de leitura em telas menores ↓

- destino: #projetos

Em 1440 px, os três destaques ficam lado a lado. Em 390 px, formam uma coluna. As capturas mostram a ordem visual. Para conferir a ordem do teclado, percorra os mesmos links nas duas larguras.

## 04 / Protótipos {#projetos | Protótipos}

### Dois formatos. | O mesmo percurso.

#### Comparação: Projetos e estudos [wide]

LadyDebug Workstation abre a lista nas duas versões. No celular, o segundo projeto começa logo abaixo do primeiro. Selecione uma captura para ampliar.

- ![Projetos em três colunas acima do arquivo completo](../../assets/cases/workstation/projects-desktop.jpg "Desktop · 1440 × 920 px")
- ![Primeiro cartão do arquivo em uma coluna no celular](../../assets/cases/workstation/projects-mobile.jpg "Celular · 390 × 844 px")

#### Comparação: Da especialidade ao caso concreto [equal]

Na Home, cada área começa com o tema e as tecnologias. A segunda captura mostra onde o exemplo de cadastro duplicado aparece dentro de Engenharia de software.

- ![Três áreas de atuação recolhidas](../../assets/cases/workstation/focus-closed.jpg "Visão geral das três áreas")
- ![Painel de engenharia aberto com relato sobre envios duplicados](../../assets/cases/workstation/focus-open.jpg "Exemplo de validação de formulário")

Nota: As imagens são do protótipo da Home. A versão publicada pode apresentar diferenças.

## 05 / Entrega {#entrega | Entrega}

### Depois dos projetos, | minha trajetória.

O percurso termina com uma apresentação curta e uma foto. Quem quiser conhecer minha formação e experiência pode seguir pelo botão Trajetória completa.

![Seção Sobre com resumo profissional, foto e botão Trajetória completa](../../assets/cases/workstation/about-desktop.jpg "Sobre · 1300 × 820 px")

## Minha atuação

- Organização do conteúdo: Separei os projetos dos relatos técnicos para facilitar a consulta por assunto.
- Design de interface: Defini a hierarquia dos cartões e a disposição das telas no desktop e no celular.
- Desenvolvimento front-end: Organizei as páginas em React e TypeScript e os relatos em Markdown.
- Automação de testes: Estruturei cenários de navegação e responsividade com Playwright.
- Publicação: Integrei as verificações ao fluxo de publicação no GitHub Pages.

## Linha do tempo

- 2026-11-07 | 07 nov | Relato sobre o trabalho em backend. | <https://github.com/kellen-xavier/ladydebug-workstation/commit/fee757b6701ec7ad237d2df0928712cfc4297e35>
- 2026-11-12 | 12 nov | Navegação do setup e retorno ao topo. | <https://github.com/kellen-xavier/ladydebug-workstation/commit/4e4f6be04784c48b5c585dc9e0f6da71217d3f87>
- 2026-11-14 | 14 nov | Reorganização dos menus do portfólio. | <https://github.com/kellen-xavier/ladydebug-workstation/commit/59f86e5e2d4561f8d1f91e2052767bb89c73ae60>
- 2026-11-18 | 18 nov | Ajustes de responsividade para celular. | <https://github.com/kellen-xavier/ladydebug-workstation/commit/50400ee2252c14e896f5cd5c00b7a1c7a0167858>
- 2026-11-19 | 19 nov | Efeitos visuais na interface. | <https://github.com/kellen-xavier/ladydebug-workstation/commit/3e042445e443f62ef9f5328263fec94b6f36702b>
- 2026-11-22 | 22 nov | Apresentação do fluxo de trabalho em equipe. | <https://github.com/kellen-xavier/ladydebug-workstation/commit/8fddf84ac043bf760fb0d69480e079edd0263051>
- 2026-12-01 | 01 dez | Otimização das páginas. | <https://github.com/kellen-xavier/ladydebug-workstation/commit/8dbb4857629eb6a26601c545e6a3b00ce6141f4e>
