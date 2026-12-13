import * as vscode from 'vscode';
import { Outline, type Entry } from './Outline';

export class SvgSymbols implements vscode.DocumentSymbolProvider {
  provideDocumentSymbols(document: vscode.TextDocument): vscode.DocumentSymbol[] {
    if (!/\.svg$/i.test(document.uri.path)) return [];
    const adapt = (item: Entry): vscode.DocumentSymbol => {
      const selected = new vscode.Range(document.positionAt(item.start + 1),
        document.positionAt(item.start + 1 + item.length));
      const symbol = new vscode.DocumentSymbol(item.name, '',
        item.children.length ? vscode.SymbolKind.Namespace : vscode.SymbolKind.Object,
        new vscode.Range(document.positionAt(item.start), document.positionAt(item.end)), selected);
      symbol.children = item.children.map(adapt);
      return symbol;
    };
    return new Outline().parse(document.getText()).map(adapt);
  }
}
