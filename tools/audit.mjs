import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,readFileSync,symlinkSync,mkdirSync,copyFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
const trials=[['f193065','src/host/Catalog.ts'],['c2b78b5','plugins.config.json']];
assert.equal(git('rev-parse','f193065^'),git('rev-parse','c2b78b5^'));
const existing=['src/application','src/domain','src/infrastructure','src/cli','src/plugins/builtins','src/plugins/dir','src/plugins/stats','src/host/PluginLoader.ts','src/host/Registry.ts'];
for(const [id,assembly] of trials) {
  for(const path of existing) {
    for(const rev of [id+'^',id])git('cat-file','-e',rev+':'+path);
  }
  const changes=git('diff','--name-only',id+'^',id).split('\n');
  assert.ok(changes.includes(assembly) && changes.includes('src/plugins/box/index.ts'));
  assert.ok(changes.every(file=>file===assembly || file.startsWith('src/plugins/box/') ||
    ['doc/transcript/box.txt','test/box.test.mjs'].includes(file)));
  assert.equal(git('diff',id+'^',id,'--',...existing,':(exclude)src/plugins/box/'),'');
  console.log(id+'  '+assembly+'  PASS');
}
assert.equal(git('diff','f193065','c2b78b5','--','src/plugins/box'),'');
for (const [id, additions] of [['ea81dd8',['stats','dir']],['ade79ec',['box-label','star']]]) {
  const paths=['src/domain','src/application','src/cli','src/infrastructure','src/plugins','src/host'];
  for(const ref of [id+'^',id])for(const path of paths)git('cat-file','-e',ref+':'+path);
  const changes=git('diff','--name-only',id+'^',id,'--',...paths).split('\n');
  for(const name of additions)assert.ok(changes.includes('src/plugins/'+name+'/index.ts'));
  assert.ok(changes.every(path=>path==='src/host/Catalog.ts' ||
    additions.some(name=>path.startsWith('src/plugins/'+name+'/'))));
  console.log(id+'  '+additions.join(' + ')+'  core and existing plugins unchanged  PASS');
}
const root=mkdtempSync(join(tmpdir(),'svg-history-'));
try {
  const fixture=join(root,'run');
  mkdirSync(join(fixture,'examples'),{recursive:true});
  copyFileSync('examples/other.svg',join(fixture,'examples','other.svg'));
  const build=rev=>{
    const dir=join(root,rev);
    for (const path of git('ls-tree','-r','--name-only',rev,'--','src','tools','package.json','tsconfig.json','plugins.config.json').split('\n')) {
      mkdirSync(resolve(dir,path,'..'),{recursive:true});
      writeFileSync(join(dir,path),execFileSync('git',['show',rev+':'+path]));
    }
    symlinkSync(resolve('node_modules'),join(dir,'node_modules'),'dir');
    execFileSync(process.execPath,[resolve('node_modules/typescript/bin/tsc'),'-p','tsconfig.json'],{cwd:dir});
    if(rev!=='final') execFileSync(process.execPath,['tools/manifests.mjs'],{cwd:dir});
    return (name,...args)=>execFileSync(process.execPath,[join(dir,'dist/cli/Main.js'),...args],
      {cwd:fixture,input:readFileSync('doc/transcript/'+name+'.txt')});
  };
  const final=build('final');
  for(const name of ['cli-1','flowchart']) {
    assert.deepEqual(final(name),readFileSync('doc/transcript/'+name+'.expected'));
    console.log('final '+name+'  PASS');
  }
  // Replay the unmodified relative path used in the course handout as well.
  copyFileSync('examples/other.svg',join(fixture,'other.svg'));
  const literal=readFileSync('doc/transcript/cli-1.txt','utf8').replace('read examples/other.svg','read other.svg');
  const code=resolve('dist/cli/Main.js');
  const runBase=(entry,...args)=>execFileSync(process.execPath,[entry,...args],{cwd:fixture,input:literal});
  const baseline=runBase(join(root,'final/dist/cli/Main.js'));
  const empty=join(root,'empty.json');
  writeFileSync(empty,'{"plugins":[]}');
  assert.match(baseline.toString(),/read other.svg \(7 elements\)/);
  assert.deepEqual(runBase(code,'--base'),baseline);
  assert.deepEqual(runBase(code,'--config',empty),baseline);
  console.log('final literal read other.svg vs current A/B  PASS');
  const a=build('f193065')('box');
  const svg=readFileSync(join(fixture,'flowchart-box.svg'));
  rmSync(join(fixture,'flowchart-box.svg'));
  const b=build('c2b78b5')('box','--config',join(root,'c2b78b5/plugins.config.json'));
  assert.deepEqual(a,b);
  assert.deepEqual(readFileSync(join(fixture,'flowchart-box.svg')),svg);
  assert.doesNotMatch(a.toString(),/^error:/m);
  assert.match(a.toString(),/saved to flowchart-box.svg \(8 elements\)/);
  console.log('box A/B  PASS  stdout '+a.length+' bytes, SVG '+svg.length+' bytes');
}finally{rmSync(root,{recursive:true,force:true});}
