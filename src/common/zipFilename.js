const stripExtension = name => {
  const index = name.lastIndexOf('.');
  return index > 0 ? name.slice(0, index) : name;
};

/**
 * 压缩包下载文件名：单项用其名称（文件去扩展名，文件夹保留原名），多项用「首项名称等 N 项」。
 * items: [{ name, folder }]
 */
const getZipFilename = ({ items, formatMessage }) => {
  const list = (items || []).filter(item => item && item.name);
  if (!list.length) {
    return 'files.zip';
  }
  const first = list[0].folder ? String(list[0].name) : stripExtension(String(list[0].name));
  if (list.length === 1) {
    return `${first}.zip`;
  }
  return `${formatMessage({ id: 'ZipFilenameMultiple' }, { name: first, count: list.length, rest: list.length - 1 })}.zip`;
};

export default getZipFilename;
