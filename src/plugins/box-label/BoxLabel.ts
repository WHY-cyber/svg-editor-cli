import type { Shape, TreeDecorator } from '../../application/Public.js';

export class BoxLabel implements TreeDecorator {
  suffix(node?: Shape): string { return node?.type === 'box' ? '(box)' : ''; }
}
