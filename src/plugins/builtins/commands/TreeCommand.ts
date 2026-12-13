import { type Command, type Editor, type Arguments, type TreeRenderer } from '../../../application/Public.js';

export class TreeCommand implements Command {
  constructor(private readonly args: Arguments, private readonly renderer: TreeRenderer) {}
  execute(editor: Editor): readonly string[] {
    this.args.count(0, 1, 'tree [id]'); return this.renderer.render(editor.current(), editor.saved(), this.args.values[0]);
  }
}
