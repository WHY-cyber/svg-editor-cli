import { type Command, type Editor, type Arguments } from '../../../application/Public.js';

export class UndoCommand implements Command {
  constructor(private readonly args: Arguments) {}
  execute(editor: Editor): readonly string[] {
    this.args.count(0, 0, 'undo'); return editor.undo();
  }
}
