import type { Plugin, PluginContext } from '../../application/Public.js';
import { BoxLabel } from './BoxLabel.js';

export default new class implements Plugin {
  activate(ctx: PluginContext): void { ctx.register('decorators','box-type-label',new BoxLabel()); }
}();
