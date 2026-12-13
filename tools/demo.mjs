import { readFileSync, existsSync, writeFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { Bootstrap } from '../dist/host/Bootstrap.js';

const chosen=process.argv[2] ?? 'all';
const demo=async(number,label,action)=>{
  if(chosen!=='all' && chosen!==String(number)) return;
  console.log(`\n━━ ${number}  ${label} ━━\n`);
  await action();
};
if(!/^(all|[1-6])$/.test(chosen)) throw Error('请选择 1 至 6 或 all');
const app=async(args=[])=>Bootstrap.interpreter(await Bootstrap.compose(args));
const run=(cli,commands,expected=[])=> {
  const errors=[];
  for(const line of commands) {
    console.log('svg> '+line);
    for(const output of cli.execute(line)){
      console.log(output);
      if(output.startsWith('error:'))errors.push(output);
    }
  }
  assert.deepEqual(errors,expected);
};
const root=process.cwd();
const temp=mkdtempSync(join(tmpdir(),'svg-lab-'));
try {
  await demo(1,'VS Code 文件装饰与大纲',async()=>{
    console.log('以下为 VS Code 扩展宿主的已保存记录');
    console.log(readFileSync('vscode-svg/host-test.log','utf8').trim());
    console.log('打开 doc/images/outline.png 核对第 3 行。现场演示可加 --live。');
    if(process.argv.includes('--live')) {
      const local='/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code';
      execFileSync(existsSync(local)?local:'code',['--new-window','--extensionDevelopmentPath='+resolve('vscode-svg'),resolve('vscode-svg/sample')]);
    }
  });
  await demo(2,'内核与四个扩展点',async()=>{
    const rows=['init','create box n 10 20 160 60 "开始"','tree','stats'];
    console.log('仅原有能力，预期出现两条错误');run(await app(['--base']),rows,
      ['error: unknown shape type: box (is the plugin loaded?)','error: unknown command: stats']);
    console.log('\n启用插件');run(await app(),rows);
  });
  await demo(3,'两种装配与注册回滚',async()=>{
    const a=await app(),b=await app(['--config','plugins.config.json']);
    const compare=cli=>['init','create box n 10 10 160 60 "验证"','tree','stats'].flatMap(x=>cli.execute(x)).join('\n');
    const x=compare(a),y=compare(b);assert.equal(x,y);assert.doesNotMatch(x,/^error:/m);console.log(x+'\nA 与 B 输出一致');
    const config=join(temp,'error.json');
    const items=['stats','absent','stats','dir'].map(name=>({module:name==='absent'?'./absent':resolve('dist/plugins',name)}));
    writeFileSync(config,JSON.stringify({plugins:items}));
    console.log('\n故意加入缺失包并重复注册，检查前后插件是否都可用');
    const errors=[];
    const cli=Bootstrap.interpreter(await Bootstrap.compose(['--config',config],line=>{errors.push(line);console.log(line)}));
    assert.deepEqual(errors,['error: plugin not found: ./absent','error: duplicate registration: commands/stats']);
    process.chdir(temp);
    run(cli,['init','stats','dir']);process.chdir(root);
  });
  await demo(4,'复合图形的修改与保护',async()=>{
    const cli=await app();process.chdir(temp);
    run(cli,['init','create box n1 120 100 160 60 "开始"','save node.svg','set n1 fill #f5a623',
      'set n1 label "处理数据"','tree','undo','tree','delete n1-rect','redo','tree','save node.svg'],
      ['error: protected component: n1-rect']);
    console.log('\n关闭 box 后读回相同文件');
    run(await app(['--base']),['read node.svg','tree','set n1 label X'],['error: unknown attribute: label']);process.chdir(root);
  });
  await demo(5,'统计、目录适配与保存点',async()=>{
    const cli=await app();
    const dir=join(temp,'demo');mkdirSync(dir);process.chdir(dir);mkdirSync('examples');writeFileSync('.note','');
    run(cli,['dir','init','create box b 10 20 160 60 "提问"','save board.svg','tree',
      'set b label "回答"','tree','stats','dir','undo','tree']);
    process.chdir(root);
  });
  await demo(6,'DSH 交付自检与智能体协作',async()=>{
    if (process.argv.includes('--recorded')) {
      console.log('以下为已保存的 DSH 宿主记录');
      console.log(readFileSync('dsh-lab-check/demo.log','utf8'));
    } else execFileSync(process.execPath,['dsh-lab-check/demo.mjs'],{stdio:'inherit'});
  });
}finally{process.chdir(root);rmSync(temp,{recursive:true,force:true});}
