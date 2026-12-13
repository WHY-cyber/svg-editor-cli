import type { Drawing, Shape, TreeDecorator } from '../../application/Public.js';

/** Compare structural values, not operation counts. Order and deletions belong to the parent. */
export class ModifiedStar implements TreeDecorator {
  readonly #changed = new Set<string>();
  #root = false;
  prepare(current: Drawing, saved: Drawing): void {
    this.#changed.clear();
    const previous = new Map(saved.all().map(node=>[node.id,node]));
    const order = (node: Shape | Drawing) => JSON.stringify(node.children.map(n=>n.id));
    const value = (n: Shape) => JSON.stringify([n.type,[...n.attributes].sort(([a],[b])=>a.localeCompare(b)),
      n.textContent,order(n)]);
    for (const node of current.all().reverse()) {
      const old = previous.get(node.id);
      if (!old || value(node)!==value(old) || node.children.some(c=>this.#changed.has(c.id)))
        this.#changed.add(node.id);
    }
    this.#root = this.#changed.size>0 || order(current)!==order(saved)
      || current.width!==saved.width || current.height!==saved.height;
  }
  suffix(node?: Shape): string { return (node ? this.#changed.has(node.id) : this.#root) ? '*' : ''; }
}
