import type { Command } from '../Command.js';
import { Editor } from '../Editor.js';
import { Arguments } from '../Arguments.js';
import { TreeRenderer } from '../TreeRenderer.js';

export class TreeCommand implements Command {
  constructor(private readonly args: Arguments, private readonly renderer: TreeRenderer) {}
  execute(editor: Editor): readonly string[] {
    this.args.count(0, 1, 'tree [id]'); return this.renderer.render(editor.current(), editor.saved(), this.args.values[0]);
  }
}

