import assert from 'node:assert/strict';
import test from 'node:test';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,mkdirSync,copyFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

for(const name of ['cli-1','flowchart','box','extra']) test(name+' byte equality, code and config',t=>{
  const root=mkdtempSync(join(tmpdir(),'svg-repeat-')),cwd=join(root,'fixture');
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const empty=join(root,'base.json');writeFileSync(empty,'{"plugins":[]}');
  const base=['cli-1','flowchart'].includes(name);
  const input=readFileSync('doc/transcript/'+name+'.txt');
  function run(args){
    if(name!=='extra' && existsSync(cwd)) rmSync(cwd,{recursive:true,force:true});
    if(!existsSync(cwd)){
      mkdirSync(join(cwd,'examples'),{recursive:true});
      copyFileSync('examples/other.svg',join(cwd,'examples','other.svg'));
      writeFileSync(join(cwd,'.note'),'');
    }
    const res=spawnSync(process.execPath,[resolve('dist/cli/Main.js'),...args],{input,cwd,timeout:10000});
    assert.equal(res.status,0,res.stderr.toString());assert.equal(res.stderr.length,0);
    const svg=['flowchart-box.svg','flowchart.svg','demo.svg'].find(f=>existsSync(join(cwd,f)));
    return [res.stdout,svg?readFileSync(join(cwd,svg)):null];
  }
  const a=run(base?['--base']:[]),b=run(['--config',base?empty:resolve('plugins.config.json')]);
  assert.deepEqual(a,b);
  assert.deepEqual(a[0],readFileSync('doc/transcript/'+name+'.expected'));
  if(!base)assert.doesNotMatch(a[0].toString(),/^error:/m);
  if(name==='box'){
    assert.match(a[0].toString(),/g#n2 \(box\) \*/);
    assert.match(a[1].toString(),/data-kind="box"/);assert.doesNotMatch(a[1].toString(),/v2/);
  }
  if(name==='extra')assert.match(a[0].toString(),/rect: 1  text: 1  circle: 1  \(total 3, containers 2\)/);
});
