import getZipFilename from '../zipFilename';

const formatMessage = ({ id }, values) => (id === 'ZipFilenameMultiple' ? `${values.name}等${values.count}项` : id);

describe('getZipFilename', () => {
  test('单个文件用去掉扩展名的文件名', () => {
    expect(getZipFilename({ items: [{ name: '张三-简历.pdf' }], formatMessage })).toBe('张三-简历.zip');
  });

  test('单个文件夹保留原名（含点号）', () => {
    expect(getZipFilename({ items: [{ name: 'v1.2 资料', folder: true }], formatMessage })).toBe('v1.2 资料.zip');
  });

  test('多项用「首项名称等 N 项」', () => {
    expect(getZipFilename({ items: [{ name: 'a.pdf' }, { name: 'b.docx' }, { name: 'c', folder: true }], formatMessage })).toBe('a等3项.zip');
  });

  test('无扩展名或以点开头的文件名不截断', () => {
    expect(getZipFilename({ items: [{ name: 'README' }], formatMessage })).toBe('README.zip');
    expect(getZipFilename({ items: [{ name: '.env' }], formatMessage })).toBe('.env.zip');
  });

  test('取不到名称时回退 files.zip', () => {
    expect(getZipFilename({ items: [{ name: undefined }], formatMessage })).toBe('files.zip');
    expect(getZipFilename({ items: [], formatMessage })).toBe('files.zip');
  });
});
