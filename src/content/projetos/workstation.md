---
category: Projeto pessoal · 2026
titleLead: LadyDebug
titleEmphasis: Workstation
lead: Como organizei meus projetos, relatos de trabalho e evidências de testes em um portfólio que você pode explorar por assunto.
artworkAlt: Computador retrô em pixel art com código na tela, um vaso e uma caneca rosa
primaryLabel: Visitar site ↗
primaryHref: https://kellen-xavier.github.io/ladydebug-workstation/
secondaryLabel: Ver no GitHub ↗
secondaryHref: https://github.com/kellen-xavier/ladydebug-workstation
endPrimaryLabel: ↗ Visitar o site
endMeta: Desenvolvimento front-end e automação de testes · 2026
---

## Visão geral

- Projeto: Portfólio de engenharia de software e qualidade.
- Minha atuação: Desenvolvimento front-end, conteúdo e automação de testes.
- Entrega: Site estático com publicação automatizada no GitHub Pages.
- Tecnologias: React 19, TypeScript, Bun, CSS e Playwright.

## Indicadores

- 11: páginas registradas
- 6: relatos de trabalho
- 10: arquivos de testes E2E
- 4: larguras de tela testadas pela suíte

## 01 / Contexto {#contexto}

### Como mostrar o trabalho por trás de cada entrega?

Quem chega ao meu portfólio pode querer conhecer um projeto em poucos segundos ou investigar como testei uma integração. Para atender às duas buscas, separei os projetos dos relatos de trabalho.

Em [Projetos e Estudos](./projetos-e-estudos.html), você encontra os projetos para explorar. Em [Trabalhos](./pratica.html), pode ir direto às contribuições em web, mobile, backend e Unity.

## 02 / Arquitetura {#arquitetura}

### Uma página nova começa no registro de rotas.

Concentrei o endereço, o título, a descrição e o componente de cada página em `src/pages.ts`. O script de geração usa esse registro para criar as entradas HTML e os scripts de inicialização.

Os relatos ficam em Markdown. Assim, posso revisar um texto e manter a mesma apresentação nas outras páginas que usam o componente de leitura.

#### Fluxo
- Registro: pages.ts
- Geração: generate-pages.ts
- Página: HTML + React

[Consultar o registro de páginas ↗](https://github.com/kellen-xavier/ladydebug-workstation/blob/main/src/pages.ts)

## 03 / Decisão técnica {#navegacao | Navegação}

### Um link precisa abrir o relato certo.

Um endereço com âncora pode levar até uma seção fechada. Para que o conteúdo fique visível, o hook `useHashReveal` identifica o destino, abre o elemento `details` e só então rola a página até ele.

#### Demo {#ancora}
- gatilho: Testar o link direto para o relato ↓
- titulo: Exemplo de relato · Navegação

O link abriu este painel e trouxe o conteúdo para a área de leitura. Feche o painel e teste o mesmo link novamente.

Este exemplo reproduz o comportamento de abertura implementado no portfólio.

[Ver implementação no GitHub ↗](https://github.com/kellen-xavier/ladydebug-workstation/blob/main/src/hooks/useHashReveal.ts)

## 04 / Qualidade {#qualidade}

### O que verifico antes de publicar?

A suíte separa os testes por fluxo. Para conferir se o site funciona em diferentes tamanhos de tela, os testes de navegador usam larguras de 320, 390, 768 e 1440 pixels.

#### Painéis: Verificações do projeto

##### Conteúdo e renderização [open]
Os testes com Bun verificam conteúdo, renderização e navegação. A validação também inclui análise estática com Biome e checagem dos tipos com TypeScript.

[Explorar testes ↗](https://github.com/kellen-xavier/ladydebug-workstation/tree/main/tests)

##### Jornadas no navegador
Os cenários Playwright incluem abrir relatórios, navegar por âncoras, baixar arquivos e copiar informações para a área de transferência. O comando `bun run test:browser:production` usa a versão estática gerada para publicação.

[Consultar cenários E2E ↗](https://github.com/kellen-xavier/ladydebug-workstation/tree/main/e2e)

##### Integração contínua
Em pull requests para a branch principal, o GitHub Actions executa lint, checagem de tipos, testes Bun e testes de navegador. O histórico de cada execução permite verificar o resultado real.

[Consultar execuções ↗](https://github.com/kellen-xavier/ladydebug-workstation/actions)

## 05 / Entrega {#entrega}

### Do código ao GitHub Pages.

Depois de uma alteração na branch principal, o fluxo repete as verificações e publica o conteúdo validado de `dist/`. Assim, a versão que chega ao site passou pelos testes de navegador sobre o próprio build.

[Ver fluxo de publicação ↗](https://github.com/kellen-xavier/ladydebug-workstation/blob/main/.github/workflows/pages.yml)
