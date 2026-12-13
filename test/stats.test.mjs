import test from 'node:test';
import assert from 'node:assert/strict';
import { Bootstrap } from '../dist/host/Bootstrap.js';
import plugin from '../dist/plugins/stats/index.js';
import manifest from '../dist/plugins/stats/package.json' with {type:'json'};

test('stats only: empty, DFS order, nested containers, no history mutation',async()=>{
  const base=await Bootstrap.base();
  await base.install(manifest,plugin);
  const cli=Bootstrap.interpreter(base);
  const run=x=>cli.execute(x).join('\n');
  assert.doesNotMatch(run('help'),/^dir$/m);assert.match(run('help'),/^stats$/m);
  assert.equal(run('dir'),'error: unknown command: dir');
  run('init');assert.equal(run('stats'),'(total 0, containers 0)');
  run('create g group');run('create g nest in group');run('create rect r 0 0 1 1');
  run('create text t 0 0 "a" in nest');run('create text t2 0 0 "b"');
  assert.equal(run('stats'),'text: 2  rect: 1  (total 3, containers 2)');
  run('undo');assert.equal(run('stats'),'text: 1  rect: 1  (total 2, containers 2)');
  run('redo');assert.match(run('stats'),/total 3/);
  assert.equal(run('stats x'),'error: usage: stats');
});
