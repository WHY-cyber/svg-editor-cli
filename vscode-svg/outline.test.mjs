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

test('source ranges include attributes and closing tags across BOM, CRLF, CDATA and comments',()=>{
  const text='<text id="标题" data-note="a > b">✨<![CDATA[</text>]]></text>';
  const group="<g><!-- <rect/> -->"+text+"<rect width='5' /></g>";
  const src='\uFEFF<?xml version="1.0"?>\r\n<svg>'+group+'</svg>\r\n';
  const [root]=parser.parse(src);
  const [g]=root.children;
  const slice=e=>src.slice(e.start,e.end);
  assert.equal(slice(root),'<svg>'+group+'</svg>');
  assert.equal(slice(g),group);
  assert.equal(slice(g.children[0]),text);
  assert.equal(slice(g.children[1]),"<rect width='5' />");
  assert.equal(g.children[0].name,'text#标题');
});
