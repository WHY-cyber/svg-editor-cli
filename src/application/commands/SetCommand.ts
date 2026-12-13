import { Drawing } from '../../domain/Drawing.js';
import { EditCommand } from '../EditCommand.js';
import { Arguments } from '../Arguments.js';
import type { AttributeHandler } from '../Extensions.js';

export class SetCommand extends EditCommand {
  constructor(private readonly args: Arguments, private readonly handlers: readonly AttributeHandler[]) { super(); }
  protected apply(drawing: Drawing): string {
    this.args.count(3,3,'set <id> <attr> <value>');
    const shape = drawing.find(this.args.at(0));
    const attr = this.args.at(1), value = this.args.at(2);
    const matches = this.handlers.filter(h => {
      const hit = h.handles(shape.clone(), attr);
      if (typeof hit !== 'boolean') throw Error('invalid attribute predicate');
      return hit;
    });
    if (matches.length > 1) throw Error(`ambiguous attribute: ${attr}`);
    if (!matches.length) shape.set(attr,value);
    else {
      const summary = matches[0]!.apply(shape,attr,value);
      if (summary !== undefined && typeof summary !== 'string') throw Error('invalid attribute result');
      if (summary) return summary;
    }
    return `${shape.label} updated: ${attr}=${JSON.stringify(value)}`;
  }
}
