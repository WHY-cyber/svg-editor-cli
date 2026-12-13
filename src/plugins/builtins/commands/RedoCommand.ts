import { type Command, type Editor, type Arguments } from '../../../application/Public.js';

export class RedoCommand implements Command {
  constructor(private readonly args: Arguments) {}
  execute(editor: Editor): readonly string[] {
    this.args.count(0, 0, 'redo'); return editor.redo();
  }
}
