import { act } from 'react';
import { createRoot } from 'react-dom/client';
import FileCardList from '../FileCardList';

jest.mock('@kne/remote-loader', () => ({
  createWithRemoteLoader: () => Component => props => (
    <Component {...props} remoteModules={[({ list }) => <div data-testid="button-group">{list.map(item => item.children).join(',')}</div>]} />
  )
}));
jest.mock('antd', () => ({
  Tooltip: ({ children }) => children,
  Empty: () => <div data-testid="empty" />,
  Checkbox: ({ checked, onChange }) => <input type="checkbox" checked={!!checked} onChange={onChange} />
}));
jest.mock('@ant-design/icons', () => ({
  CopyOutlined: () => null,
  CheckOutlined: () => null
}));
jest.mock('../../../common/FileType', () => ({
  __esModule: true,
  default: ({ type, size }) => <svg data-type={type} width={size} height={size} />
}));

global.IS_REACT_ACT_ENVIRONMENT = true;

const formatMessage = ({ id }) => id;
const optionsColumn = {
  name: 'options',
  renderType: 'options',
  getValueOf: () => [{ children: 'Update' }, { children: 'Delete' }]
};

let container;
let root;

const render = props => act(() => root.render(<FileCardList formatMessage={formatMessage} columns={[optionsColumn]} {...props} />));

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('FileCardList', () => {
  test('空数据显示空状态', () => {
    render({ dataSource: [] });
    expect(container.querySelector('[data-testid="empty"]')).not.toBeNull();
    expect(container.querySelector('.grid')).toBeNull();
  });

  test('每个文件渲染一张卡片：类型图标、文件名、后缀、大小、时间与操作', () => {
    render({
      dataSource: [
        { id: 'a', filename: 'report.pdf', size: 2048, createdAt: '2026-12-21T06:30:00.000Z' },
        { id: 'b', filename: 'README' }
      ]
    });
    const cards = container.querySelectorAll('.card');
    expect(cards).toHaveLength(2);

    const [first, second] = cards;
    expect(first).toHaveAttribute('data-id', 'a');
    expect(first.querySelector('.preview svg')).not.toBeNull();
    expect(first.querySelector('.title')).toHaveTextContent('report.pdf');
    expect(first.querySelector('.preview .ext')).toHaveTextContent('PDF');
    expect(first.querySelector('.meta .size')).toHaveTextContent('2.05 KB');
    expect(first.querySelector('.meta .time').textContent).toMatch(/^2026-12-21 \d{2}:30$/);
    expect(first.querySelector('.meta .ext')).toBeNull();
    expect(first.querySelector('[data-testid="button-group"]')).toHaveTextContent('Update,Delete');

    expect(second.querySelector('.ext')).toBeNull();
    expect(second.querySelector('.meta .size')).toBeEmptyDOMElement();
    expect(second.querySelector('.time')).toBeNull();
  });

  test('点击预览区和文件名触发预览', () => {
    const preview = jest.fn();
    const item = { id: 'a', filename: 'report.pdf' };
    render({ dataSource: [item], preview });
    act(() => container.querySelector('.preview').click());
    act(() => container.querySelector('.title').click());
    expect(preview).toHaveBeenCalledTimes(2);
    expect(preview).toHaveBeenCalledWith(item);
  });

  test('勾选状态同步到卡片，点击勾选框不触发预览', () => {
    const preview = jest.fn();
    const onChange = jest.fn();
    render({
      dataSource: [
        { id: 'a', filename: 'a.txt' },
        { id: 'b', filename: 'b.txt' }
      ],
      preview,
      getSelectionProps: item => ({ checked: item.id === 'a', onChange })
    });
    const [first, second] = container.querySelectorAll('.card');
    expect(first).toHaveClass('selected');
    expect(second).not.toHaveClass('selected');

    act(() => second.querySelector('input[type="checkbox"]').click());
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(preview).not.toHaveBeenCalled();
  });

  test('渲染 TablePage 传入的工具栏', () => {
    render({ dataSource: [{ id: 'a', filename: 'a.txt' }], renderToolbar: () => <div data-testid="toolbar" /> });
    expect(container.querySelector('[data-testid="toolbar"]')).not.toBeNull();
  });
});
