/**
 * 替换文件（文件 id 不变）：宿主 preset 提供统一上传 apis.file.upload 时，先上传新文件，再调用 replaceFileFrom 用新文件覆盖原文件；
 * 未提供时走 multipart replaceFile。返回 ajax 响应 { data: { code, data } }。
 */
const replaceFile = async ({ ajax, apis, file, id }) => {
  if (typeof apis.file?.upload !== 'function') {
    return ajax.postForm({
      url: apis.fileManager.replaceFile.url,
      params: { id },
      data: { file }
    });
  }
  const uploaded = await apis.file.upload({ file });
  const body = uploaded?.data;
  if (!body || body.code !== 0 || !body.data?.id) {
    return uploaded;
  }
  return ajax(Object.assign({}, apis.fileManager.replaceFileFrom, { data: { id, sourceId: body.data.id } }));
};

export default replaceFile;
