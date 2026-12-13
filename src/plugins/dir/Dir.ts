import type { Command } from '../../application/Public.js';
import type { Directory } from './Directory.js';

export class Dir implements Command {
  constructor(private readonly port: Directory) {}
  execute(): string[] {
    const path = this.port.cwd();
    try {
      const entries = this.port.entries(path).filter(e => e.name !== '.' && e.name !== '..');
      entries.sort((a,b) => Number(b.directory)-Number(a.directory)
        || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      return entries.length ? entries.map(e => (e.directory ? '[DIR]  ' : '[FILE]  ') + e.name)
        : ['(empty directory)'];
    } catch { throw Error(`cannot read directory: ${path}`); }
  }
}
