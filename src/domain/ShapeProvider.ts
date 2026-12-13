import type { Shape } from './Shape.js';

export interface ShapeProvider {
  readonly usage: string;
  create(id: string, args: readonly string[]): Shape;
  read(id: string, attributes: ReadonlyMap<string,string>, text: string): Shape;
}
