# Block Workbench

把一份 Markdown 变成可拖拽的看板：页面、卡片、网格布局都在同一个文件里，Obsidian 之外打开也是正常的 `.md`。

## 核心原则

**你的 Markdown 是唯一真相源。** 看板不是另一个数据库，布局就写在文件里：

```markdown
---
workbench-plugin: on
---

# 第 1 页

## 读书笔记
每一行元数据是一条卡片属性，空行之后是正文。

## 待办
- 和正文一样随便写
```

- 带 `workbench-plugin: on` 的笔记才会以看板打开，其它笔记照旧
- `# 页` → `## 卡片` → 元数据行，外部格式化工具插的空行会被容忍
- 不认识的配置原样留在正文里，不会被静默丢掉

## 使用

- 命令面板 → **Open Workbench**：挑一份文件打开成看板
- **Toggle Workbench / Markdown Mode**：同一份文件在看板与源码之间切换
- 拖拽卡片改顺序、跨页移动；撤销/重做走插件自己的命令，不抢 `Cmd+Z`
- 布局改动写回文件本身，同步、版本管理、别的编辑器都照常

## 命令

| 命令 | 说明 |
|---|---|
| Open Workbench | 选择文件并以看板打开 |
| Toggle Workbench / Markdown Mode | 当前文件在看板 / Markdown 之间切换 |
| Undo Workbench change | 撤销一次布局改动（仅看板视图内可用） |
| Redo Workbench change | 重做 |
| 重新加载组件卡 | 重新执行所有组件卡，改完组件脚本不用重载插件 |

## 组件卡

看板里可以放运行时执行的组件卡（`components/` 目录下的 `.js`），由插件在 vault 里读取后执行，热更新只需重新保存脚本。组件目录在设置里指定（默认 `workbench-components`）。组件不属于插件本体，需要自己准备。

## 安装

- **BRAT**：Add Beta plugin 填 `cloud-bok/block-workbench`
- **手动**：下载 Release 里的 `main.js`、`manifest.json`、`styles.css`，放进 `<vault>/.obsidian/plugins/block-workbench/`

支持桌面与移动端。

## 开发

```bash
npm run dev        # 监听构建
npm run build      # tsc + esbuild
npm run test:parser  # 解析 / 回写往返测试
```

## 许可

MIT
