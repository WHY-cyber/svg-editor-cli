import type { Plugin, PluginContext } from '../../application/Public.js';
import { Dir } from './Dir.js';
import { NodeDirectory } from './NodeDirectory.js';

export default new class implements Plugin {
  activate(ctx: PluginContext): void {
    ctx.register('commands','dir',{usage:'dir',create(args) {
      args.count(0,0,'dir');
      return new Dir(new NodeDirectory());
    }});
  }
}();
