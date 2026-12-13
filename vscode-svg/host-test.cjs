const vscode = require('vscode');
const assert = require('node:assert/strict');
exports.run = async () => {
  const extension = vscode.extensions.getExtension('lab-svg.svg-outline-lab');
  const {badges,symbols} = await extension.activate();
  const root = vscode.workspace.workspaceFolders[0].uri;
  const uri = name => vscode.Uri.joinPath(root, name);
  assert.equal((await badges.provideFileDecoration(uri('example.svg'))).badge, '[]');
  for (const path of ['notes.txt','folder.svg']) assert.equal(await badges.provideFileDecoration(uri(path)),undefined);
  const doc = await vscode.workspace.openTextDocument(uri('example.svg'));
  const editor = await vscode.window.showTextDocument(doc);
  const native = () => vscode.commands.executeCommand('vscode.executeDocumentSymbolProvider', doc.uri);
  const [svg] = await native();
  const onDisk = await vscode.workspace.fs.readFile(doc.uri);
  const rect = svg.children[0].children[0];
  assert.match(doc.getText(rect.range),/^<rect\b[^>]*\/>$/);
  assert.equal(rect.name,'rect#start');
  assert.equal(rect.selectionRange.start.line,2);
  assert.equal(doc.getText(rect.selectionRange),'rect');
  assert.equal(svg.children[0].children[1].name,'text');
  console.log('PASS Explorer file, directory, text; native Outline > rect#start at line 3; no-id text');
  const change = text => editor.edit(e=>e.replace(new vscode.Range(doc.positionAt(0),doc.positionAt(doc.getText().length)),text));
  const before = doc.getText();
  try {
    await change('<svg><g>');
    assert.deepEqual(symbols.provideDocumentSymbols(doc),[]);
    assert.deepEqual((await native()) ?? [],[]); // Native command may return undefined for no symbols.
    await change('<svg><g id="edit"/></svg>');
    assert.equal(symbols.provideDocumentSymbols(doc)[0].children[0].name,'g#edit');
    const [updated] = await native();
    assert.equal(updated.children[0].name,'g#edit');
    assert.equal(doc.getText(updated.range),doc.getText());
    assert.deepEqual(await vscode.workspace.fs.readFile(doc.uri),onDisk);
    console.log('PASS native Outline: incomplete XML -> no symbols -> edited g#edit, full ranges, file unchanged');
  } finally {
    await change(before);
    await vscode.commands.executeCommand('workbench.action.files.revert');
  }
  const [restored] = await native();
  assert.equal(restored.children[0].children[0].name,'rect#start');
  assert.deepEqual(await vscode.workspace.fs.readFile(doc.uri),onDisk);
  console.log('PASS native Outline restored at line 3, file unchanged');
};
