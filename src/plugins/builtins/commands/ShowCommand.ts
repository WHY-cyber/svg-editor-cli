import { type Command, type Editor, type Arguments } from '../../../application/Public.js';

export class ShowCommand implements Command {
  constructor(private readonly args: Arguments) {}
  execute(editor: Editor): readonly string[] {
    this.args.count(1, 1, 'show <id>'); const drawing = editor.current(); const shape = drawing.find(this.args.at(0));
    return [`${shape.label}  parent=${drawing.parentLabel(shape.id)}`, ...shape.details().map(line => `  ${line}`)];
  }
}
