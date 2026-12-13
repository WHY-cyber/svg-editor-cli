import type { Source } from './PluginLoader.js';
import manifest0 from '../plugins/stats/package.json' with { type:'json' };
import manifest1 from '../plugins/dir/package.json' with { type:'json' };
import manifest2 from '../plugins/box/package.json' with { type:'json' };
import manifest3 from '../plugins/box-label/package.json' with { type:'json' };
import manifest4 from '../plugins/star/package.json' with { type:'json' };

export const catalog: Source[] = [
  {manifest:manifest0, load:()=>import('../plugins/stats/index.js')},
  {manifest:manifest1, load:()=>import('../plugins/dir/index.js')},
  {manifest:manifest2, load:()=>import('../plugins/box/index.js')},
  {manifest:manifest3, load:()=>import('../plugins/box-label/index.js')},
  {manifest:manifest4, load:()=>import('../plugins/star/index.js')},
];
