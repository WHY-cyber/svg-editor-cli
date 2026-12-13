import { Editor } from '../application/Editor.js';
import { Interpreter } from '../cli/Interpreter.js';
import { NodeFileStore } from '../infrastructure/NodeFileStore.js';
import { SvgCodec } from '../infrastructure/SvgCodec.js';
import builtins from '../plugins/builtins/Builtins.js';
import manifest from '../plugins/builtins/package.json' with { type:'json' };
import { PluginLoader } from './PluginLoader.js';
import { Registry } from './Registry.js';

export class Bootstrap {
  static async base(): Promise<Registry> {
    const registry = new Registry();
    await registry.install(manifest,builtins);
    return registry;
  }
  static async compose(argv: string[], report: (s:string)=>void = console.log): Promise<Registry> {
    const registry = await this.base();
    const loader = new PluginLoader(registry,report);
    if (argv[0]==='--config') await loader.config(argv[1] ?? '');
    else if (argv[0]!=='--base') {
      const {catalog} = await import('./Catalog.js');
      for (const item of catalog) await loader.load(item);
    }
    return registry;
  }
  static interpreter(registry: Registry): Interpreter {
    const editor = new Editor(new NodeFileStore(),new SvgCodec(registry.shapes));
    return new Interpreter(editor, registry.commands);
  }
}
