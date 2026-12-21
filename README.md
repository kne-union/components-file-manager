<!--START_SECTION:DOC_MD-->

# FileListPage

### 概述

文件管理页面，基于新版 TablePage、@kne/app-children-router 与 @kne/react-intl。左侧双菜单切换「文件库」与「文件系统」（默认 type=`admin-file-system`），支持列表查询、预览、重命名、替换、删除，以及批量加入 FileSystem 文件夹。


### 示例(全屏)

#### 示例代码

- 基础用法
- 完整文件管理页面：左侧「文件库 / 文件系统」菜单；文件库支持关键词搜索、多条件筛选、预览下载、重命名、替换上传、单条删除、批量删除、批量下载压缩包、批量加入文件系统
- _FileListPage(@components/FileListPage),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader),reactRouterDom(react-router-dom)

```jsx
const { default: FileListPage } = _FileListPage;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;
const { Route, Routes, Navigate } = reactRouterDom;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout']
})(({ remoteModules }) => {
  const [PureGlobal, Layout] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <Routes>
          <Route
            path="/FileListPage/*"
            element={
              <FileListPage
                baseUrl="/FileListPage"
                type="admin-file-system"
                pageProps={{
                  menuFixed: false,
                  title: '文件管理'
                }}
              />
            }
          />
          <Route path="*" element={<Navigate to="/FileListPage" replace />} />
        </Routes>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

- 列表页 List
- 直接使用 List 子组件渲染文件列表，适合嵌入已有路由、不需要 AppChildrenRouter 包裹的场景
- _FileListPage(@components/FileListPage),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { List } = _FileListPage;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const ListExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout']
})(({ remoteModules }) => {
  const [PureGlobal, Layout] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <List
          baseUrl="/FileListPage"
          type="admin-file-system"
          pageProps={{
            menuFixed: false,
            title: '文件列表'
          }}
        />
      </Layout>
    </PureGlobal>
  );
});

render(<ListExample />);

```

- 表格列配置
- 使用 getColumns 获取文件列表列配置，可自定义国际化文案、预览与访问地址生成逻辑
- _FileListPage(@components/FileListPage),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { getColumns } = _FileListPage;
const { default: mockPreset, fileList } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const GetColumnsExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout@TablePage', 'components-core:Layout']
})(({ remoteModules }) => {
  const [PureGlobal, TablePage, Layout] = remoteModules;

  const formatMessage = ({ id }) => {
    const messages = {
      ID: 'ID',
      Filename: '文件名',
      FileSize: '文件大小',
      Namespace: '来源',
      MimeType: '文件类型',
      AccessUrl: '访问地址',
      CreatedAt: '创建时间',
      UpdatedAt: '更新时间'
    };
    return messages[id] || id;
  };

  const columns = getColumns({
    formatMessage,
    preview: item => {
      console.log('preview', item);
    },
    getUrl: item => &#96;/api/v1/static/file-id/${item.id}&#96;
  });

  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <TablePage
          isNext
          loader={() => {
            return new Promise(resolve => {
              setTimeout(() => {
                resolve(fileList.data);
              }, 500);
            });
          }}
          columns={columns}
          pagination={{ paramsType: 'data' }}
          name="file-manager-columns-demo"
        />
      </Layout>
    </PureGlobal>
  );
});

render(<GetColumnsExample />);

```

### API

#### FileListPage

文件管理页面入口组件，内部通过 `@kne/app-children-router` 挂载「文件库」与「文件系统」双路由。

| 属性名    | 说明                                                                 | 类型      | 默认值                |
| --------- | -------------------------------------------------------------------- | --------- | --------------------- |
| baseUrl   | 路由基础路径，传给 AppChildrenRouter                                 | string    | -                     |
| type      | 文件系统业务域，传给 FileSystem；批量「加入文件系统」不传 type，走后端 defaultFolderType | string    | `'admin-file-system'` |
| pageProps | 透传给 List / FileSystemPage 的 page 配置（如 title、menu、menuFixed） | object    | `{}`                  |
| renderCard | 透传给 List，见下方 List 说明                                       | boolean \| function \| string \| null | 内置文件卡片 |
| children  | 路由未匹配时的兜底内容                                               | ReactNode | -                     |

路由：

- `index` / 默认 → 文件库 `List`
- `filesystem` → `FileSystemPage`

左侧菜单由 List / FileSystemPage 共用（可用 `pageProps.menu` 覆盖）。

#### List

文件列表子组件，基于 `components-core:Layout@TablePage`（`isNext`）实现。

| 属性名    | 说明                                       | 类型   | 默认值 |
| --------- | ------------------------------------------ | ------ | ------ |
| baseUrl   | 路由基础路径（用于菜单跳转）               | string | -      |
| pageProps | 透传给 TablePage 的 page 配置              | object | `{}`   |
| renderCard | PC 卡片视图，透传 TablePage `renderCard`；默认内置文件网格卡片（预览图、文件名、后缀/大小/时间、勾选与操作），可传 `true` 用 TablePage 默认卡片、function 自定义、`false` / `null` 关闭 | boolean \| function \| string \| null | 内置文件卡片 |

##### 核心能力

- 左侧菜单：文件库 / 文件系统
- 关键词搜索（文件名）
- 筛选：ID、来源、大小区间、创建/更新时间
- 行选择与批量删除
- 批量下载压缩包：单个文件命名为「文件名（去扩展名）.zip」，多个为「首个文件名等 N 项.zip」
- 批量加入文件系统（选目标文件夹，挂载为 linked 节点；不传 type，走后端 defaultFolderType）
- 添加文件（上传弹窗）
- 行操作：更新（替换上传）、重命名、删除
- 文件预览与下载
- PC 表格 / 卡片视图切换（`renderCard`，切换状态按 `file-manager-list` 存 localStorage）；PC 端表格与卡片均使用分页（`forcePagination`），移动端保持触底下拉加载
- 悬停 ID、文件名展示文件信息卡片：缩略图/类型图标、文件名、后缀、大小、ID（可复制）、文件类型、来源、创建/更新时间

##### 依赖的 preset.apis.fileManager

| 接口           | 说明                                                         |
| -------------- | ------------------------------------------------------------ |
| getFileList    | 文件分页列表（POST，body 含 filter / currentPage / perPage） |
| deleteFiles    | 删除文件（body.ids）                                         |
| downloadFiles  | 批量下载压缩包（body.ids、filename，返回 zip 流）            |
| renameFile     | 重命名（body.id / filename）                                 |
| replaceFile    | 替换文件（query.id + form 文件）；宿主未提供 `preset.apis.file.upload` 时行操作「更新」走本接口 |
| replaceFileFrom | 用已上传文件替换（body `{ id, sourceId }`，id 不变）；行操作「更新」先 `apis.file.upload({ file })` 再调用本接口（`@kne/fastify-file-manager` ≥ 3.3.7） |
| getFileUrl     | 访问地址模板（`/file-url/{id}`）                             |
| getThumbnails  | 缩略图（POST `/thumbnails`，body.ids 最多 10 个，可选）；文件名前与移动端卡片默认显示文件类型图标，取到缩略图后替换，无缩略图时保持图标 |
| upload         | 上传接口（添加文件）                                         |
| folderTree     | 获取文件夹树（批量加入时选目标）                             |
| folderAddFiles | 将文件库文件以 linked 节点加入指定文件夹                     |

#### FileSystemPage

文件系统子页面，渲染带双菜单的 Layout Page + FileSystem。

| 属性名    | 说明                         | 类型   | 默认值                |
| --------- | ---------------------------- | ------ | --------------------- |
| baseUrl   | 路由基础路径（用于菜单跳转） | string | -                     |
| type      | FileSystem 业务域            | string | `'admin-file-system'` |
| pageProps | 透传给 Layout@Page 的配置    | object | `{}`                  |

#### getColumns

生成文件列表列配置。

| 参数名        | 说明               | 类型                     | 默认值 |
| ------------- | ------------------ | ------------------------ | ------ |
| formatMessage | 国际化格式化函数   | `(descriptor) => string` | -      |
| preview       | 点击文件名预览回调 | `(item) => void`         | -      |
| getUrl        | 生成访问地址       | `(item) => string`       | -      |
| thumbnailLoader | 缩略图加载器；取到缩略图时替换文件名前的类型图标 | object | -      |

返回值：TablePage columns 配置数组。

`filename` 列始终以 24px 文件类型图标占位（按文件后缀取图标），缩略图可用时替换为同尺寸图片，加载失败或服务端不支持时回退为图标；`mimetype`（文件类型）列默认宽度 200px 且单行省略，超长 MIME 悬停显示完整内容。

#### ColumnsLoader

带国际化注入的列配置加载器，用法：

```jsx
<ColumnsLoader>
  {getColumns => {
    const columns = getColumns({ preview, getUrl });
    return <TablePage columns={columns} />;
  }}
</ColumnsLoader>
```

#### 数据结构

```javascript
{
  id: string,          // 文件 ID（uuid）
  filename: string,    // 文件名
  size: number,        // 字节大小
  namespace: string,   // 来源/命名空间
  mimetype: string,    // MIME 类型
  createdAt: string,   // 创建时间
  updatedAt: string    // 更新时间
}
```

#### 国际化

namespace：`components-file-manager`，默认语言 `zh-CN`，同时提供 `en-US`。

# FileSystem

### 概述

基于 components-core:File@FileSystem 的业务文件树，支持上传、新建文件夹、多选批量操作（删除 / 压缩包下载 / 移动到）与右侧属性面板；目录存于 file-manager folder API（fastify-group）。


### 示例(全屏)

#### 示例代码

- 基础用法
- 指定 type；支持上传、新建文件夹、多选批量与默认属性面板
- _FileSystem(@components/FileSystem),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: FileSystem } = _FileSystem;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout']
})(({ remoteModules }) => {
  const [PureGlobal, Layout] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <div style={{ padding: 16, height: 640 }}>
          {/*
            新特性说明：
            1. 多选后「新建文件夹」旁出现「已选:N条」：删除 / 压缩包下载 / 移动到
            2. 选中后右侧显示默认属性面板（扩展见 FileSystem.PropertiesPanel 示例）
            3. mock 含中英文超长文件名/文件夹，可切换图标/列表/分栏/画廊查看截断与换行
            4. 默认开启 virtualScroll；进入「大目录-虚拟滚动」（40 文件夹 + 960 文件）测分页加载
          */}
          <FileSystem type="demo" title="演示文件库" defaultView="icons" propertiesPanel />
        </div>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

- FileSystem.PropertiesPanel
- 使用 FileSystem.PropertiesPanel.Default / InfoRow / Section 扩展属性面板显示字段
- _FileSystem(@components/FileSystem),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: FileSystem } = _FileSystem;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout', 'components-core:File@FileSystem']
})(({ remoteModules }) => {
  const [PureGlobal, Layout, CoreFileSystem] = remoteModules;
  const { PropertiesPanel } = CoreFileSystem;

  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <div style={{ padding: 16, height: 640 }}>
          <FileSystem
            type="demo"
            title="属性面板扩展示例"
            defaultView="icons"
            propertiesPanel={({ selectedEntries, index }) => (
              <PropertiesPanel.Default
                selectedEntries={selectedEntries}
                index={index}
                extraInfo={({ entry }) => (
                  <>
                    <PropertiesPanel.InfoRow label="节点 ID" value={entry?.id} />
                    {entry?.kind === 'file' ? <PropertiesPanel.InfoRow label="fileId" value={entry.fileId} /> : null}
                    {entry?.kind === 'file' ? <PropertiesPanel.InfoRow label="MIME" value={entry.mimetype} /> : null}
                  </>
                )}
                extraSections={({ entry, selectedEntries: entries }) =>
                  entries?.length === 1 && entry ? (
                    <PropertiesPanel.Section title="更多">
                      <PropertiesPanel.InfoRow label="路径" value={entry.path} />
                    </PropertiesPanel.Section>
                  ) : null
                }
              />
            )}
          />
        </div>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

- 扩展预览类型
- 通过 components-core:File@preset 注册 previewExtensions / previewMapping，扩展 .log、.dwg 等预览（对齐 table-view preset）
- _FileSystem(@components/FileSystem),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: FileSystem } = _FileSystem;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;

const CadPreview = ({ filename, url }) => {
  return (
    <div style={{ padding: 24, background: '#fafafa', height: '100%' }}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>自定义 CAD 预览</div>
      <div>文件名：{filename || '-'}</div>
      <div style={{ color: 'rgba(0,0,0,0.45)', marginTop: 4 }}>地址：{url || '-'}</div>
    </div>
  );
};

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout', 'components-core:File@preset']
})(({ remoteModules }) => {
  const [PureGlobal, Layout, filePreset] = remoteModules;

  // 对齐 @kne/table-view：通过 preset 扩展预览类型
  filePreset({
    previewExtensions: {
      log: 'txt',
      dwg: 'cad'
    },
    previewMapping: {
      cad: CadPreview
    }
  });

  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <div style={{ padding: 16, height: 640 }}>
          <FileSystem type="preview-ext" title="扩展预览示例" defaultView="list" />
        </div>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

- 虚拟滚动（默认）
- 列表默认视图 + 模拟真实 RTT（首包约 0.5–0.8s，翻页更慢）；右侧时间线展示 start→done。进入「大目录-虚拟滚动」滚动观察 skeleton 与分页
- _FileSystem(@components/FileSystem),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader)

```jsx
const { default: FileSystem } = _FileSystem;
const { default: mockPreset, folderRequestBus } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;
const { useEffect, useState } = React;

const formatTime = ts => {
  const d = new Date(ts);
  return [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map(n => String(n).padStart(2, '0'))
    .join(':')
    .concat('.')
    .concat(String(d.getMilliseconds()).padStart(3, '0'));
};

const formatRange = range => (Array.isArray(range) && range.length === 2 ? &#96;${range[0]}–${range[1]}&#96; : '-');

const RequestLogPanel = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    if (!folderRequestBus || typeof folderRequestBus.addEventListener !== 'function') {
      return undefined;
    }
    const onRequest = event => {
      const detail = event.detail;
      if (!detail || detail.api !== 'folder/list') {
        return;
      }
      setLogs(prev => {
        const next = prev.slice();
        const index = next.findIndex(item => item.requestId && item.requestId === detail.requestId);
        if (index >= 0) {
          next[index] = Object.assign({}, next[index], detail);
        } else {
          next.unshift(detail);
        }
        return next.slice(0, 24);
      });
    };
    folderRequestBus.addEventListener('request', onRequest);
    return () => folderRequestBus.removeEventListener('request', onRequest);
  }, []);

  const pendingCount = logs.filter(item => item.phase === 'start').length;

  return (
    <div
      style={{
        flex: '0 0 360px',
        height: '100%',
        overflow: 'auto',
        border: '1px solid #d9d9d9',
        borderRadius: 8,
        padding: 12,
        background: '#fafafa',
        fontSize: 12,
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 4 }}>分页加载时间线</div>
      <div style={{ color: '#666', marginBottom: 8, lineHeight: 1.5 }}>
        mock 模拟真实 RTT：首包约 0.5–0.8s，翻页越往后越慢。看左侧 skeleton，右侧看
        <code> start → done </code>。
      </div>
      <div style={{ marginBottom: 12, color: pendingCount ? '#d46b08' : '#52c41a' }}>
        {pendingCount > 0 ? &#96;进行中 ${pendingCount} 个请求…&#96; : '空闲'}
      </div>
      {logs.length === 0 ? <div style={{ color: '#999' }}>暂无请求：双击进入「大目录-虚拟滚动」，再慢慢向下滚</div> : null}
      {logs.map(item => {
        const req = item.request || {};
        const res = item.response || {};
        const loading = item.phase === 'start';
        return (
          <div
            key={item.requestId || &#96;${item.at}&#96;}
            style={{
              marginBottom: 10,
              padding: 8,
              borderRadius: 6,
              background: loading ? '#e6f4ff' : item.isBulk ? '#fff7e6' : '#fff',
              border: &#96;1px solid ${loading ? '#91caff' : item.isBulk ? '#ffd591' : '#eee'}&#96;
            }}
          >
            <div style={{ marginBottom: 6, fontWeight: 600 }}>
              {loading ? '⏳ 请求中' : '✅ 已返回'} · page {req.currentPage}
              {item.isBulk ? ' · bulk' : ''}
            </div>
            <div style={{ marginBottom: 4, color: '#666' }}>
              {formatTime(item.at)} · {item.parentName || '(root)'}
            </div>
            <div style={{ lineHeight: 1.6 }}>
              <div>
                body: type={String(req.type)} parentId={String(req.parentId)} perPage={String(req.perPage)}
              </div>
              {loading ? (
                <div>
                  预计返回条目 {formatRange(res.expectedRange)} / 共 {res.totalHint}，模拟延迟 ~{item.latencyMs}ms
                </div>
              ) : (
                <div>
                  实际返回 {res.pageDataLength} 条（{formatRange(res.range)}）/ 共 {res.totalCount}
                  {res.hasMore ? '，还有更多' : '，本目录已到末页'}
                  <br />
                  耗时 {item.durationMs}ms
                  {res.pageNames?.length ? &#96; · 例: ${res.pageNames.join(', ')}&#96; : ''}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout']
})(({ remoteModules }) => {
  const [PureGlobal, Layout] = remoteModules;
  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <div style={{ padding: 16, height: 640, display: 'flex', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0, height: '100%' }}>
            {/*
              列表视图更容易看到行级 skeleton；大目录滚动时右侧时间线会显示 start→done。
            */}
            <FileSystem type="demo" title="演示文件库（虚拟滚动）" defaultView="list" propertiesPanel />
          </div>
          <RequestLogPanel />
        </div>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

- 扩展顶部菜单
- 通过 toolbarExtra 在上传/新建文件夹旁追加自定义操作，可拿到 selectedEntries / reload 等上下文
- _FileSystem(@components/FileSystem),_mockPreset(@root/mockPreset),remoteLoader(@kne/remote-loader),antd(antd),icons(@ant-design/icons)

```jsx
const { default: FileSystem } = _FileSystem;
const { default: mockPreset } = _mockPreset;
const { createWithRemoteLoader } = remoteLoader;
const { Button, message } = antd;
const { DeleteOutlined, ReloadOutlined } = icons;

const BaseExample = createWithRemoteLoader({
  modules: ['components-core:Global@PureGlobal', 'components-core:Layout']
})(({ remoteModules }) => {
  const [PureGlobal, Layout] = remoteModules;

  return (
    <PureGlobal preset={mockPreset}>
      <Layout navigation={{ isFixed: false }}>
        <div style={{ padding: 16, height: 640 }}>
          <FileSystem
            type="demo"
            title="工具栏扩展示例"
            defaultView="list"
            toolbarExtra={({ selectedEntries, reload }) => (
              <>
                <Button
                  size="small"
                  icon={<ReloadOutlined />}
                  onClick={() => {
                    reload?.();
                    message.success('已刷新');
                  }}
                >
                  刷新
                </Button>
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  disabled={!selectedEntries?.length}
                  onClick={() => {
                    message.info(&#96;已选择 ${selectedEntries.length} 项（示例仅演示工具栏扩展）&#96;);
                  }}
                >
                  删除选中
                </Button>
              </>
            )}
          />
        </div>
      </Layout>
    </PureGlobal>
  );
});

render(<BaseExample />);

```

### API

#### FileSystem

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

##### propertiesActions

| 取值 | 行为 |
| --- | --- |
| `false` | 关闭操作区 |
| `ActionItem[]` | 按 `key` 与默认项合并；`{ key, hidden: true }` 可关掉单项；新 `key` 追加 |
| `(ctx) => ActionItem[]` | 完全自定义；`ctx` 含 `defaultActions` / `selectedEntries` / `onAction` 等 |
| `{ list, replace?, ... }` | `replace: true` 时用 `list` 替换默认，否则按 `key` 合并；其余字段透传 ButtonGroup（如 `showLength`） |

默认操作 key：`view` / `replace` / `rename` / `download` / `move` / `copy` / `delete`（按选中项种类过滤）。外露 `showLength=2`，其余进「更多」。

##### folder API（fileManager）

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

##### 宿主上传方法

上传、替换都只依赖宿主 preset 的统一上传方法 `apis.file.upload`，是否直传对象存储由宿主决定；组件本身不依赖上传 SDK。

| 操作 | 有 `apis.file.upload` 时 | 未提供时回退 |
| --- | --- | --- |
| 上传文件 | 调用 `apis.file.upload({ file, path, type })`；`path` 为当前目录路径、`type` 为文件系统业务域，宿主需透传给服务端以挂载到当前目录 | `folderUpload` |
| 替换 | 先 `apis.file.upload({ file })` 得到新文件 id，再调用 `replaceFileFrom`（body `{ id, sourceId }`）用新文件覆盖原文件，文件 id 不变；服务端随后清理新文件的临时记录与自动挂载节点（`@kne/fastify-file-manager` ≥ 3.3.7） | `replaceFile` |

经 `apis.file.upload` 上传的文件以 linked 节点挂到当前目录（与文件库「加入文件系统」一致），删除该节点不会删除文件库中的文件。

##### 批量下载

| 选中项 | 行为 |
| --- | --- |
| 仅一个文件 | 菜单显示「下载」，通过 `getFile`（`file-id/{id}`）直接下载原文件，不打包 |
| 单个文件夹 | `downloadFiles` 打包，命名为「文件夹名.zip」 |
| 多项 | `downloadFiles` 打包，命名为「首项名称等 N 项.zip」（文件名去扩展名） |

##### 缩略图

`fileManager.getThumbnails`（POST `{prefix}/thumbnails`，需 `@kne/fastify-file-manager` ≥ 3.2.0）存在时，文件图标替换为服务端缩略图。同一轮渲染内的文件合并成一批（每批最多 10 个，同时最多 2 批在途），一屏只发少量请求。依赖核心 FileSystem 支持 `renderEntryIcon`（`components-core` 未支持时自动忽略）。

静默回退：加载中、结果为 `none`（类型不支持 / 生成失败 / 文件不存在）时显示原类型图标且不再请求；`pending` 每秒重试，最多 5 次后按无缩略图处理；接口路由不存在（旧版 3.1.x 服务端返回 404）、响应非 JSON 或 `code` 不为 0 时本页面内停止请求；均不弹错误提示。

节点：`options.kind` 为 `file` \| `folder`；文件节点含 `options.fileId`。`options.linked: true` 表示挂载自文件库（删除树节点不删文件实体）。

后端文件夹鉴权使用 `getAuthenticate(action)`，在 hook 内读取 `request` 的 `type`。

<!--END_SECTION:DOC_MD-->
