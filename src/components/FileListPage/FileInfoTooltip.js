import { useEffect, useRef, useState } from 'react';
import { Tooltip } from 'antd';
import { CheckOutlined, CopyOutlined } from '@ant-design/icons';
import FileType from '../../common/FileType';
import { Thumbnail } from '../../common/thumbnail';
import style from './style.module.scss';

const isEmpty = value => value === undefined || value === null || value === '';

const pad = number => String(number).padStart(2, '0');

export const formatDateTime = value => {
  if (isEmpty(value)) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const CopyButton = ({ text, formatMessage }) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleCopy = e => {
    e.stopPropagation();
    if (!navigator?.clipboard?.writeText) {
      return;
    }
    navigator.clipboard.writeText(String(text)).then(() => {
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1500);
    });
  };

  const label = formatMessage({ id: copied ? 'Copied' : 'CopyId' });
  return (
    <button type="button" className={style.fileCardCopy} onClick={handleCopy} aria-label={label} title={label}>
      {copied ? <CheckOutlined /> : <CopyOutlined />}
    </button>
  );
};

/** 文件信息卡片：预览图/类型图标、文件名、后缀与大小、ID 及元数据 */
export const FileInfoCard = ({ item, thumbnailLoader, fileType, sizeText, formatMessage }) => {
  const rows = [
    {
      key: 'id',
      label: formatMessage({ id: 'ID' }),
      value: item.id,
      render: value => (
        <span className={style.fileCardId}>
          <span className={style.fileCardMono}>{value}</span>
          <CopyButton text={value} formatMessage={formatMessage} />
        </span>
      )
    },
    { key: 'mimetype', label: formatMessage({ id: 'MimeType' }), value: item.mimetype },
    { key: 'namespace', label: formatMessage({ id: 'Namespace' }), value: item.namespace },
    { key: 'createdAt', label: formatMessage({ id: 'CreatedAt' }), value: formatDateTime(item.createdAt) },
    { key: 'updatedAt', label: formatMessage({ id: 'UpdatedAt' }), value: formatDateTime(item.updatedAt) }
  ].filter(row => !isEmpty(row.value));

  return (
    <div className={style.fileCard}>
      <div className={style.fileCardHeader}>
        <div className={style.fileCardPreview}>
          <Thumbnail loader={thumbnailLoader} id={item.id} fallback={<FileType type={fileType} size={36} />} />
        </div>
        <div className={style.fileCardSummary}>
          <div className={style.fileCardName}>{item.filename || '-'}</div>
          <div className={style.fileCardMeta}>
            {fileType && <span className={style.fileCardExt}>{fileType.toUpperCase()}</span>}
            {sizeText && sizeText !== '-' && <span>{sizeText}</span>}
          </div>
        </div>
      </div>
      {rows.length > 0 && (
        <dl className={style.fileCardRows}>
          {rows.map(row => (
            <div key={row.key} className={style.fileCardRow} data-field={row.key}>
              <dt>{row.label}</dt>
              <dd>{row.render ? row.render(row.value) : row.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};

/** ID 列、文件名列共用的悬浮文件信息卡片 */
const FileInfoTooltip = ({ children, ...props }) => {
  if (!props.item) {
    return children;
  }
  return (
    <Tooltip color="#fff" placement="topLeft" mouseEnterDelay={0.3} rootClassName={style.fileCardTooltip} title={<FileInfoCard {...props} />}>
      {children}
    </Tooltip>
  );
};

export default FileInfoTooltip;
