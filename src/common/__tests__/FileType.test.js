import { act } from 'react';
import { createRoot } from 'react-dom/client';
import FileType from '../FileType';

const mockLoader = { params: null, loading: false };
jest.mock('@kne/remote-loader', () => ({
  createWithRemoteLoader: params => Component => props => {
    mockLoader.params = params;
    if (mockLoader.loading) {
      return props.remoteFallback;
    }
    const { remoteFallback, ...rest } = props;
    return <Component {...rest} remoteModules={[({ type, size }) => <svg data-type={type} width={size} height={size} />]} />;
  }
}));

global.IS_REACT_ACT_ENVIRONMENT = true;

let container;
let root;

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  mockLoader.loading = false;
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

test('加载 components-core:File@FileType 并透传 type / size', () => {
  act(() => root.render(<FileType type="glb" size={24} />));
  expect(mockLoader.params.modules).toEqual(['components-core:File@FileType']);
  const icon = container.querySelector('svg');
  expect(icon.getAttribute('data-type')).toBe('glb');
  expect(icon.getAttribute('width')).toBe('24');
});

test('远程模块加载中用同尺寸占位，未传 size 默认 40', () => {
  mockLoader.loading = true;
  act(() => root.render(<FileType type="pdf" />));
  const placeholder = container.querySelector('span');
  expect(placeholder.style.width).toBe('40px');
  expect(placeholder.style.height).toBe('40px');
});
