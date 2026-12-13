import { type Command, type Editor, type Arguments } from '../../../application/Public.js';

export class ReadCommand implements Command {
  constructor(private readonly args: Arguments) {}
  execute(editor: Editor): readonly string[] {
    this.args.count(1, 1, 'read <file.svg>'); return editor.read(this.args.at(0));
  }
}
