# Lab2 · 三个双人组认领页

**六人一组交作业，内部两人负责一部分。** 六个岗位全部开放，组长和其他成员一样自由选择，每人认领一项。每对由一人汇总本组改动，组长最后统一验收三份 PR。

## 先选岗位，再留言

1. 看“任务书”了解工作量，再点“认领入口”查看评论。
2. 没有人认领时留言 `我认领 A`，把 A 换成自己的岗位字母。以本组第一条未撤回的认领留言为准。认领后 Issue 仍会显示 Open，请以评论判断。公开留言不写姓名、学号。
3. 和搭档确认谁负责实现、谁负责测试。两人互查，向原仓库的 **lab2** 合交一个 PR。把同一个 PR 链接贴回各自的 Issue。

| 双人组 | 任务书 | 本人交付内容 | 认领入口 |
|---|---|---|---|
| VS Code | [A · 大纲解析](A.md) | 修复合法注释与 CDATA 造成的大纲消失，汇总本组 PR | [留言认领 A](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/1) |
| VS Code | [C · 大纲测试](C.md) | 验证源码跳转、复合图形层级和错误恢复，交给 A | [留言认领 C](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/2) |
| SVG 编辑器 | [B · 插件注册](B.md) | 拒绝错误的 prepare，验证整包回滚，汇总本组 PR | [留言认领 B](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/3) |
| SVG 编辑器 | [F · 架构与回归测试](F.md) | 复核调用路径，跑两个案例，任选一个写自动化测试，交给 B | [留言认领 F](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/6) |
| DSH | [E · 工具实现](E.md) | 缺少截图时准确指出文件，汇总本组 PR | [留言认领 E](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/4) |
| DSH | [D · 缺件测试](D.md) | 构造缺图、坏图、缺会话材料样例，交给 E | [留言认领 D](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/issues/5) |

[共同开发起点 237ddfa](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/tree/237ddfa6a495725fc69cf5c36c9aaadf8d96aaa3) · [交回代码步骤](submission.md) · [查看本组的合并请求](https://github.com/jackiedu1184800934-dotcom/svg-editor-cli/pulls) · [设计与架构报告](../README.md)

## 选岗时看什么

- **想从可视化效果入手**，看 VS Code 组。A 调整解析逻辑，C 在现有测试文件里添加 SVG 样例并演示跳转。
- **想接触文件检查和智能体工具**，看 DSH 组。E 实现检查，D 用临时文件构造正反例并验证。
- **想深入讲架构与事务**，看 SVG 组。B 处理加载与回滚，F 负责跨命令验证与设计分析。

## 三部分的关系

- **VS Code** 是现成的编辑器。扩展给 SVG 文件加方括号，并把元素层级转换成能点击定位的大纲。
- **SVG 编辑器** 是我们重构的命令行程序，重点解释四个扩展点怎样减少新增插件时对内核的修改。它保存的 SVG 文件可以拿给 VS Code 组当示例。
- **DeepSeek Harness（DSH）** 是智能体运行平台。我们写的 `lab_check` 工具只读核对项目的交付材料。它不会调用另外两套程序，也不会判断作业分数。

三组共用仓库、依赖和测试入口，各自演示。VS Code 组和 DSH 组不用等对方实现新功能，仓库里已有可用的 SVG、截图和日志。答辩时 SVG 组重点讲架构，另外两组分别说明如何在宿主里扩展功能。

## 最后交什么

每对交一份 PR、测试结果、一项设计取舍和一个可演示的例子。个人贡献以实际记录为准。组长统一复测并核对最终 `p2`，按课程通知提交一份含组号、成员和三个代码地址的 README，提前备好设计分析、实机证据和智能体协作记录。
