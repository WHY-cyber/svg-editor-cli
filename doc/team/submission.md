# 每个双人组交回一份 PR

[回任务页](README.md) · [原仓库](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli) · [GitHub 跨仓库 PR 操作图示](https://docs.github.com/zh/pull-requests/how-tos/create-pull-requests/creating-a-pull-request-from-a-fork)

PR 是请求将改动合回原仓库的申请。**A 汇总 C 的测试，B 汇总 F 的测试，E 汇总 D 的测试。** 三份 PR 都以 `lab2` 为目标。下面的命令接着各自任务书操作。建议先在小组里约定合并顺序，留给下一组同步指标的时间。

## 1　个人先提交到自己的副本

用本人账号在[原仓库](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli)点 Fork，已有副本可直接用。按任务书在自己分支上完成提交。下面的 YOUR_ID 换成自己的 GitHub 用户名。每个本地目录只需添加一次 mine。若已添加，可用 `git remote -v` 核对。

```sh
git remote add mine https://github.com/YOUR_ID/svg-editor-cli.git
git push -u mine HEAD
git rev-parse --short HEAD
```

C、F、D 把个人副本地址、任务分支、提交号发给各自搭档。收到反馈继续在原分支补改，重新推送并通知搭档。若两人已经在同一分支协作，确认双方提交都在分支里，直接进入第 3 步。

## 2　A、B、E 各自汇总搭档的测试

先检查个人工作区干净，确认提交号和文件范围，确认后再合并。只执行自己组的命令。保留搭档提交的原作者。

**A 在 team/svg-outline 上操作**　把 PARTNER_ID 换成 C 的账号。

```sh
git fetch https://github.com/PARTNER_ID/svg-editor-cli.git team/svg-tests
git log -1 --oneline FETCH_HEAD
git diff --stat 237ddfa FETCH_HEAD
git merge --no-ff --no-edit FETCH_HEAD
npm run test:svg
```

**B 在 team/plugin-check 上操作**　把 PARTNER_ID 换成 F 的账号。

```sh
git fetch https://github.com/PARTNER_ID/svg-editor-cli.git team/svg-regression
git log -1 --oneline FETCH_HEAD
git diff --stat 237ddfa FETCH_HEAD
git merge --no-ff --no-edit FETCH_HEAD
npm test
```

**E 在 team/dsh-evidence 上操作**　把 PARTNER_ID 换成 D 的账号。

```sh
git fetch https://github.com/PARTNER_ID/svg-editor-cli.git team/dsh-tests
git log -1 --oneline FETCH_HEAD
git diff --stat 237ddfa FETCH_HEAD
git merge --no-ff --no-edit FETCH_HEAD
npm run test:dsh
```

## 3　A、B、E 复测各自组的成果

在各自汇总分支中，先将双方改动提交完整，再同步最新 lab2。此处 origin 指原仓库。不要把本地 main 合进来。

```sh
git fetch origin lab2
git merge --no-edit origin/lab2
npm test
npm run audit:history
node tools/metrics.mjs HEAD
git diff -- docs/metrics/README.md
```

检查通过后，如统计表有差异，执行下面两行。用 HEAD 生成当前代码的指标，直接运行 npm run metrics 默认读取仍未更新的 p2。

```sh
git add docs/metrics/README.md
git commit -m "docs: refresh metrics for the reviewed changes"
```

若合并冲突，先停下核对冲突文件，不要覆盖同学的源码。仅统计表冲突时，可用 `node tools/metrics.mjs HEAD` 生成临时表并暂存它，完成合并提交后，再运行上述复测及指标命令，以合并后的 HEAD 为准。不要手填指标。

## 4　只开一份合并请求

执行 `git push mine HEAD`。到[原仓库比较页](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/compare)，点 **compare across forks**，左侧选原仓库 **lab2**，右侧选自己的副本和本组汇总分支。检查 Files changed，确认无个人资料后创建 PR。后续补改继续推同一分支。

| 谁开 PR | 汇总分支 | 在 PR 说明里引用 |
|---|---|---|
| A | `team/svg-outline` | #1 和 #2 |
| B | `team/plugin-check` | #3 和 #6 |
| E | `team/dsh-evidence` | #4 和 #5 |

在说明里列出两人的实际分工、改动前后、测试结果、未验证的部分、演示步骤和设计取舍。使用智能体时附上如何检查建议。每人回自己的认领页贴上 PR 链接。由组长统一审核合并，成员不改 `main`、`final` 或 `p2`。
