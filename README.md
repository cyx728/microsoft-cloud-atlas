# Microsoft 云图谱

[打开交互图谱](https://cyx728.github.io/microsoft-cloud-atlas/) · [四层完整网络](https://cyx728.github.io/microsoft-cloud-atlas/#map/home/entra/graph/4) · [Entra 详解](https://cyx728.github.io/microsoft-cloud-atlas/#guide/model) · [权限实验室](https://cyx728.github.io/microsoft-cloud-atlas/#lab/test/file)

这是一份中文交互式学习工具。它用 365 个节点梳理 Microsoft Entra、Azure、Microsoft Graph、Microsoft 365、SharePoint、OneDrive、Teams、Power Platform 和安全治理之间的关系。

## 使用方法

- 在「组织全景」切换 1 到 4 层，分别显示 12、126、314 和 365 个节点。第 4 层将所有节点放在同一张可缩放画布上。
- 选择「放大分支」查看某个主题。悬停查看路径与相关对象，点击打开权限说明、示例和参考资料。按 `0` 可在画布内恢复全图。
- 按 `Ctrl K` 或 `/` 检索资源名称、权限或英文术语。在「全部资源」中可单独筛选此次新增的 208 个节点。
- 「Entra 详解」用 11 个章节解释应用定义、企业应用、对象标识、同意记录、工作负载和身份治理。
- 「权限实验室」提供 14 个可切换条件的案例及 39 项角色与身份对照。模拟仅覆盖各案例明确列出的条件。
- 可将当前图谱导出为 SVG。浏览器本地保存主题和收藏。

## 内容边界

示例为通用教学情境。连线表示主题路径与资源关联，不能据此推导某个组织实际拥有的许可、角色或访问权。站点无需登录，没有后台服务，也不查询 Microsoft 账号或组织数据。点击参考文档会在新标签页打开微软网站。

## 本地查看和维护

直接在浏览器中打开 [docs/index.html](docs/index.html) 即可离线使用。修改源文件后，在仓库根目录使用 Node.js 22 或更高版本运行以下命令。构建只使用 Node.js 内置模块。

```sh
node build.mjs --check
node build.mjs
```

构建会检查节点与参考资料之间的引用，预计算不同屏幕比例下的网络布局，然后生成一个包含样式、脚本和图标的 HTML 文件。GitHub Pages 的发布源为 `main` 分支的 `/docs` 目录。

| 文件 | 内容 |
| --- | --- |
| `src/identity.txt`、`cloud.txt`、`office.txt`、`control.txt` | 基础知识条目与主题分类 |
| `src/expansion.txt` | 带上级路径的补充条目 |
| `src/references.txt`、`src/extra-references.txt` | 微软官方资料索引 |
| `src/map.js`、`layers.js`、`network.js`、`layouts.js` | 图谱交互与网络布局 |
| `src/guide.js`、`lab.js` | 交互讲解和权限模拟 |

## 资料与图标

内容附有 289 条 Microsoft Learn 或 Microsoft Support 参考资料，核对日期为 2026 年 12 月 29 日。产品名称、功能和许可要求可能发生变化，请以当前官方文档为准。

本项目为独立学习工具。Microsoft 及相关产品名称和标志归其权利人所有。微软产品图标只用于本项目的架构图与教学说明，使用时请参阅 [Azure 图标](https://learn.microsoft.com/en-us/azure/architecture/icons/)、[Microsoft Entra 图标](https://learn.microsoft.com/en-us/entra/architecture/architecture-icons)和 [Microsoft 365 架构资料](https://learn.microsoft.com/en-us/previous-versions/microsoft-365/solutions/architecture-icons-templates)中的说明。
