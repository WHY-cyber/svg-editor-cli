import type { Command } from '../application/Command.js';
import { Arguments } from '../application/Arguments.js';
import type { Bindings, CommandProvider } from '../application/Extensions.js';

export class CommandRegistry {
  constructor(private readonly commands: ReadonlyMap<string,CommandProvider>, private readonly api: Bindings) {}
  create(name: string, args: readonly string[]): Command {
    const entry = this.commands.get(name);
    if (!entry) throw new Error(`unknown command: ${name}`);
    const command = entry.create(new Arguments(args), this.api);
    if (typeof command?.execute !== 'function') throw Error(`invalid command result: ${name}`);
    return command;
  }
}
