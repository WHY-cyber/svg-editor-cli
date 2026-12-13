import * as vscode from 'vscode';
import { SvgBadges } from './SvgBadges';
import { SvgSymbols } from './SvgSymbols';

export function activate(context: vscode.ExtensionContext) {
  const badges = new SvgBadges();
  const symbols = new SvgSymbols();
  context.subscriptions.push(vscode.window.registerFileDecorationProvider(badges),
    vscode.languages.registerDocumentSymbolProvider({scheme:'file', pattern: '**/*.[sS][vV][gG]'}, symbols));
  return {badges, symbols};
}
