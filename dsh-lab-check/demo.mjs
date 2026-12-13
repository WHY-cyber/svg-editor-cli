import { existsSync, mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
const local='/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh';
const dsh=process.env.DSH_BIN || (existsSync(local)?local:'dsh');
const temp=mkdtempSync(join(tmpdir(),'lab-dsh-'));
const blank=join(temp,'partial');
try {
  mkdirSync(blank);
  writeFileSync(join(blank,'README.md'),'# 只有标题的提交');
  const args=['headless','--patch',resolve('dsh-lab-check/plugin.yml'),'--patch',resolve('dsh-lab-check/demo.yml'),'demo'];
  for (const cwd of [blank,process.cwd()]) {
    const text=execFileSync(dsh,args,{cwd,env:{...process.env,DSH_HOME:join(temp,'profile')},encoding:'utf8',timeout:15000});
    if (!text.includes('[DSH] lab_check') || !text.includes('交付检查')) throw Error('Missing DSH result');
    console.log(cwd===blank?'【对照样例】':'【当前仓库】');
    console.log(text.trim());
    const expected=cwd===blank?'1/8':'8/8';
    if (!text.split(/\r?\n/).includes('交付检查 '+expected)) throw Error('DSH 检查结果与预期不符，预期为 '+expected);
  }
} finally { rmSync(temp,{recursive:true,force:true}); }
