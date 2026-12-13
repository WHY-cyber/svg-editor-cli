import type { Drawing } from '../domain/Drawing.js';
import type { Shape } from '../domain/Shape.js';
import type { TreeDecorator } from './Extensions.js';

export class TreeRenderer {
  constructor(private readonly tags: readonly TreeDecorator[]) {}
  render(drawing: Drawing, saved: Drawing, id?: string): string[] {
    const root = id ? drawing.find(id) : undefined;
    for (const tag of this.tags) tag.prepare?.(drawing, saved);
    const title = root?.summary() ?? `svg (${drawing.width}x${drawing.height})`;
    const lines = [title + this.suffix(root)];
    this.children(root ? root.children : drawing.children, '', lines);
    return lines;
  }
  private suffix(node?: Shape): string {
    return this.tags.map(tag => {
      const value = tag.suffix(node);
      if (typeof value !== 'string' || /[\r\n]/.test(value)) throw Error('invalid tree label');
      return value ? ' ' + value : '';
    }).join('');
  }
  private children(shapes: readonly Shape[], prefix: string, lines: string[]): void {
    for (const [index, shape] of shapes.entries()) {
      const last = index === shapes.length - 1;
      lines.push(prefix + (last ? '└── ' : '├── ') + shape.summary() + this.suffix(shape));
      this.children(shape.children, prefix + (last ? '    ' : '│   '), lines);
    }
  }
}
