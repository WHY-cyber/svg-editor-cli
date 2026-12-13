import { Group, Rect, Shape, Text } from '../../application/Public.js';

export class Box extends Group {
  constructor(id: string) { super(id); this.readAttribute('data-kind','box'); }
  override get type(): string { return 'box'; }
  override get svgTag(): string { return 'g'; }
  override get canUngroup(): boolean { return false; }
  override summary(): string { return super.summary().replace(/^box#/,'g#'); }
  override get creationSummary(): string {
    return `${this.label} created (g#${this.id} + rect#${this.id}-rect + text#${this.id}-label)`;
  }
  get frame(): Rect {
    const part = this.children.find(c => c.id===this.id+'-rect');
    if (!(part instanceof Rect)) throw Error(`invalid box: ${this.id} needs rect#${this.id}-rect`);
    return part;
  }
  get title(): Text {
    const part = this.children.find(c => c.id===this.id+'-label');
    if (!(part instanceof Text)) throw Error(`invalid box: ${this.id} needs text#${this.id}-label`);
    return part;
  }
  override validateParts(): void { void this.frame; void this.title; }
  override remove(shape: Shape): number {
    if (shape===this.frame || shape===this.title) throw Error('protected component: '+shape.id);
    return super.remove(shape);
  }
  override clone(): Box {
    const copy = this.copyStyle(new Box(this.id));
    for (const child of this.children) copy.insert(child.clone());
    return copy;
  }
}
