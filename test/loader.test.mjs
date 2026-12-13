import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Bootstrap } from '../dist/host/Bootstrap.js';
import { PluginLoader } from '../dist/host/PluginLoader.js';

test('module errors, duplicate, manifest drift and partial activation are isolated in order',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'svg-modules-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const entry=(name,code,commands=[])=>{
    const base=join(dir,name); mkdirSync(base,{recursive:true});
    writeFileSync(join(base,'package.json'),JSON.stringify({type:'module',name,main:'./index.js',contributes:{commands}}));
    writeFileSync(join(base,'index.js'),code);
  };
  const install=body=>`export default {activate(ctx,opts) {
    const cmd={usage:'ok',create(){return {execute:()=>[opts.value??'ok']}}};
    const add=name=>ctx.register('commands',name,cmd); ${body}
  }}`;
  entry('no-default','export const id=1');
  entry('wrong',install("add('ghost')"),['other']);
  entry('broken',install("add('ghost');throw Error('bad')"));
  entry('duplicate',install("add('ghost'); add('init')"));
  entry('missing-dep',"import './not-here.js'; export default {}");
  entry('node_modules/valid',install("add('go')"),['go']);
  entry('after',install("add('late')"),['late']);
  const plugins=['./absent','./no-default','./wrong','./broken','./duplicate','./missing-dep','valid','./after'].map(module=>({module,options:{value:'loaded'}}));
  plugins.unshift({module:'./ignored',enabled:false});
  const config=join(dir,'plugins.json');
  writeFileSync(config,JSON.stringify({plugins}));
  const errors=[];
  const cli=Bootstrap.interpreter(await Bootstrap.compose(['--config',config],s=>errors.push(s)));
  assert.equal(errors.length,6);
  assert.deepEqual(errors.slice(0,5),['error: plugin not found: ./absent','error: plugin has no default export: ./no-default',
    'error: plugin manifest mismatch: wrong (declared: commands/other, registered: commands/ghost)',
    'error: plugin failed to activate: broken (bad)','error: duplicate registration: commands/init']);
  assert.match(errors[5],/^error: plugin failed to activate: missing-dep/);
  for(const key of ['go','late']) assert.deepEqual(cli.execute(key),['loaded']);
  assert.deepEqual(cli.execute('ghost'),['error: unknown command: ghost']);
  assert.match(cli.execute('init')[0],/canvas/);
  for(const raw of ['{','{}','{"plugins":[{"module":"valid"},{"module":123}]}']) {
    writeFileSync(config,raw);
    const faults=[];
    const app=Bootstrap.interpreter(await Bootstrap.compose(['--config',config],e=>faults.push(e)));
    assert.deepEqual(faults,['error: invalid plugin config']);
    assert.match(app.execute('go')[0],/unknown command/);
    assert.match(app.execute('init')[0],/canvas/);
  }
});
test('code activation also stages, rejects duplicates and closes leaked registration handles',async()=>{
  const registry=await Bootstrap.base(), messages=[];
  const loader=new PluginLoader(registry,x=>messages.push(x));
  let leaked;
  const cmd={usage:'probe',create:()=>({execute:()=>['present']})};
  const source={manifest:{name:'staged',contributes:{commands:['probe']}},load:async()=>({default:{activate(ctx){
    leaked=ctx;ctx.register('commands','probe',cmd);ctx.register('commands','init',cmd);
  }}})};
  await loader.load(source);
  assert.deepEqual(messages,['error: duplicate registration: commands/init']);
  assert.throws(()=>leaked.register('commands','probe',cmd),/closed/);
  assert.match(Bootstrap.interpreter(registry).execute('probe')[0],/unknown command/);
});
test('handler conflict, partial failure and compound edit leave undo/redo consistent',async()=>{
  const registry=await Bootstrap.base();
  await registry.install({name:'edits',contributes:{attributes:['primary','secondary']}},{activate(ctx){
    ctx.register('attributes','primary',{handles:(node,k)=>['both','bad','pair'].includes(k),apply(node,k){
      node.set('fill','red'); if(k==='bad') throw Error('partial'); node.set('stroke','blue');
    }});
    ctx.register('attributes','secondary',{handles:(_,k)=>k==='both',apply(){throw Error('never')}});
  }});
  const cli=Bootstrap.interpreter(registry), r=line=>cli.execute(line).join('\n');
  r('init'); r('create rect r 1 2 3 4'); r('set r fill green'); r('undo');
  const old=r('tree');
  assert.equal(r('set r both x'),'error: ambiguous attribute: both');
  assert.equal(r('set r bad x'),'error: partial');assert.equal(r('tree'),old);
  r('redo');assert.match(r('tree'),/green/);r('undo');
  r('set r pair x');const next=r('tree');assert.match(next,/red.*blue/);
  r('undo');assert.equal(r('tree'),old);r('redo');assert.equal(r('tree'),next);
});
