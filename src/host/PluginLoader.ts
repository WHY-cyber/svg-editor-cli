import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve as resolveImport } from 'import-meta-resolve';
import type { Options, Plugin } from '../application/Extensions.js';
import type { Manifest } from './Registry.js';
import { Registry } from './Registry.js';

type Config = {module:string; enabled?:boolean; options?:Options};
export type Source = {
  manifest: Manifest;
  load: () => Promise<{default?: Plugin}>;
  options?: Options;
};

export class PluginLoader {
  constructor(readonly registry: Registry, private readonly report: (text:string)=>void = console.log) {}
  private fail(e: unknown): void {
    this.report('error: ' + (e instanceof Error ? e.message : String(e)).replace(/[\r\n\u2028\u2029]+/g,' '));
  }
  async load(source: Source, id = source.manifest.name): Promise<void> {
    let module;
    try { module = await source.load(); }
    catch (e) {
      this.fail(`plugin failed to activate: ${source.manifest.name} (${e instanceof Error ? e.message : e})`);
      return;
    }
    if (!module.default) { this.fail('plugin has no default export: '+id); return; }
    try { await this.registry.install(source.manifest, module.default, source.options); }
    catch (e) { this.fail(e); }
  }
  private resolve(entry: Config, file: string): Source {
    const id = entry.module;
    const local = id.startsWith('.') || isAbsolute(id);
    let target: string;
    try {
      // Directory paths in the lab use package.json main. Bare names use ESM import conditions.
      target = local ? createRequire(file).resolve(id)
        : fileURLToPath(resolveImport(id,pathToFileURL(file).href));
    } catch (e) {
      const code = (e as NodeJS.ErrnoException).code;
      if ((local && existsSync(resolve(dirname(file),id))) ||
          (code !== 'ERR_MODULE_NOT_FOUND' && code !== 'MODULE_NOT_FOUND'))
        throw Error(`plugin failed to activate: ${id} (invalid package entry)`);
      throw Error('plugin not found: '+id);
    }
    if (!statSync(target,{throwIfNoEntry:false})?.isFile()) throw Error('plugin not found: '+id);
    let dir = dirname(target);
    while (!existsSync(join(dir,'package.json')) && dirname(dir)!==dir) dir=dirname(dir);
    let manifest: Manifest;
    try {
      manifest = JSON.parse(readFileSync(join(dir,'package.json'),'utf8'));
      if (typeof manifest.name !== 'string' || !manifest.name) throw Error();
    } catch { throw Error(`plugin failed to activate: ${id} (invalid package.json)`); }
    return {manifest,load:()=>import(pathToFileURL(target).href),options:entry.options};
  }
  async config(file: string): Promise<void> {
    let entries: Config[];
    try {
      const parsed = JSON.parse(readFileSync(file,'utf8'));
      entries = parsed.plugins;
      if (!Array.isArray(entries) || !entries.every(e => e && typeof e.module==='string' && e.module.trim()
        && (e.enabled===undefined || typeof e.enabled==='boolean')
        && (e.options===undefined || (e.options && typeof e.options==='object' && !Array.isArray(e.options)))))
        throw Error();
    } catch { this.fail('invalid plugin config'); return; }
    for (const entry of entries) {
      if (entry.enabled === false) continue;
      try { await this.load(this.resolve(entry,resolve(file)),entry.module); }
      catch (e) { this.fail(e); }
    }
  }
}
