---
category: Comunicação assíncrona · 2026
titleLead: LadyDebug
titleEmphasis: Bot Planner
lead: Um bot para Discord que registra notas, tarefas, links e pull requests ao longo do dia e gera um relatório consolidado ao final do expediente.
artworkAlt: Ilustração do robô LadyDebug Bot Planner
primaryLabel: Ver no GitHub ↗
primaryHref: https://github.com/kellen-xavier/ladydebug-bot-planner
endPrimaryLabel: ↗ Ver repositório no GitHub
endMeta: Engenharia de software e Testes · 2026
---

## Visão geral

- Projeto: Assistente de comunicação assíncrona e resumo diário.
- Minha atuação: Arquitetura, implementação em Python e testes.
- Entrega: Bot para Discord com persistência em SQLite e relatórios.
- Tecnologias: Python, SQLite, pytest e Ports & Adapters.

## 01 / Contexto {#contexto}

### Como registrar o trabalho sem quebrar o foco?

Em rotinas assíncronas, notas rápidas, links de documentação e pull requests ficam espalhados entre abas e mensagens. O projeto nasceu para centralizar esses registros curtos durante o dia e gerar um resumo estruturado no fim do expediente.

## 02 / Arquitetura {#arquitetura}

### Núcleo desacoplado com Ports & Adapters.

Separei as regras de registro e geração de relatório dos adaptadores de mensagem e banco de dados. Assim, o fluxo principal não depende diretamente da API do Discord e permite evoluir o mesmo domínio para outras plataformas, como o Slack.

#### Fluxo
- Entrada: Comandos no Discord
- Domínio: Serviços e portas
- Persistência: SQLite + relatório

## 03 / Qualidade {#qualidade}

### Testes automatizados sobre regras e persistência.

A suíte em `pytest` valida o ciclo completo de registro de notas, tarefas, links e formatação do relatório diário sem depender de chamadas externas ao Discord.

[Explorar código no GitHub ↗](https://github.com/kellen-xavier/ladydebug-bot-planner)
