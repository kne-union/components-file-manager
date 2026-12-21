### FileSystem

| 属性名 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| virtualScroll | 是否开启虚拟分页滚动（大目录按需拉页）；默认开启，可传 `false` 回退整树加载 | boolean | `true` |
| type | 业务域（必填） | string | - |
| title | 根目录标题 | string | - |
| folderApis | 自定义文件夹 API | object | 默认走 fileManager.folder* |
| toolbarExtra | 顶部菜单扩展（接在上传/新建文件夹后） | ReactNode \| `({ selectedEntries, currentPath, parentId, reload, clearSelection }) => ReactNode` | - |
| propertiesPanel | 右侧属性面板（透传核心 FileSystem） | boolean \| ReactNode \| `({ selectedEntries, index, currentPath, close, actions, onAction, defaultActions }) => ReactNode` | true |
| propertiesActions | 属性面板操作按钮 | `false` \| `ActionItem[]` \| `(ctx) => ActionItem[]` \| `{ list?, replace?, ...ButtonGroupProps }` | 内置默认操作 |
| onPropertiesAction | 属性面板操作回调；传入则覆盖业务默认处理 | `(key, { entry, selectedEntries, clearSelection, currentPath }) => void` | 内置查看/替换/重命名/下载/移动/删除 |
| onFileOpen | 打开文件 | function | 弹窗预览 |
| onSelectionChange | 选中变化 | function(entries) | - |

可用 `components-core:File@FileSystem` 的 `FileSystem.PropertiesPanel.Default / InfoRow / Section / Actions` 扩展属性显示（`extraInfo` / `extraSections`）。

#### propertiesActions

| 取值 | 行为 |
| --- | --- |
| `false` | 关闭操作区 |
| `ActionItem[]` | 按 `key` 与默认项合并；`{ key, hidden: true }` 可关掉单项；新 `key` 追加 |
| `(ctx) => ActionItem[]` | 完全自定义；`ctx` 含 `defaultActions` / `selectedEntries` / `onAction` 等 |
| `{ list, replace?, ... }` | `replace: true` 时用 `list` 替换默认，否则按 `key` 合并；其余字段透传 ButtonGroup（如 `showLength`） |

默认操作 key：`view` / `replace` / `rename` / `download` / `move` / `copy` / `delete`（按选中项种类过滤）。外露 `showLength=2`，其余进「更多」。

#### folder API（fileManager）

| 接口 | 方法 | 路径 |
| --- | --- | --- |
| folderTree | GET | `{prefix}/folder/tree`（`kind=folder` 仅文件夹） |
| folderList | POST | `{prefix}/folder/list`（`parentId` + `currentPage` + `perPage` + 可选 `keyword` → `{ pageData, totalCount }`） |
| folderMkdir | POST | `{prefix}/folder/mkdir` |
| folderUpload | POST | `{prefix}/folder/upload`（query：`path`，空为根目录） |
| folderRemove | POST | `{prefix}/folder/remove` |
| folderMove | POST | `{prefix}/folder/move` |
| folderCopy | POST | `{prefix}/folder/copy` |
| folderRename | POST | `{prefix}/folder/rename` |
| folderAddFiles | POST | `{prefix}/folder/add-files` |

#### 宿主上传方法

上传、替换都只依赖宿主 preset 的统一上传方法 `apis.file.upload`，是否直传对象存储由宿主决定；组件本身不依赖上传 SDK。

| 操作 | 有 `apis.file.upload` 时 | 未提供时回退 |
| --- | --- | --- |
| 上传文件 | 调用 `apis.file.upload({ file, path, type })`；`path` 为当前目录路径、`type` 为文件系统业务域，宿主需透传给服务端以挂载到当前目录 | `folderUpload` |
| 替换 | 先 `apis.file.upload({ file })` 得到新文件 id，再调用 `replaceFileFrom`（body `{ id, sourceId }`）用新文件覆盖原文件，文件 id 不变；服务端随后清理新文件的临时记录与自动挂载节点（`@kne/fastify-file-manager` ≥ 3.3.7） | `replaceFile` |

经 `apis.file.upload` 上传的文件以 linked 节点挂到当前目录（与文件库「加入文件系统」一致），删除该节点不会删除文件库中的文件。

#### 批量下载

| 选中项 | 行为 |
| --- | --- |
| 仅一个文件 | 菜单显示「下载」，通过 `getFile`（`file-id/{id}`）直接下载原文件，不打包 |
| 单个文件夹 | `downloadFiles` 打包，命名为「文件夹名.zip」 |
| 多项 | `downloadFiles` 打包，命名为「首项名称等 N 项.zip」（文件名去扩展名） |

#### 缩略图

`fileManager.getThumbnails`（POST `{prefix}/thumbnails`，需 `@kne/fastify-file-manager` ≥ 3.2.0）存在时，文件图标替换为服务端缩略图。同一轮渲染内的文件合并成一批（每批最多 10 个，同时最多 2 批在途），一屏只发少量请求。依赖核心 FileSystem 支持 `renderEntryIcon`（`components-core` 未支持时自动忽略）。

静默回退：加载中、结果为 `none`（类型不支持 / 生成失败 / 文件不存在）时显示原类型图标且不再请求；`pending` 每秒重试，最多 5 次后按无缩略图处理；接口路由不存在（旧版 3.1.x 服务端返回 404）、响应非 JSON 或 `code` 不为 0 时本页面内停止请求；均不弹错误提示。

节点：`options.kind` 为 `file` \| `folder`；文件节点含 `options.fileId`。`options.linked: true` 表示挂载自文件库（删除树节点不删文件实体）。

后端文件夹鉴权使用 `getAuthenticate(action)`，在 hook 内读取 `request` 的 `type`。
