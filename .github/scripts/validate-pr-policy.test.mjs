import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { summarizePullRequestSize, validatePullRequestDescription } from "./validate-pr-policy.mjs";

const section = (...lines) => lines.join("\n");
const validBody = [
  section("## Issue vinculada", "Closes #24", "## Objetivo", "Validar automaticamente a política de pull requests."),
  section("## Escopo", "- Incluído: validação de descrição e diff.", "- Fora do escopo: deploy."),
  section("## Critérios de aceitação e cenários cobertos", "O fluxo rejeita descrições incompletas e reporta o tamanho."),
  section("## Validações", "- Comandos executados e resultados observados: `node --test` passou.", "- Validações não executadas e motivo: nenhuma."),
  section("## Risco, release e rollback", "- Risco: LOW", "- Justificativa, superfícies afetadas, impacto possível e reversibilidade: validação sem deploy.", "- Release necessária ou motivo para não se aplicar: não se aplica.", "- Estratégia de rollback ou motivo para não se aplicar: reverter o workflow."),
  section("## Instruções de revisão", "Conferir casos válidos e inválidos e revisar as permissões do workflow."),
  section("## Checklist", "- [x] Cenários relevantes cobertos."),
].join("\n");

const validate = (body = validBody, additions = 1, deletions = 1) => validatePullRequestDescription({ body, additions, deletions });

test("accepts a complete description when additions plus deletions equal 300", () =>
  assert.deepEqual(validate(validBody, 150, 150), []));
test("does not reject a complete description based on diff size", () =>
  assert.deepEqual(validate(validBody, 1000, 781), []));

const change = (filename, additions, deletions = 0, extra = {}) => ({ filename, additions, deletions, ...extra });

test("counts 1,781 documentation lines without a review warning", async () => {
  const totals = await summarizePullRequestSize({ changed_files: 1, additions: 1781, deletions: 0 },
    async () => [change("docs/PRD.md", 1781)]);
  assert.deepEqual(totals, { documentation: 1781, other: 0, reviewWarning: false });
});

test("warns above 300 lines outside documentation, never at exactly 300", async () => {
  for (const n of [300, 301]) {
    const totals = await summarizePullRequestSize({ changed_files: 3, additions: 750 + n, deletions: 2 },
      async () => [change("README.md", 750, 2), change("src/App.java", n - 1), change("docs/example.js", 1)]);
    assert.deepEqual(totals, { documentation: 752, other: n, reviewWarning: n > 300 });
  }
});

test("counts a rename from code to Markdown as non-documentation", async () => {
  const totals = await summarizePullRequestSize({ changed_files: 1, additions: 10, deletions: 1 },
    async () => [change("docs/example.md", 10, 1, { status: "renamed", previous_filename: "src/example.js" })]);
  assert.deepEqual(totals, { documentation: 0, other: 11, reviewWarning: false });
});

test("reads every page and declines to report partial statistics", async () => {
  const first = Array.from({ length: 100 }, (_, i) => change(`file-${i}.md`, 1));
  const meta = { changed_files: 101, additions: 101, deletions: 0 };
  const called = [];
  const totals = await summarizePullRequestSize(meta, async (page, perPage) => {
    called.push([page, perPage]);
    return page === 1 ? first : [change("src/last.js", 1)];
  });
  assert.deepEqual(called, [[1, 100], [2, 100]]);
  assert.deepEqual(totals, { documentation: 100, other: 1, reviewWarning: false });
  assert.equal(await summarizePullRequestSize(meta, async () => first), null);
  assert.equal(await summarizePullRequestSize({ ...meta, changed_files: 3001 }, async () => assert.fail()), null);
});
test("rejects a missing required section", () =>
  assert.ok(validate(validBody.replace("## Objetivo\nValidar automaticamente a política de pull requests.\n", ""))
    .includes("missing_section")));
test("ignores policy-looking headings inside fenced code blocks", () => {
  assert.ok(validate(`\`\`\`md\n${validBody}\n\`\`\``).includes("missing_section"));
});

const requiredFieldExamples = [
  ["- Incluído: validação de descrição e diff.", "- Incluído:"],
  ["- Fora do escopo: deploy.", "- Fora do escopo:"],
  ["- Comandos executados e resultados observados: `node --test` passou.", "- Comandos executados e resultados observados:"],
  ["- Validações não executadas e motivo: nenhuma.", "- Validações não executadas e motivo:"],
  ["- Justificativa, superfícies afetadas, impacto possível e reversibilidade: validação sem deploy.", "- Justificativa, superfícies afetadas, impacto possível e reversibilidade:"],
  ["- Release necessária ou motivo para não se aplicar: não se aplica.", "- Release necessária ou motivo para não se aplicar:"],
  ["- Estratégia de rollback ou motivo para não se aplicar: reverter o workflow.", "- Estratégia de rollback ou motivo para não se aplicar:"],
];

test("rejects empty required fields and template-only placeholders", () => {
  for (const [filled, empty] of requiredFieldExamples) {
    assert.ok(validate(validBody.replace(filled, empty)).includes("empty_field"));
  }
  assert.ok(validate(validBody.replace("Validar automaticamente a política de pull requests.", "<!-- preencher -->"))
    .includes("empty_section"));
});

test("rejects a missing linked issue", () =>
  assert.ok(validate(validBody.replace("Closes #24", "    Closes #24")).includes("missing_issue")));
test("rejects invalid, duplicate, or indented risk declarations", () => {
  const riskCases = ["- Risco: urgent", "- Risco: LOW\n- Risco: urgent", "    - Risco: LOW"];
  for (const risk of riskCases) {
    assert.ok(validate(validBody.replace("- Risco: LOW", risk)).includes("invalid_risk"));
  }
});
test("fails closed when body or diff statistics are missing", () => {
  assert.deepEqual(validate("", 1, 1), ["missing_body"]);
  assert.ok(validate(validBody, null, 0).includes("diff_stats_missing"));
});
test("treats shell-like text in the description as ordinary content", () => {
  const payload = "$(touch SHOULD_NOT_RUN)";
  const body = validBody.replace("política de pull requests.", `política de pull requests. ${payload}`);
  assert.deepEqual(validate(body), []);
});
test("keeps GitHub expressions out of shell commands", () => {
  const workflow = readFileSync(new URL("../workflows/pr-policy.yml", import.meta.url), "utf8");
  assert.doesNotMatch(workflow, /^\s*(?:pull_request_target\s*:|run:\s*[|>]|[A-Za-z0-9_-]+:\s*write(?:-all)?\s*$)|^\s*run:[^\r\n]*\$\{\{/mi);
});
