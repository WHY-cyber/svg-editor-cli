import type { Plugin, PluginContext } from '../../application/Public.js';
import { Stats } from './Stats.js';

export default new class implements Plugin {
  activate(ctx: PluginContext): void {
    ctx.register('commands','stats',{usage:'stats',create(args) {
      args.count(0,0,'stats');
      return new Stats();
    }});
  }
}();
