import type { Plugin, PluginContext } from '../../application/Public.js';
import { BoxAttributes } from './BoxAttributes.js';
import { BoxProvider } from './BoxProvider.js';

export default new class implements Plugin {
  activate(ctx: PluginContext): void {
    ctx.register('shapes','box',new BoxProvider());
    ctx.register('attributes','box-properties',new BoxAttributes());
  }
}();
