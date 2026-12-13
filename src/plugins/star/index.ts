import type { Plugin, PluginContext } from '../../application/Public.js';
import { ModifiedStar } from './ModifiedStar.js';

export default new class implements Plugin {
  activate(ctx: PluginContext): void { ctx.register('decorators','modified-star',new ModifiedStar()); }
}();
