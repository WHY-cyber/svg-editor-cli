import { Bootstrap } from '../host/Bootstrap.js';
import { Repl } from './Repl.js';

export class Main {
  async run(): Promise<void> {
    const cli = Bootstrap.interpreter(await Bootstrap.compose(process.argv.slice(2)));
    await new Repl(cli).run(process.stdin,process.stdout,Boolean(process.stdin.isTTY));
  }
}
await new Main().run();
