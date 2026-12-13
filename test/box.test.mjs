import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Bootstrap } from '../dist/host/Bootstrap.js';
import { SvgCodec } from '../dist/infrastructure/SvgCodec.js';
import { Interpreter } from '../dist/cli/Interpreter.js';
import { Editor } from '../dist/application/Editor.js';
import plugin from '../dist/plugins/box/index.js';
import manifest from '../dist/plugins/box/package.json' with {type:'json'};
import { Box } from '../dist/plugins/box/Box.js';

test('box registers independently with a fake host',()=>{
  const items={};plugin.activate({register:(_,key,item)=>items[key]=item});
  const b=items.box.create('n1',['120','100','160','60','开始']);
  assert.deepEqual(b.children.map(c=>c.id),['n1-rect','n1-label']);
  const c=b.clone();items['box-properties'].apply(c,'label','副本');
  assert.equal(b.title.textContent,'开始');assert.equal(c.title.textContent,'副本');
  assert.throws(()=>b.remove(b.frame),/protected component/);
});
async function app(){
  const registry=await Bootstrap.base();
  await registry.install(manifest,plugin);
  const files={raw:'',read(){return this.raw},write(_,text){this.raw=text}};
  const codec=new SvgCodec(registry.shapes);
  const editor=new Editor(files,codec);
  const cli=new Interpreter(editor,registry.commands);
  const run=x=>cli.execute(x).join('\n');
  run('init');run('create box n1 120 100 160 60 "开始"');
  return {run,files,editor};
}
test('box propagation, nested motion, grouping, structural protections and undo/redo',async()=>{
  const {run:r}=await app();
  assert.match(r('tree'),/\(140,135\) "开始"/);
  for (const [cmd,pattern] of [['set n1 fill #f5a623',/fill=#f5a623/],['set n1 label "处理数据 v2"',/处理数据 v2/],
      ['create box sub 1 2 20 10 B in n1',/sub-label/],['move n1 0 100',/y=102/],['scale n1 2',/y=204/]]) {
    const old=r('tree');assert.doesNotMatch(r(cmd),/^error/);const next=r('tree');assert.match(next,pattern);
    r('undo');assert.equal(r('tree'),old);r('redo');assert.equal(r('tree'),next);
  }
  r('create g outer');r('group both n1 outer');
  const before=r('tree');
  for (const cmd of ['delete n1-rect','addto outer n1-label','group bad n1-rect','ungroup n1','ungroup sub']) {
    assert.match(r(cmd),/^error:/);assert.equal(r('tree'),before);
  }
  r('delete n1');assert.doesNotMatch(r('tree'),/sub-label/);r('undo');assert.equal(r('tree'),before);
});
test('subtree collisions, serialization, downgrade, invalid input preserves current drawing',async()=>{
  const {run:r,files,editor}=await app();
  r('create g b-label');const before=r('tree');
  assert.match(r('create box b 0 0 1 1 B'),/id already exists: b-label/);assert.equal(r('tree'),before);
  r('save demo.svg');assert.match(files.raw,/<g id="n1" data-kind="box"/);
  const original=files.raw;r('read demo.svg');assert.ok(editor.current().find('n1') instanceof Box);
  const plain=new SvgCodec((await Bootstrap.base()).shapes).decode(original).drawing;
  assert.equal(plain.find('n1').type,'g');assert.equal(plain.find('n1-label').textContent,'开始');
  for(const broken of [original.replace('n1-rect','other'),original.replace('n1-label','n1-rect'),
      '<svg><g id="a" data-kind="box"><g id="a-rect"/><text id="a-label"/></g></svg>']){
    files.raw=broken;assert.match(r('read broken.svg'),/^error:/);assert.equal(r('tree'),before);
  }
});
