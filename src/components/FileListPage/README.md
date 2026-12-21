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
