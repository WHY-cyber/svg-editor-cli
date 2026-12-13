import assert from 'node:assert/strict';
import test from 'node:test';
import { ModifiedStar } from '../dist/plugins/star/ModifiedStar.js';
import { BoxLabel } from '../dist/plugins/box-label/BoxLabel.js';
import { Bootstrap } from '../dist/host/Bootstrap.js';
import { Editor } from '../dist/application/Editor.js';
import { Interpreter } from '../dist/cli/Interpreter.js';
import { SvgCodec } from '../dist/infrastructure/SvgCodec.js';

test('star alone: edit, save, modify, undo, redo; ancestor propagation, deletion, isolated instances',async()=>{
  const base=await Bootstrap.base(), star=new ModifiedStar();
  await base.install({name:'test',contributes:{decorators:['star']}},{activate(ctx){ctx.register('decorators','star',star)}});
  const editor=new Editor({write(){},read(){throw Error()}},new SvgCodec(base.shapes));
  const cli=new Interpreter(editor,base.commands), r=s=>cli.execute(s).join('\n');
  r('init');assert.doesNotMatch(r('tree'),/\*/);
  r('create g group');r('create rect r 0 0 40 30 in group');assert.match(r('tree'),/g#group \*/);
  assert.equal(new ModifiedStar().suffix(), '');r('save a.svg');
  const clean=r('tree');assert.doesNotMatch(clean,/\*/);
  r('set r fill blue');const edited=r('tree');
  assert.equal(edited.match(/\*/g).length,3);
  r('undo');assert.equal(r('tree'),clean);r('redo');assert.equal(r('tree'),edited);
  r('delete r');assert.match(r('tree'),/g#group \*/);
  r('init');assert.doesNotMatch(r('tree'),/\*/);
});
test('box label needs only a type, no box implementation or dirty state',()=>{
  const tag=new BoxLabel();
  assert.equal(tag.suffix({type:'box'}),'(box)');assert.equal(tag.suffix({type:'g'}),'');assert.equal(tag.suffix(),'');
});
