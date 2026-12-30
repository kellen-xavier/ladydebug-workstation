# Testing

## Tests

Como padrão neste projeto use a ferramenta oficial do [bun Test runner](https://bun.com/docs/test)
[Writing tests](https://bun.com/docs/test/writing-tests)

## O que é TDD

TDD (Test-Driven Development — Desenvolvimento Orientado por Testes) é uma prática de engenharia de software em que você escreve testes automatizados antes do código de produção, refinando a implementação em ciclos curtos e iterativos. Popularizada por Kent Beck no contexto do Extreme Programming (XP), a ideia central é usar o teste como guia de design para forçar APIs mais claras, baixo acoplamento e feedback rápido. Você pode conferir detalhes adicionais no guia de TDD da IBM.

## Rules

- Passa nos testes
- Revele a intenção do teste
- Proíbido duplicação de código
- Menos elementos
- Não use variáveis Globais
- Para este projeto use [Test Drive Development](https://martinfowler.com/bliki/TestDrivenDevelopment.html)

Padrão: TypeScript

[Referencia Beck Design Rules](https://martinfowler.com/bliki/BeckDesignRules.html)

### NUNCA FAZER NO PROJETO

- **Nunca escrever a implementação antes dos testes (proibido Code-First / Test-After):** quando TDD for exigido, escreva primeiro um pequeno teste que falhe (RED), implemente apenas o mínimo para passar (GREEN) e então refatore (REFACTOR). O teste deve guiar a modelagem do sistema — nunca ser escrito depois para apenas cobrir código pronto.
- **Nunca criar arquivos/funções monolíticas com alta complexidade cognitiva:** não concentrar parsing, validação de contrato, roteamento por regex, resolução de defaults e montagem de dados de UI em um único arquivo ou função extensa.
- **Nunca acoplar funções puras a constantes/singletons globais com I/O no import:** não usar valores padrão globais carregados de arquivos do projeto (como `copy = GLOBAL_COPY` lido de `.md` no top-level). Receba dependências explicitamente por parâmetro para manter testes determinísticos e isolados.
- **Nunca mutar acumuladores compartilhados por efeito colateral (`void`):** evitar funções como `applySection(acc, ...)` com 5+ parâmetros que modificam objetos externos por referência. Prefira transformações puras que retornam novos valores previsíveis.
- **Nunca usar cadeias longas de `if` com regexes hardcoded e fallback silencioso:** encadear várias regexes de texto dentro de uma única função privada sem tabela declarativa ou validação explícita faz com que erros de digitação caiam silenciosamente em ramos incorretos e dificulta testes independentes.
- **Nunca misturar taxas de mudança e responsabilidades diferentes no mesmo módulo:** um parser de conteúdo não deve conhecer tipos de arte visual, navegação (`backHref`, `next`) ou estrutura de componentes de UI (fan-out excessivo e acoplamento entre camadas).
- **Nunca inflar contratos/objetos com dezenas de propriedades misturando domínio e apresentação:** mantenha o menor número de elementos possível (Beck Design Rules), separando dados extraídos do documento de configurações de navegação/exibição.
- **Nunca validar em runtime sem estreitar o tipo (gerando `?? ""` morto):** funções `assert...(): void` seguidas de fallbacks inatingíveis (`meta.field ?? ""`) mascaram o contrato real e criam ramificações impossíveis de exercitar em testes.
- **Nunca reimplementar parsing ad-hoc duplicando utilitários já existentes no projeto:** antes de escrever splits/regexes manuais de Markdown, reutilize os parsers compartilhados do repositório.
- **Nunca escrever "super-testes" monolíticos que validam dezenas de cenários em um único `it`:** cada teste deve validar uma única intenção com falha independente, cobrindo também condições de erro campo a campo com `it.each`.

---

### TDD Rules

1. RED: Escrever um pequeno teste que não funcione e que talvez nem mesmo compile inicialmente
2. GREEN: Fazer rapidamente o teste funcionar, mesmo cometendo algum pecado necessário no processo (make it work, make it right, make it fast).
3: REFACTOR: Eliminar todas as duplicatas criadas apenas para que o teste funcione.

VERMELHO, VERDE, REFACTOR. O mantra do TDD.

• Começar de forma simples
• Escrever testes automatizados
• Refatorar para adicionar uma decisão de projeto por vez

[Referencias sobre Test Drive Development](https://martinfowler.com/bliki/TestDrivenDevelopment.html)

---

## 1. Ferramentas

## 2. Organização de Diretórios

## Configurações

### ESLint

Use o [ESLint no projeto](https://eslint.org/docs/latest/use/getting-started)

Use [Custom rules](https://eslint.org/docs/latest/extend/custom-rules) para que não seja ignorada algum conceito importante aqui.

---

## Best Practices

### Variáveis Globais

Não aplique neste projeto variáveis globais. Motivo, evitar problemas de arquitetura no projeto.

Lsita de problemas ao usar:

- Acoplamento oculto. Duas partes do sistema ficam acopladas sempre que uma mudança em uma exige mudança na outra; variáveis globais criam dependências invisíveis entre módulos distantes.

-Dificuldade de comunicação e leitura. Uma boa variável deve comunicar claramente seu propósito, tipo e tempo de vida (lifetime); variáveis globais possuem tempo de vida indefinido, dificultando o rastreamento de quem as modifica.

- Complexidade nos testes (TDD). No desenvolvimento guiado por testes, testes isolados dependem de estados previsíveis e fáceis de configurar; estado global mutável faz com que um teste interfira no resultado de outro.

- Mistura de taxas de mudança. Beck enfatiza que não se deve agrupar elementos que mudam em ritmos diferentes, algo que frequentemente ocorre quando dados globais acumulam responsabilidades distintas.

[Best Practices Bun](https://bun.com/docs/test/writing-tests#best-practices)

- Use Descriptive Test Names

```ts
// Good
test("should calculate total price including tax for multiple items", () => {
  // test implementation
});

// Avoid
test("price calculation", () => {
  // test implementation
});
```

- Group Related Tests

```ts
describe("User authentication", () => {
  describe("with valid credentials", () => {
    test("should return user data", () => {
      // test implementation
    });

    test("should set authentication token", () => {
      // test implementation
    });
  });

  describe("with invalid credentials", () => {
    test("should throw authentication error", () => {
      // test implementation
    });
  });
});
```

- Test Error Conditions

```ts
test("should throw error for invalid input", () => {
  expect(() => {
    validateEmail("not-an-email");
  }).toThrow("Invalid email format");
});

test("should handle async errors", async () => {
  await expect(async () => {
    await fetchUser("invalid-id");
  }).rejects.toThrow("User not found");
});
```

- Use Setup and Teardown

```ts
import { beforeEach, afterEach, test } from "bun:test";

let testUser;

beforeEach(() => {
  testUser = createTestUser();
});

afterEach(() => {
  cleanupTestUser(testUser);
});

test("should update user profile", () => {
  // Use testUser in test
});
```

---

### Alternativas e Padrões Recomendados

Estruturar os dados de acordo com sua real necessidade de compartilhamento

| Situação | Padrão de Kent Beck | Como aplicar |
| --- | --- | --- |
| **Valor fixo e imutável** | **Constant** (Constante) | Se o valor nunca muda durante a execução, declare-o explicitamente como constante com um nome que revele sua intenção. |
| **Dado necessário em várias chamadas** | **Parameter / Parameter Object** | Passe o dado explicitamente como argumento entre os métodos. Se houver muitos parâmetros circulando juntos, agrupe-os em um objeto. |
| **Compartilhamento dentro de uma hierarquia** | **Common State / Variable State** | Mantenha o estado encapsulado como atributo (`Field`) na classe que realmente é dona daquele comportamento, em vez de expô-lo globalmente. |
| **Estado temporário de execução** | **Extrinsic State** | Associe informações temporárias externamente (como em um mapa/dicionário indexado pelo objeto) apenas durante o contexto específico em que são necessárias. |
| **Acesso ao estado interno** | **Indirect Access** | Mesmo dentro da própria classe, evite acessar atributos diretamente por toda parte; centralize a leitura e escrita em métodos dedicados para facilitar futuras refatorações. |

De acordo com as Quatro Regras do Design Simples de Beck (Four Rules of Simple Design), o código deve revelar a intenção e ter o menor número possível de elementos interconectados. Se você sentir necessidade de criar uma variável global, trate isso como um code smell (sinal de alerta) indicando que falta criar um objeto específico para assumir a responsabilidade por aquele estado e pelas operações ligadas a ele.

---

### Testes unitários

- **Padrão AAA (Arrange, Act, Assert)** em todos os testes:

  ```ts
  it('formata um valor decimal em reais brasileiros', () => {
    // Arrange
    const value = 11.5

    // Act
    const result = formatBRL(value)

    // Assert
    expect(result).toMatch(/^R\$\s11,50$/)
  })
  ```

- **Separação por símbolo exportado**: um bloco `describe` para cada função/constante exportada.
- **Parametrização**: usar `it.each` para matrizes de entrada/saída (ex.: construção de URLs em `routeHref`).
- **Falha independente**: cada `it` valida um comportamento específico, facilitando identificar exatamente o que quebrou.
- **Nomenclatura simples e direta** em português.
- **Zero falsos positivos**: evitar asserções frouxas (como `> 0` quando o valor exato ou invariante real é conhecido). Qualidade prevalece sobre quantidade.

---

### Testes de integração

### Testes E2E

- **Determinismo offline**: toda requisição externa (`https://**/*`) é interceptada em `tests/support/browser.ts` e respondida com um SVG local, sem depender de rede ou mídia externa.
- **Guardas automáticos de regressão**: qualquer teste E2E falha imediatamente se ocorrer:
  - exceção não tratada no navegador (`pageerror`);
  - alerta/confirmação nativa inesperada (`window.alert` / `window.confirm` / `window.prompt`);
  - resposta HTTP `>= 400` no servidor local.
- **Servidor isolado**: o Playwright sobe `yarn exec astro preview --host 127.0.0.1 --port 4411 --ignore-lock` com `reuseExistingServer: false`, evitando conflito com instâncias de desenvolvimento ou cache de outro `PAGES_BASE_PATH`.

---

## Referencias

[references bun test](https://bun.com/reference/bun/test)
