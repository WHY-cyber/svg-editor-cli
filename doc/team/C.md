# C · VS Code · 大纲测试与定位

**[留言认领 C](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/2)**　·　搭档 [A · 大纲解析](A.md)　·　[全部岗位](README.md)

负责 `vscode-svg/outline.test.mjs`。用注释、CDATA 和带矩形与文字的 SVG 验证大纲。

**负责文件**　[vscode-svg/outline.test.mjs](../../vscode-svg/outline.test.mjs)

## 从共同版本开始

在空目录中执行，需安装 Git、Node.js 22.12+ 或 24 和 npm。若采用同组共用的开发目录，请先和搭档确认，避免覆盖对方的工作。

```sh
git clone -b lab2 https://github.com/jackiedu1184800934-dotcom/svg-editor-cli.git lab2-c
cd lab2-c
git switch -c team/svg-tests 237ddfa
npm ci
```

## 实际任务

在现有 `vscode-svg/outline.test.mjs` 里用 `node:test` 添加回归测试。**直接使用下面几段 SVG 字符串即可，不依赖编辑器进程或 DSH。**

```xml
<svg><!-- <!DOCTYPE svg> --><g id="flow"/></svg>
```

```xml
<svg><text><![CDATA[<!ENTITY demo>]]></text></svg>
```

```xml
<svg>
  <g id="n1" data-kind="box">
    <rect id="n1-rect" width="160" height="60"/>
    <text id="n1-label">开始</text>
  </g>
</svg>
```

- 前两份在旧版误返回空数组。修好后分别只显示 svg 下的 `g#flow`、`text`，不把注释或 CDATA 里的示例当节点。
- 第三份展示 SVG 编辑器保存的复合图形结构。大纲显示 `svg → g#n1 → rect#n1-rect、text#n1-label`。把换行改成 CRLF，加入多行中文注释，用 `source.slice(start, end)` 核对元素范围。
- 再传入真正的 DTD 声明和未闭合 XML，预期无符号。接着传入完整文件，验证恢复。用[开发宿主](../../vscode-svg/README.md)检查方括号、无 ID 元素和点击定位，记录实际结果。
- 把基线失败用例和原因交给 A。回归测试允许在旧版先失败，合入修复后应全通过，不能为了通过而删除断言。

## 验收与交回

```sh
npm run test:svg
git status --short
git add vscode-svg/outline.test.mjs
git diff --cached --stat
git commit -m "test(vscode): check SVG source ranges and recovery"
```

将个人副本地址、分支 `team/svg-tests`、提交号和实测结果发给 A。由 A 合并你的提交，你不用再给原仓库开第二份 PR。 [推送个人分支和交回方法](submission.md)。请在认领的 Issue 中贴上本组 PR 链接和自己的验证结果。公开材料不用填写姓名或学号。

**答辩准备**　用一个真实跳转展示源位置的价值。为什么无 ID 元素应保留原标签，为什么 box 在大纲里仍是 g？
