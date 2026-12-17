import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";

const result = await build({
  entryPoints: ["src/services/reflectiveGuidanceService.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  write: false,
});

const { generateReflectiveGuidance } = await import(
  "data:text/javascript;base64," +
  Buffer.from(result.outputFiles[0].text).toString("base64")
);

const challenges = [
  {
    id: "test-gov",
    title: "Responsabilidade organizacional",
    description: "A organização apresenta dificuldades de governança e definição de responsabilidades.",
    requiredArea: "Governança do Conhecimento",
  },
  {
    id: "test-gc",
    title: "Projetos repetem os mesmos erros",
    description: "Experiências anteriores não são recuperadas e geram retrabalho.",
    requiredArea: "Gestão do Conhecimento",
  },
  {
    id: "test-ei",
    title: "Sistemas fragmentados",
    description: "Os sistemas apresentam dificuldades de integração e interoperabilidade.",
    requiredArea: "Engenharia da Integração",
  },
  {
    id: "test-ucr",
    title: "Aprendizagem organizacional",
    description: "Os profissionais apresentam dificuldades de aprendizagem e desenvolvimento de competências.",
    requiredArea: "Universidade Corporativa em Rede",
  },
];

for (const challenge of challenges) {
  for (const points of [0, 5, 10]) {
    test(`${challenge.requiredArea}: ${points} pontos`, () => {
      const guidance = generateReflectiveGuidance({
        challenge,
        points,
        evaluationSucceeded: true,
      });

      if (points === 10) {
        assert.equal(guidance, null);
      } else {
        assert.equal(typeof guidance, "string");
        assert.ok(guidance.trim().length > 0);
        assert.ok(guidance.includes("?"));
      }
    });
  }
}

for (const challenge of challenges) {
  test(`${challenge.requiredArea}: falha de avaliação`, () => {
    assert.equal(
      generateReflectiveGuidance({
        challenge,
        points: 0,
        evaluationSucceeded: false,
      }),
      null
    );
  });
}
