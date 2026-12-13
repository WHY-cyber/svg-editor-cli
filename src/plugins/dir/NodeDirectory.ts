import { readdirSync } from 'node:fs';
import type { Directory } from './Directory.js';

export class NodeDirectory implements Directory {
  cwd(): string { return process.cwd(); }
  entries(path: string) {
    return readdirSync(path,{withFileTypes:true}).map(e=>({name:e.name,directory:e.isDirectory()}));
  }
}
