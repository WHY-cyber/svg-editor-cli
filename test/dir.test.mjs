import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Dir} from '../dist/plugins/dir/Dir.js';
import {NodeDirectory} from '../dist/plugins/dir/NodeDirectory.js';
import {Bootstrap} from '../dist/host/Bootstrap.js';
import plugin from '../dist/plugins/dir/index.js';
import manifest from '../dist/plugins/dir/package.json' with {type:'json'};

test('directory adapter and fake: hidden items, stable sort, empty, unreadable, links',t=>{
  const path=mkdtempSync(join(tmpdir(),'svg-dir-'));
  t.after(()=>rmSync(path,{recursive:true,force:true}));
  const real=new NodeDirectory();real.cwd=()=>path;
  assert.deepEqual(new Dir(real).execute(),['(empty directory)']);
  mkdirSync(join(path,'z')); mkdirSync(join(path,'a'));writeFileSync(join(path,'z','inner'),'');
  writeFileSync(join(path,'.dot'),'');symlinkSync('z',join(path,'link'));
  const expected=['[DIR]  a','[DIR]  z','[FILE]  .dot','[FILE]  link'];
  assert.deepEqual(new Dir(real).execute(),expected);
  const fake={cwd:()=>path, entries:()=>real.entries(path).reverse()};
  assert.deepEqual(new Dir(fake).execute(),expected);
  fake.entries=()=>[];assert.deepEqual(new Dir(fake).execute(),['(empty directory)']);
  fake.entries=()=>{throw Error('denied')};assert.throws(()=>new Dir(fake).execute(),/cannot read directory/);
});
test('dir alone works before init and retains history and document on success and failure',async()=>{
  const reg=await Bootstrap.base();await reg.install(manifest,plugin);
  const failure = new Dir({cwd:()=>'/blocked',entries(){throw Error()}});
  await reg.install({name:'test',contributes:{commands:['bad-dir']}},{activate(ctx){
    ctx.register('commands','bad-dir',{usage:'bad-dir',create:()=>failure});
  }});
  const cli=Bootstrap.interpreter(reg), r=x=>cli.execute(x).join('\n');
  const cwd=process.cwd();
  assert.match(r('dir'),/\[FILE\]  package.json/); assert.equal(r('dir x'),'error: usage: dir');
  assert.match(r('help'),/^dir$/m);assert.equal(r('stats'),'error: unknown command: stats');
  r('init');r('dir');assert.equal(r('undo'),'error: undo not allowed after io command');
  r('create g g');r('create g h');r('undo');const old=r('tree');
  r('dir');assert.equal(r('bad-dir'),'error: cannot read directory: /blocked');
  assert.equal(r('tree'),old);assert.equal(process.cwd(),cwd);
  r('redo');assert.match(r('tree'),/g#h/);r('undo');r('undo');assert.doesNotMatch(r('tree'),/g#g/);
});
