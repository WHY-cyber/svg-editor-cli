import { lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** A fixed list of local evidence. Never execute code or follow symlinks in a submission. */
export class LabCheck {
  constructor(private readonly root: string) {}
  private read(file: string): string {
    try {
      let target=this.root;
      for (const part of file.split('/')) {
        target=join(target,part);
        if (lstatSync(target).isSymbolicLink()) return '';
      }
      const stat=lstatSync(target);
      if (!stat.isFile() || stat.size>512*1024) return '';
      return readFileSync(target,'utf8').trim();
    } catch { return ''; }
  }
  run(): string {
    const readme=this.read('README.md'), report=this.read('doc/README.md');
    const links=new Set(Array.from(readme.matchAll(/\]\((https:\/\/github\.com\/[^)\s]+)\)/g),m=>m[1]!));
    let configured=false;
    try {
      const plugins=JSON.parse(this.read('plugins.config.json')).plugins;
      configured=Array.isArray(plugins) && plugins.length>0 && plugins.every(p=>
        typeof p?.module==='string' && p.module.trim() &&
        (p.enabled===undefined || typeof p.enabled==='boolean') &&
        (p.options===undefined || (p.options && typeof p.options==='object' && !Array.isArray(p.options))));
    } catch { /* a broken JSON file must produce a finding, not terminate the agent */ }
    const rules: [boolean,string][]=[
      [!!readme,'README.md 有内容'],
      [['vscode-svg','src','dsh-lab-check'].every(dir=>[...links].some(link=>link.endsWith('/'+dir))),'README 含三部分 GitHub 目录链接'],
      [configured,'plugins.config.json 含有效模块条目'],
      [new Set(report.match(/^### ADR-\d+/gm)).size>=3,'doc/README.md 含至少三条不同编号的 ADR'],
      [['architecture.puml','architecture-p2.puml'].every(f=>/^@startuml\b[\s\S]+@enduml$/m.test(this.read('doc/'+f))),'重构前后两份 PlantUML'],
      [this.read('docs/metrics/README.md').includes('CLI 合计'),'代码指标汇总'],
      [['cli-1','box','extra'].every(n=>['txt','expected'].every(ext=>!!this.read('doc/transcript/'+n+'.'+ext))),'核心会话输入与预期输出'],
      [!!this.read('vscode-svg/host-test.log') && !!this.read('vscode-svg/sample/example.svg'),'VS Code 样例与宿主运行记录']
    ];
    return ['交付检查 '+rules.filter(([ok])=>ok).length+'/'+rules.length,
      ...rules.map(([ok,label])=>(ok?'[已找到] ':'[待补] ')+label),
      '请另行核对组号、成员、链接权限、截图和测试结果。此工具只核查材料，不判分。'].join('\n');
  }
}
