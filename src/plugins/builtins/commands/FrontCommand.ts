import { type Drawing, EditCommand, type Arguments } from '../../../application/Public.js';

export class FrontCommand extends EditCommand {
  constructor(private readonly args: Arguments) { super(); }
  protected apply(drawing: Drawing): string {
    this.args.count(1, 1, 'front <id>'); const id = this.args.at(0);
    drawing.reorder(id, true); return `${drawing.find(id).label} brought to front`;
  }
}
