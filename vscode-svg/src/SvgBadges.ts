import * as vscode from 'vscode';

export class SvgBadges implements vscode.FileDecorationProvider {
  async provideFileDecoration(uri: vscode.Uri): Promise<vscode.FileDecoration | undefined> {
    if (!/\.svg$/i.test(uri.path)) return;
    try {
      const { type } = await vscode.workspace.fs.stat(uri);
      if (type & vscode.FileType.File) return new vscode.FileDecoration('[]', 'SVG');
    } catch { /* The file may have been renamed while Explorer enumerated it. */ }
  }
}
