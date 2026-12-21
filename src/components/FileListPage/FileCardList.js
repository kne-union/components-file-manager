import { Checkbox, Empty } from 'antd';
import classnames from 'classnames';
import { createWithRemoteLoader } from '@kne/remote-loader';
import FileType from '../../common/FileType';
import { formatFileSize, resolveFileType } from './getColumns';
import { resolveActions, resolveOptionsColumn, resolveRowId } from './FileMobileList';
import FileInfoTooltip, { formatDateTime } from './FileInfoTooltip';
import { Thumbnail } from '../../common/thumbnail';
import style from './FileCardList.module.scss';

/**
 * 文件库 PC 卡片视图：网格排列，预览图为主，文件名、后缀/大小/时间为辅，支持勾选与操作
 */
const FileCardList = createWithRemoteLoader({
  modules: ['components-core:ButtonGroup']
})(({
  remoteModules,
  dataSource = [],
  columns,
  rowKey = 'id',
  context,
  empty,
  renderToolbar,
  getSelectionProps,
  getRowKey,
  formatMessage,
  preview,
  thumbnailLoader
}) => {
  const [ButtonGroup] = remoteModules;
  const optionsColumn = resolveOptionsColumn(columns);

  if (!dataSource.length) {
    return <div className={style.empty}>{empty || <Empty />}</div>;
  }

  return (
    <div className={style.list}>
      {typeof renderToolbar === 'function' ? renderToolbar() : null}
      <div className={style.grid}>
        {dataSource.map(item => {
          const id = typeof getRowKey === 'function' ? getRowKey(item) : resolveRowId(item, rowKey);
          const selection = typeof getSelectionProps === 'function' ? getSelectionProps(item) : null;
          const actions = resolveActions(optionsColumn, item, context);
          const fileType = resolveFileType(item);
          const sizeText = formatFileSize(item?.size);
          const createdAt = formatDateTime(item?.createdAt).slice(0, 16);

          return (
            <div key={id} className={classnames(style.card, { [style.selected]: !!selection?.checked })} data-id={id}>
              <div className={style.preview} onClick={() => preview?.(item)}>
                <Thumbnail loader={thumbnailLoader} id={item?.id} fallback={<FileType type={fileType} size={56} />} />
                {selection ? (
                  <div className={style.checkbox} onClick={event => event.stopPropagation()}>
                    <Checkbox
                      checked={selection.checked}
                      indeterminate={selection.indeterminate}
                      disabled={selection.disabled}
                      onChange={selection.onChange}
                    />
                  </div>
                ) : null}
                {fileType ? <span className={style.ext}>{fileType.toUpperCase()}</span> : null}
              </div>

              <div className={style.body}>
                <FileInfoTooltip item={item} thumbnailLoader={thumbnailLoader} fileType={fileType} sizeText={sizeText} formatMessage={formatMessage}>
                  <div className={style.title} onClick={() => preview?.(item)}>
                    {item?.filename || '-'}
                  </div>
                </FileInfoTooltip>
                <div className={style.meta}>
                  <span className={style.size}>{sizeText && sizeText !== '-' ? sizeText : null}</span>
                  {createdAt ? <span className={style.time}>{createdAt}</span> : null}
                </div>
              </div>

              {actions ? (
                <div className={style.actions} onClick={event => event.stopPropagation()}>
                  {Array.isArray(actions) ? <ButtonGroup itemClassName="btn-no-padding" moreType="link" list={actions} /> : actions}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default FileCardList;
