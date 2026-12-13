#!/bin/bash
set -eu
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  export PATH="/opt/homebrew/bin:/usr/local/bin:/Applications/DeepSeek Harness.app/Contents/Resources/runtime/primary-runtime/dependencies/node/bin:$PATH"
fi
if ! command -v node >/dev/null 2>&1; then
  echo '需要 Node.js 22.12 或更高版本。也可以先看 doc/答辩.md。'
  exit 1
fi
if [[ ! -f dist/cli/Main.js || ! -f dsh-lab-check/dist/index.js || ! -f vscode-svg/dist/extension.js ]]; then
  echo '请先按 README 做首次构建（npm ci 和 npm test）。'
  exit 1
fi
echo '1  VS Code 示例        2  SVG 总体架构     3  两种装配'
echo '4  box 与撤销          5  统计与树标签      6  DSH 和 AI 协作'
echo '回车连播六段，输入 r 仅查看 DSH 已保存记录，输入 q 退出。'
while true; do
  read -r -p '选择段号 > ' choice || break
  case "$choice" in
    q|Q) break ;;
    1) node tools/demo.mjs 1 --live ;;
    2|3|4|5) node tools/demo.mjs "$choice" ;;
    6|'') node tools/demo.mjs "${choice:-all}" || echo '现场运行未通过。请查看上方错误，输入 r 可另看第 6 段的历史记录。' >&2 ;;
    r|R) node tools/demo.mjs 6 --recorded ;;
    *) echo '请选 1 到 6，或 q 退出。' ;;
  esac
done
