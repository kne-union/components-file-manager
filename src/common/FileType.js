import { createWithRemoteLoader } from '@kne/remote-loader';

// 使用 components-core 的 FileType，与宿主 File@preset({ fileType }) 注册的扩展图标为同一实例
const RemoteFileType = createWithRemoteLoader({
  modules: ['components-core:File@FileType']
})(({ remoteModules, ...props }) => {
  const [FileType] = remoteModules;
  return <FileType {...props} />;
});

const FileType = ({ size = 40, ...props }) => (
  <RemoteFileType {...props} size={size} remoteFallback={<span style={{ display: 'inline-block', width: size, height: size }} />} />
);

export default FileType;
