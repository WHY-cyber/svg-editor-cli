import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LabCheck } from './dist/LabCheck.js';
import plugin from './dist/index.js';
test('partial checklist: malformed config and links never followed or reproduced', t=>{
  const root=mkdtempSync(join(tmpdir(),'lab-evidence-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const checker=new LabCheck(root);assert.match(checker.run(),/0\/8/);
  writeFileSync(join(root,'README.md'),'PRIVATE EXAMPLE');
  writeFileSync(join(root,'plugins.config.json'),'{');
  symlinkSync(process.cwd()+'/doc',join(root,'doc'));
  assert.match(checker.run(),/1\/8/);assert.doesNotMatch(checker.run(),/PRIVATE EXAMPLE/);
});
test('tool registration, cancellation, display and read-only dispatch',async()=>{
  let tool;plugin.apply({tools:{register(t){tool=t}}});
  assert.equal(tool.name,'lab_check');
  const value=await tool.execute({}, {signal:new AbortController().signal});
  assert.match(value,/交付检查/);
  assert.equal(tool.output.render({},value)[0].text,value);
  await assert.rejects(tool.execute({}, {signal:AbortSignal.abort()}),/abort/i);
});

test('invalid module options and enabled flags never count as valid configuration', t=>{
  const dir=mkdtempSync(join(tmpdir(),'dsh-config-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const check=entry=>{
    writeFileSync(join(dir,'plugins.config.json'),JSON.stringify({plugins:[entry]}));
    return new LabCheck(dir).run();
  };
  for(const bad of [{enabled:'false'},{options:null},{options:[]},{module:'  '}])
    assert.match(check({module:'./test',...bad}),/交付检查 0\/8/);
  assert.match(check({module:'./test',options:{text:'ok'},enabled:false}),/交付检查 1\/8/);
});

test('demo waits for executor readiness independently of unrelated tools',async()=>{
  const {apply}=await import('./demo.cjs');
  let attempts=0;
  await assert.rejects(apply({tools:{
    get:key=>key==='lab_check',
    execute:async()=>{
      if (++attempts===1)throw Object.assign(Error('starting'),{name:'ToolExecutorUnavailableError'});
      throw Error('real failure');
    }
  }}),/real failure/);
  assert.equal(attempts,2);
});
