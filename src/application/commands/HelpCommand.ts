import type { Command } from '../Command.js';
import { Arguments } from '../Arguments.js';

export class HelpCommand implements Command {
  constructor(private readonly args: Arguments, private readonly usages: readonly string[], private readonly shapes: readonly string[]) {}
  execute(): readonly string[] {
    this.args.count(0, 0, 'help');
    return [...this.usages, '', 'Shapes:',
      ...this.shapes,
      'set: fill, stroke, stroke-width, shape geometry; text also accepts text.',
      'Comments start with #. Use double quotes for spaces; EOF (Ctrl+D) exits.'];
  }
}
