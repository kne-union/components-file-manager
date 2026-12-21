import replaceFile from '../replaceFile';

const fileManager = {
  replaceFile: { url: '/static/replace-file', method: 'POST' },
  replaceFileFrom: { url: '/static/replace-file-from', method: 'POST' }
};
const file = { name: 'new.pdf' };

describe('replaceFile', () => {
  test('宿主未提供 apis.file.upload 时走 multipart replace-file', async () => {
    const ajax = jest.fn();
    ajax.postForm = jest.fn(() => Promise.resolve({ data: { code: 0, data: { id: 'a' } } }));
    const response = await replaceFile({ ajax, apis: { fileManager }, file, id: 'a' });

    expect(ajax.postForm).toHaveBeenCalledWith({ url: '/static/replace-file', params: { id: 'a' }, data: { file } });
    expect(ajax).not.toHaveBeenCalled();
    expect(response.data.data.id).toBe('a');
  });

  test('先用宿主上传，再用新文件 id 调用 replace-file-from', async () => {
    const upload = jest.fn(() => Promise.resolve({ data: { code: 0, data: { id: 'new' } } }));
    const ajax = jest.fn(() => Promise.resolve({ data: { code: 0, data: { id: 'a', filename: 'new.pdf' } } }));
    ajax.postForm = jest.fn();
    const response = await replaceFile({ ajax, apis: { fileManager, file: { upload } }, file, id: 'a' });

    expect(upload).toHaveBeenCalledWith({ file });
    expect(ajax).toHaveBeenCalledWith({ url: '/static/replace-file-from', method: 'POST', data: { id: 'a', sourceId: 'new' } });
    expect(ajax.postForm).not.toHaveBeenCalled();
    expect(response.data.data).toEqual({ id: 'a', filename: 'new.pdf' });
  });

  test('上传失败时直接返回上传响应，不调用替换', async () => {
    const failed = { data: { code: 500, msg: '上传失败' } };
    const upload = jest.fn(() => Promise.resolve(failed));
    const ajax = jest.fn();
    const response = await replaceFile({ ajax, apis: { fileManager, file: { upload } }, file, id: 'a' });

    expect(response).toBe(failed);
    expect(ajax).not.toHaveBeenCalled();
  });

  test('上传抛错时向上抛出', async () => {
    const upload = jest.fn(() => Promise.reject(new Error('network')));
    const ajax = jest.fn();
    await expect(replaceFile({ ajax, apis: { fileManager, file: { upload } }, file, id: 'a' })).rejects.toThrow('network');
    expect(ajax).not.toHaveBeenCalled();
  });
});
