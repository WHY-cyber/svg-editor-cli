import type { AttributeHandler, Shape } from '../../application/Public.js';
import { Box } from './Box.js';

export class BoxAttributes implements AttributeHandler {
  handles(shape: Shape, attr: string): boolean {
    return shape instanceof Box && (attr==='fill' || attr==='label');
  }
  apply(shape: Shape, attr: string, value: string): string {
    if (!(shape instanceof Box) || !this.handles(shape,attr)) throw Error('invalid box attribute');
    if (attr==='fill') {
      shape.frame.set('fill',value);
      return `${shape.label} fill propagated to ${shape.frame.id}`;
    }
    shape.title.set('text',value);
    return `${shape.label} label updated: ${JSON.stringify(value)}`;
  }
}
