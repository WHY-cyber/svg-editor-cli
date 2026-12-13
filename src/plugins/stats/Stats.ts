import { Group, type Editor, type Command } from '../../application/Public.js';

export class Stats implements Command {
  execute(editor: Editor): string[] {
    const counts = new Map<string,number>();
    let total = 0, containers = 0;
    for (const node of editor.current().all()) {
      if (node instanceof Group) { containers++; continue; }
      counts.set(node.type, (counts.get(node.type) ?? 0) + 1);
      total++;
    }
    const parts = Array.from(counts, ([type,n]) => `${type}: ${n}`);
    parts.push(`(total ${total}, containers ${containers})`);
    return [parts.join('  ')];
  }
}
