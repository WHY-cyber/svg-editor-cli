import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {Bootstrap} from '../dist/host/Bootstrap.js';

function fixture(t) {
  const dir=mkdtempSync(join(tmpdir(),'svg release-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'plugins.json'), cwd=join(dir,'工作目录');
  mkdirSync(cwd);
  const config=plugins=>{
    writeFileSync(file,JSON.stringify({plugins}));
    return ['--config',file];
  };
  const run=(input,args=[])=>execFileSync(process.execPath,[resolve('dist/cli/Main.js'),...args],
    {cwd,input:input+'\n',timeout:10000});
  return {dir,cwd,run,config};
}

test('import-only package resolves from the config even when cwd differs; null lists roll back',t=>{
  const {dir,config,run}=fixture(t);
  function add(name,contributes) {
    const path=join(dir,'node_modules','@lab',name);
    mkdirSync(path,{recursive:true});
    const metadata={name:'@lab/'+name,type:'module',exports:{'.':{import:'./index.js'}},contributes};
    writeFileSync(join(path,'package.json'),JSON.stringify(metadata));
    writeFileSync(join(path,'index.js'),`export default {activate(ctx,opts) {
      ctx.register('commands','${name}',{usage:'${name}',create:()=>({execute:()=>[opts.msg]})});
    }}`);
    return {module:'@lab/'+name,options:{msg:name+' loaded'}};
  }
  const args=config([add('first',{commands:['first']}),add('ghost',{commands:['ghost'],attributes:null}),
    add('next',{commands:['next']})]);
  assert.deepEqual(run('first\nghost\nnext',args).toString().trimEnd().split('\n'),[
    'error: plugin manifest mismatch: @lab/ghost (declared: invalid, registered: commands/ghost)',
    'first loaded','error: unknown command: ghost','next loaded'
  ]);
});

test('invalid contributes objects and lists fail, omitted ones default to empty',async()=>{
  const registry=await Bootstrap.base(), plugin={activate(){}};
  for(const contributes of [null,[],{commands:null},{attributes:{}},{unknown:[]}])
    await assert.rejects(registry.install({name:'bad',contributes},plugin),/plugin manifest mismatch: bad/);
  await registry.install({name:'empty'},plugin);
});

test('all 32 subsets: disabled commands, shape, attribute, and both labels',async t=>{
  const {config}=fixture(t);
  const entries=JSON.parse(readFileSync('plugins.config.json','utf8')).plugins;
  assert.equal(entries.length,5);
  for(let mask=0;mask<32;mask++){
    const plugins=entries.map((p,i)=>({...p,module:resolve(p.module),enabled:Boolean(mask & (1<<i))}));
    const has=name=>plugins.find(p=>p.module.endsWith('/'+name)).enabled;
    const errors=[];
    const cli=Bootstrap.interpreter(await Bootstrap.compose(config(plugins),e=>errors.push(e)));
    assert.deepEqual(errors,[],String(mask));
    const help=cli.execute('help');
    cli.execute('init');
    for(const name of ['stats','dir']){
      assert.equal(help.includes(name),has(name));
      assert.equal(cli.execute(name)[0].startsWith('error:'),!has(name));
    }
    assert.equal(cli.execute('create box x 1 2 30 40 "空 格"')[0].startsWith('error:'),!has('box'));
    assert.equal(cli.execute('set x label 新')[0].startsWith('error:'),!has('box'));
    const tree=cli.execute('tree').join('\n');
    assert.equal(tree.includes('g#x (box)'),has('box') && has('box-label'));
    assert.equal(tree.includes(' *'),has('box') && has('star'));
  }
});

test('dir sees the very same directory on both launches, before init and after read/save elsewhere',t=>{
  const {cwd,run}=fixture(t);
  mkdirSync(join(cwd,'sub'));writeFileSync(join(cwd,'.hidden'),'abc');
  const state=()=>[cwd,join(cwd,'sub'),join(cwd,'.hidden')].map(p=>{
    const s=statSync(p);return [s.ino,s.mtimeMs,s.size];
  });
  const before=state();
  const input='dir\ninit\nsave ../outside.svg\nread ../outside.svg\ndir';
  const a=run(input);
  assert.deepEqual(state(),before);
  const b=run(input,['--config',resolve('plugins.config.json')]);
  assert.deepEqual(state(),before);
  assert.deepEqual(a,b);
  assert.doesNotMatch(a.toString(),/error:/);
  assert.equal(a.toString().split('[DIR]  sub\n[FILE]  .hidden\n').length,3);
});

test('nested box, Unicode, XML escapes, whole-group movement and repeated save',t=>{
  const {cwd,run}=fixture(t);
  const result=run(['init','create g g','create box a 10 20 30 40 "原文" in g',
    'create box b 0 0 66 77 "中文 & < >" in a','set b fill #f5a623','move g 4 5',
    'save sample.svg','read sample.svg','tree','stats','save copy.svg'].join('\n')).toString();
  assert.doesNotMatch(result,/error:/);
  assert.match(result,/rect#b-rect +x=4 y=5 .*fill=#f5a623/);
  assert.match(result,/text#b-label .*"中文 & < >"/);
  assert.match(result,/rect: 2  text: 2  \(total 4, containers 3\)/);
  assert.deepEqual(readFileSync(join(cwd,'sample.svg')),readFileSync(join(cwd,'copy.svg')));
});
