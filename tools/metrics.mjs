import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import ts from 'typescript-ast';

const git = (...args) => execFileSync('git',args,{encoding:'utf8'});
const target = process.argv[2] ?? 'p2';
const groups = ['内核','装配处','插件','VS Code','DSH'];
const classify = file => file.startsWith('vscode-svg/') ? 3 : file.startsWith('dsh-') ? 4 :
  file.startsWith('src/plugins/') ? 2 : file.startsWith('src/host/') || file==='src/cli/Main.ts' ? 1 : 0;
const roles = {
  AttributeDispatcher:'属性匹配、冲突和回退', ShapeFactory:'按注册键创建和恢复图形',ShapeDefinition:'按参数表实例化叶子或组',ShapeProvider:'图形创建和读回契约',
  Shape:'图形标识、样式和多态行为',Drawing:'文档、ID 唯一性和树结构操作',Value:'数值、文本和 ID 校验',
  Group:'容器与递归操作',GeometryShape:'封装几何字段与变换',Editor:'会话、保存点与 I/O 边界',
  Arguments:'校验参数个数与类型',Command:'命令调用接口',EditCommand:'在工作副本执行并保留快照',History:'历史栈和 I/O 屏障',
  TreeRenderer:'树遍历与行尾标签组合',Extensions:'扩展点与注册契约',Public:'插件公开依赖入口',
  DrawingCodec:'编解码端口',FileStore:'读写端口',SvgCodec:'XML 解析与序列化',NodeFileStore:'磁盘读写适配',
  ImportTransform:'导入坐标归一化',CommandRegistry:'按命令名创建命令',Interpreter:'参数分发和错误归一化',
  Main:'启动入口',Repl:'交互与管道读写',Tokenizer:'按引号和转义分词',Bootstrap:'绑定服务、内置与可选插件',
  Catalog:'代码方式的插件清单',PluginLoader:'解析配置、模块与错误隔离',Registry:'暂存、校验和提交注册',
  Builtins:'装配原有六个类型和十九条命令',Stats:'按 DFS 首次出现顺序统计',Dir:'排序并输出直接子项',
  Directory:'目录读取端口',NodeDirectory:'Node 文件系统适配器',Box:'复合图形和必要部件保护',
  BoxProvider:'构造并恢复复合图形',BoxAttributes:'转发标题和填充色',BoxLabel:'生成类型标签',
  ModifiedStar:'比较保存点与当前子树',Outline:'从 XML 提取符号和位置',SvgBadges:'文件标记',SvgSymbols:'适配文档符号',
  extension:'注册 VS Code 功能',LabCheck:'检查交付文件与链接',LabTool:'在 DSH 注册只读自检工具'
};
function scan(ref) {
  const files = git('ls-tree','-r','--name-only',ref).split('\n').filter(p=>/^(src|vscode-svg\/src|dsh-[^/]+\/src)\/.*\.ts$/.test(p));
  if(!files.length) throw Error('no tracked sources');
  const sums = groups.map(()=>[0,0,0]);
  const rows = files.map(file=>{
    const text=git('show',ref+':'+file);
    const tree=ts.createSourceFile(file,text,ts.ScriptTarget.Latest);
    let cc=0;
    const visit = node=>{
      if (ts.isFunctionLike(node) && node.body) cc++;
      if (ts.isIfStatement(node)||ts.isIterationStatement(node,false)||ts.isCaseClause(node)||
          ts.isConditionalExpression(node)||ts.isCatchClause(node)) cc++;
      if (ts.isBinaryExpression(node) && [ts.SyntaxKind.AmpersandAmpersandToken,ts.SyntaxKind.BarBarToken,ts.SyntaxKind.QuestionQuestionToken].includes(node.operatorToken.kind)) cc++;
      ts.forEachChild(node,visit);
    };
    visit(tree);
    const loc=text.split('\n').length-Number(text.endsWith('\n'));
    const k=classify(file), name=basename(file,'.ts');
    const role=roles[name] ?? (name==='index' ? (file.startsWith('dsh-') ? '接入 DSH 工具注册服务' : '注册 '+file.split('/').at(-2)+' 扩展') :
      name.endsWith('Command') ? '执行 '+name.slice(0,-7).toLowerCase()+' 命令' : name+' 图形行为');
    sums[k][0]++; sums[k][1]+=loc; sums[k][2]+=cc;
    return '| `'+file+'` | '+groups[k]+' | '+role+' | '+loc+' | '+cc+' |';
  });
  sums.push([0,1,2].map(i=>sums[0][i]+sums[1][i]+sums[2][i]));
  return {sums,rows};
}
const a=scan('final'), b=scan(target);
const table=['# 重构指标','', '来源为 Git 中 final 与对照版本的生产 TypeScript 源码。`npm run metrics` 默认对照 p2，也可传入提交。LOC 计物理行，包含注释和空行。圈复杂度用 TypeScript AST 统计，有函数体的函数、方法和箭头函数各计 1，if、循环、case、catch、三元表达式、&&、||、?? 各加 1。统计的是全项目之和。仅统计生产源码，测试、依赖、构建产物与统计脚本不计。','',
'| 范围 | 文件数 前→后 | 行数 前→后 | 圈复杂度 前→后 | 增量 |','|---|---:|---:|---:|---:|'];
[...groups,'CLI 合计'].forEach((g,i)=>{
  const delta=b.sums[i][2]-a.sums[i][2];
  table.push('| '+g+' | '+a.sums[i].map((x,j)=>x+' → '+b.sums[i][j]).join(' | ')+' | '+(delta>0?'+':'')+delta+' |');
});
for(const [heading,version] of [['重构后',b],['final',a]])
  table.push('','## '+heading,'','| 文件 | 范围 | 职责 | 行数 | 圈复杂度 |','|---|---|---|---:|---:|',...version.rows);
mkdirSync('docs/metrics',{recursive:true});
writeFileSync('docs/metrics/README.md',table.join('\n')+'\n');
console.log(table.slice(6,12).join('\n'));
