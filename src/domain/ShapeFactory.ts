import { Shape } from './Shape.js';
import type { ShapeProvider } from './ShapeProvider.js';

export class ShapeFactory {
  constructor(private readonly providers: ReadonlyMap<string,ShapeProvider>) {}
  private provider(type: string): ShapeProvider {
    const provider = this.providers.get(type);
    if (!provider) throw new Error(`unknown shape type: ${type} (is the plugin loaded?)`);
    return provider;
  }
  private checked(shape: Shape, type: string, id: string): Shape {
    if (!(shape instanceof Shape) || shape.id !== id || shape.type !== type)
      throw new Error(`invalid shape result: ${type}`);
    return shape;
  }
  create(type: string, id: string, args: readonly string[]): Shape {
    return this.checked(this.provider(type).create(id,args), type,id);
  }
  read(tag: string, id: string, attrs: ReadonlyMap<string,string>, content: string): Shape {
    const kind = attrs.get('data-kind');
    const type = tag === 'g' && kind && this.providers.has(kind) ? kind : tag;
    const shape = this.checked(this.provider(type).read(id, attrs, content),type,id);
    if (shape.svgTag !== tag) throw new Error(`invalid SVG tag for ${type}: ${tag}`);
    return shape;
  }
  usages(): string[] { return Array.from(this.providers.values(), p => '  ' + p.usage); }
}
