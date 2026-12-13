import type { Shape } from '../domain/Shape.js';
import type { AttributeHandler } from './Extensions.js';

/** Operate on the command's working copy. A matching handler owns success or failure. */
export class AttributeDispatcher {
  constructor(private readonly handlers: readonly AttributeHandler[]) {}
  set(shape: Shape, attr: string, value: string): string {
    const matches = this.handlers.filter(handler => {
      const hit = handler.handles(shape.clone(),attr);
      if (typeof hit !== 'boolean') throw Error('invalid attribute predicate');
      return hit;
    });
    if (matches.length > 1) throw Error(`ambiguous attribute: ${attr}`);
    const only = matches[0];
    if (!only) shape.set(attr,value);
    else {
      const summary = only.apply(shape,attr,value);
      if (summary !== undefined && typeof summary !== 'string') throw Error('invalid attribute result');
      if (summary) return summary;
    }
    return `${shape.label} updated: ${attr}=${JSON.stringify(value)}`;
  }
}
