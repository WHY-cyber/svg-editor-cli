import test from 'node:test';
import assert from 'node:assert/strict';
import { Outline } from './dist/Outline.js';
import { readFileSync } from 'node:fs';
const source = readFileSync('vscode-svg/sample/example.svg','utf8');
const parser = new Outline();
test('native outline data: hierarchy, no synthetic ID, exact offsets and live edits', () => {
  for (const xml of [source, source.replaceAll('\n','\r\n')]) {
    const [root] = parser.parse(xml);
    const [group] = root.children;
    assert.deepEqual([root.name,group.name,...group.children.map(x=>x.name)],['svg','g#flow','rect#start','text','g#next']);
    assert.equal(group.children[2].children[0].name,'circle#end');
    assert.equal(group.children[0].start,xml.indexOf('<rect'));
  }
  assert.equal(parser.parse(source.replace('start','入口'))[0].children[0].children[0].name,'rect#入口');
});
test('incomplete and invalid XML yield no symbols; next valid edit recovers', () => {
  for(const bad of ['<svg><g>', '<svg><g></svg>', '<svg', '', '<html/>']) assert.deepEqual(parser.parse(bad),[]);
  assert.equal(parser.parse(source).length,1);
});
