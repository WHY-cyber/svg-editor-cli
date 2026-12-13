# SVG 文件标记与原生大纲

在仓库根目录执行 `npm ci` 和 `npm run test:svg`。运行下面的命令，开发宿主只打开示例目录，无需全局安装插件。

```sh
code --extensionDevelopmentPath="$PWD/vscode-svg" "$PWD/vscode-svg/sample"
```

macOS 没有安装 code 命令时可用 `"/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code"` 替换。用文本编辑器打开 example.svg，在资源管理器查看文件标记，展开 Outline → svg → g#flow，点击 rect#start 定位第三行。把 start 改成 edit，暂时删掉结尾的闭合标签，再撤销两次。大纲应依次重命名、清空和恢复。

自动验证可在启动命令中增加 `--extensionTestsPath="$PWD/vscode-svg/host-test.cjs"`，使用单独的 `--user-data-dir` 避免干扰已开窗口。样例文件用于测试，测试不会保存临时编辑。

## 设计

激活时向 [VS Code API](https://code.visualstudio.com/api/references/vscode-api) 注册两个 Provider。宿主管理界面、文件 URI、编辑事件、缓存和跳转，关闭扩展时释放注册句柄。SvgBadges 通过文件类型排除同名目录，仅补充 FileDecoration。它在效果上像 Decorator，实际调用由宿主发起，没有持有原文件对象并转发同一组件接口。SvgSymbols 才是对象适配器，将 Outline 产生的标签、层次与源偏移转换为 DocumentSymbol 和 SelectionRange。

CLI 的 SvgCodec 面向可编辑模型，会自动补 ID，处理坐标变换并拒绝不支持的图形。大纲要保留原位置和无 ID 元素，因此只复用 xmldom 和深度优先遍历思路。解析期间禁用 DTD 和实体声明，XML 暂不完整时返回空数组。
