import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const result = await build({
  entryPoints: ['src/services/nexusRankingService.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});

const ranking = await import(
  'data:text/javascript;base64,' +
  Buffer.from(result.outputFiles[0].text).toString('base64')
);

const operations = [
  [
    'create_session',
    () => ranking.createRankingSession(['Participante Teste'])
  ],
  [
    'start_round',
    () => ranking.startRankingRound(
      'token-teste',
      'Gestão do Conhecimento'
    )
  ],
  [
    'start_selected_round',
    () => ranking.startSelectedRankingRound(
      'token-teste',
      'Gestão do Conhecimento',
      'Desafio experimental',
      'Descrição experimental'
    )
  ],
  [
    'finalize_round',
    () => ranking.finalizeRankingRound(
      'token-teste',
      'rodada-teste',
      'Proposta experimental'
    )
  ]
];

for (const [name, operation] of operations) {
  test(`Ranking experimental bloqueia ${name}`, async () => {
    const originalFetch = globalThis.fetch;
    let requests = 0;

    globalThis.fetch = async () => {
      requests++;
      throw new Error('Requisição externa proibida no teste.');
    };

    try {
      await assert.rejects(
        operation,
        /Ranking desativado no ambiente experimental/
      );
      assert.equal(requests, 0);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
}
