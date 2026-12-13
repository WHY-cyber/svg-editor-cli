import test from 'node:test';
import assert from 'node:assert/strict';
import {Arguments, Group, Rect} from '../dist/application/Public.js';
import {Drawing} from '../dist/domain/Drawing.js';

// No Bootstrap or peer plugins. Only the selected module is loaded per test.
async function activate(name) {
  const {default:plugin}=await import('../dist/plugins/'+name+'/index.js');
  const registered=new Map();
  await plugin.activate({register(category,key,value){
    const qualified=category+'/'+key;
    assert.equal(registered.has(qualified),false); registered.set(qualified,value);
  }},{});
  return key=>{assert.ok(registered.has(key),key);return registered.get(key)};
}

test('standalone stats with a document double',async()=>{
  const get=await activate('stats'), stats=get('commands/stats').create(new Arguments([]));
  const doc=new Drawing();
  doc.add(new Group('group'));doc.add(new Rect('leaf'),'group');
  assert.deepEqual(stats.execute({current:()=>doc}),['rect: 1  (total 1, containers 1)']);
});

test('standalone dir with no editor or builtins',async()=>{
  const get=await activate('dir'), provider=get('commands/dir');
  assert.throws(()=>provider.create(new Arguments(['extra'])),/usage: dir/);
  assert.ok(provider.create(new Arguments([])).execute().includes('[FILE]  package.json'));
});

test('standalone box: handler, defaults and validation without a concrete host',async()=>{
  const get=await activate('box'), factory=get('shapes/box'), handler=get('attributes/box-properties');
  const box=factory.create('node',['0','0','100','40','标题']);
  handler.apply(box,'fill','#f5a623');
  assert.equal(box.frame.attributes.get('fill'),'#f5a623');
  handler.apply(box,'label','改名');
  assert.equal(box.title.textContent,'改名');
  assert.equal(handler.handles(new Group('group'),'label'),false);
  assert.throws(()=>factory.read('missing',new Map()).validateParts(),/invalid box/);
});

test('standalone type label needs no box object or second label',async()=>{
  const get=await activate('box-label'), tag=get('decorators/box-type-label');
  assert.equal(tag.suffix({type:'box'}),'(box)');
  assert.equal(tag.suffix(new Group('g')),'');
});

test('standalone saved-state comparison marks ancestors and clears them on undo',async()=>{
  const get=await activate('star'), star=get('decorators/modified-star');
  const empty=new Drawing(), saved=empty.clone();
  saved.add(new Group('outer'));saved.add(new Rect('r'),'outer');
  const edited=saved.clone();edited.find('r').move(3,4);
  for(const [current,base,expected] of [[saved,empty,'*'],[saved,saved,''],[edited,saved,'*'],[saved.clone(),saved,'']]){
    star.prepare(current,base);
    for(const node of [undefined,...current.all()]) assert.equal(star.suffix(node),expected);
  }
});
