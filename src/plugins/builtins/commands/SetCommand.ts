import { type Drawing, EditCommand, type Arguments, type AttributeDispatcher } from '../../../application/Public.js';

export class SetCommand extends EditCommand {
  constructor(private readonly args: Arguments, private readonly dispatcher: AttributeDispatcher) { super(); }
  protected apply(drawing: Drawing): string {
    this.args.count(3,3,'set <id> <attr> <value>');
    return this.dispatcher.set(drawing.find(this.args.at(0)),this.args.at(1),this.args.at(2));
  }
}
