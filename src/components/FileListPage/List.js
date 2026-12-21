import { createWithRemoteLoader } from '@kne/remote-loader';
import { useMemo, useRef, useState, useCallback } from 'react';
import { App } from 'antd';
import { useIntl } from '@kne/react-intl';
import { useIsMobile } from '@kne/responsive-utils';
import withLocale from './withLocale';
import getColumns from './getColumns';
import FileMobileList from './FileMobileList';
import FileCardList from './FileCardList';
import { buildFileListPageMenuItems, buildFolderSelectTree } from './menu';
import { getThumbnailLoader } from '../../common/thumbnail';
import replaceFile from '../../common/replaceFile';
import getZipFilename from '../../common/zipFilename';

const List = createWithRemoteLoader({
  modules: [
    'components-core:Layout@TablePage',
    'components-core:TablePage@Table',
    'components-core:Filter',
    'components-core:Global@usePreset',
    'components-core:FormInfo',
    'components-core:FormInfo@useFormModal',
    'components-core:FileList@FileUpload',
    'components-core:File@useFileModal',
    'components-core:Modal@useModal',
    'components-core:File@Download',
    'components-core:Layout@Menu'
  ]
})(
  withLocale(({ remoteModules, baseUrl, pageProps = {}, renderCard: renderCardProp }) => {
    const [TablePage, Table, Filter, usePreset, FormInfo, useFormModal, FileUpload, useFileModal, useModal, Download, Menu] =
      remoteModules;
    const { formatMessage } = useIntl();
    const isMobile = useIsMobile();
    const { apis, ajax, staticUrl } = usePreset();
    const fileModal = useFileModal();
    const modal = useModal();
    const { getFilterValue, fields: filterFields } = Filter;
    const { InputFilterItem, NumberRangeFilterItem, TypeDateRangePickerFilterItem } = filterFields;
    const ref = useRef();
    const dataRef = useRef([]);
    const [filter, setFilter] = useState([]);
    const { message, modal: confirmModal } = App.useApp();
    const formModal = useFormModal();
    const { Input, Upload, TreeSelect } = FormInfo.fields;
    const menuItems = buildFileListPageMenuItems({ baseUrl, formatMessage });
    const thumbnailLoader = useMemo(() => getThumbnailLoader({ ajax, url: apis.fileManager?.getThumbnails?.url }), [ajax, apis.fileManager]);
    const { selectedRowKeys, selectedRows, setSelectedRowKeys, clearSelectedRows } = Table.useSelectedRow({
      rowKey: 'id'
    });

    const rowSelection = useMemo(
      () => ({
        type: 'checkbox',
        columnWidth: 56,
        fixed: true,
        selectedRowKeys,
        allowSelectedAll: true,
        onChange: keys => {
          setSelectedRowKeys(keys, dataRef.current || []);
        }
      }),
      [selectedRowKeys, setSelectedRowKeys]
    );

    const getUrl = useCallback(
      item => {
        return (
          (staticUrl || '') +
          apis.fileManager.getFileUrl.url.replace(/{([\s\S]+?)}/g, (match, name) => {
            return item[name];
          })
        );
      },
      [apis.fileManager.getFileUrl.url, staticUrl]
    );

    const preview = useCallback(
      item => {
        fileModal({
          id: item.id,
          filename: item.filename,
          openDownload: true
        });
      },
      [fileModal]
    );

    const handleBatchDelete = useCallback(
      ({ selectedRowKeys: ids, reload }) => {
        if (!ids?.length) {
          return;
        }
        confirmModal.confirm({
          title: formatMessage({ id: 'BatchDelete' }),
          content: formatMessage({ id: 'FileListBatchDeleteConfirm' }, { count: ids.length }),
          onOk: async () => {
            const { data: resData } = await ajax(
              Object.assign({}, apis.fileManager.deleteFiles, {
                data: { ids }
              })
            );
            if (resData.code !== 0) {
              return;
            }
            message.success(formatMessage({ id: 'DeleteSuccess' }));
            clearSelectedRows();
            reload?.();
          }
        });
      },
      [ajax, apis.fileManager.deleteFiles, clearSelectedRows, confirmModal, formatMessage, message]
    );

    const handleBatchDownload = useCallback(
      async ({ selectedRowKeys: ids, selectedRows: rows }) => {
        if (!ids?.length) {
          return;
        }
        const rowMap = new Map((rows || []).map(row => [row.id, row]));
        const filename = getZipFilename({ items: ids.map(id => ({ name: rowMap.get(id)?.filename })), formatMessage });
        try {
          const response = await ajax(
            Object.assign({}, apis.fileManager.downloadFiles, {
              data: { ids, filename },
              responseType: 'blob',
              showError: false
            })
          );
          let blob = response?.data;
          if (blob && !(blob instanceof Blob) && blob.data instanceof Blob) {
            blob = blob.data;
          }
          if (!(blob instanceof Blob)) {
            message.error(formatMessage({ id: 'BatchDownloadFailed' }));
            return;
          }
          if (blob.type && blob.type.indexOf('application/json') > -1) {
            const text = await blob.text();
            try {
              const json = JSON.parse(text);
              message.error(json.msg || formatMessage({ id: 'BatchDownloadFailed' }));
            } catch (e) {
              message.error(formatMessage({ id: 'BatchDownloadFailed' }));
            }
            return;
          }
          await Download.downloadBlobFile(blob, filename);
          message.success(formatMessage({ id: 'BatchDownloadSuccess' }));
        } catch (e) {
          message.error(formatMessage({ id: 'BatchDownloadFailed' }));
        }
      },
      [Download, ajax, apis.fileManager.downloadFiles, formatMessage, message]
    );

    const handleBatchAddToFileSystem = useCallback(
      async ({ selectedRowKeys: ids }) => {
        if (!ids?.length) {
          return;
        }
        const { data: resData } = await ajax(Object.assign({}, apis.fileManager.folderTree));
        if (resData.code !== 0) {
          message.error(formatMessage({ id: 'BatchAddToFileSystemFailed' }));
          return;
        }
        const treeData = buildFolderSelectTree(resData.data || [], formatMessage({ id: 'RootFolder' }));
        const formModalApi = formModal({
          title: formatMessage({ id: 'BatchAddToFileSystem' }),
          size: 'small',
          formProps: {
            data: { targetParentId: '__root__' },
            onSubmit: async data => {
              const { data: addRes } = await ajax(
                Object.assign({}, apis.fileManager.folderAddFiles, {
                  data: {
                    parentId: !data.targetParentId || data.targetParentId === '__root__' ? null : data.targetParentId,
                    ids
                  }
                })
              );
              if (addRes.code !== 0) {
                return;
              }
              const addedCount = Array.isArray(addRes.data) ? addRes.data.length : 0;
              if (addedCount === 0) {
                message.info(formatMessage({ id: 'BatchAddToFileSystemSkipped' }));
              } else {
                message.success(formatMessage({ id: 'BatchAddToFileSystemSuccess' }, { count: addedCount }));
              }
              formModalApi.close();
              clearSelectedRows();
            }
          },
          children: (
            <FormInfo
              column={1}
              list={[
                <TreeSelect
                  name="targetParentId"
                  label={formatMessage({ id: 'TargetFolder' })}
                  treeData={treeData}
                  treeDefaultExpandAll
                  allowClear={false}
                  showSearch
                  treeNodeFilterProp="title"
                  rule="REQ"
                />
              ]}
            />
          )
        });
      },
      [
        FormInfo,
        TreeSelect,
        ajax,
        apis.fileManager.folderAddFiles,
        apis.fileManager.folderTree,
        clearSelectedRows,
        formModal,
        formatMessage,
        message
      ]
    );

    const getRowActions = useCallback(
      item => {
        return [
          {
            children: formatMessage({ id: 'Update' }),
            buttonComponent: Upload.Field,
            renderTips: () => null,
            accept: ['*'],
            showUploadList: false,
            maxLength: 1,
            ossUpload: ({ file }) => replaceFile({ ajax, apis, file, id: item.id }),
            onChange: () => {
              message.success(formatMessage({ id: 'FileUpdateSuccess' }));
              ref.current.reload();
            }
          },
          {
            children: formatMessage({ id: 'Rename' }),
            onClick: () => {
              const formModalApi = formModal({
                title: formatMessage({ id: 'Rename' }),
                size: 'small',
                formProps: {
                  data: { filename: item.filename },
                  onSubmit: async data => {
                    const { data: resData } = await ajax(
                      Object.assign({}, apis.fileManager.renameFile, {
                        data: { id: item.id, filename: data.filename }
                      })
                    );

                    if (resData.code !== 0) {
                      return;
                    }
                    message.success(formatMessage({ id: 'RenameSuccess' }));
                    formModalApi.close();
                    ref.current.reload();
                  }
                },
                children: <FormInfo column={1} list={[<Input name="filename" label={formatMessage({ id: 'Filename' })} rule="REQ" />]} />
              });
            }
          },
          {
            children: formatMessage({ id: 'Delete' }),
            confirm: true,
            onClick: async () => {
              const { data: resData } = await ajax(
                Object.assign({}, apis.fileManager.deleteFiles, {
                  data: { ids: [item.id] }
                })
              );
              if (resData.code !== 0) {
                return;
              }
              message.success(formatMessage({ id: 'DeleteSuccess' }));
              ref.current.reload();
            }
          }
        ];
      },
      [FormInfo, Input, Upload, ajax, apis, formModal, formatMessage, message]
    );

    const renderMobile = useCallback(
      ({ displayDataSource, dataSource, columns, rowKey, context, empty, renderToolbar, getSelectionProps, getRowKey }) => (
        <FileMobileList
          dataSource={displayDataSource || dataSource || []}
          columns={columns}
          rowKey={rowKey}
          context={context}
          empty={empty}
          renderToolbar={renderToolbar}
          getSelectionProps={getSelectionProps}
          getRowKey={getRowKey}
          formatMessage={formatMessage}
          preview={preview}
          thumbnailLoader={thumbnailLoader}
        />
      ),
      [formatMessage, preview, thumbnailLoader]
    );

    const renderCard = useCallback(
      ({ displayDataSource, dataSource, columns, rowKey, context, empty, renderToolbar, getSelectionProps, getRowKey }) => (
        <FileCardList
          dataSource={displayDataSource || dataSource || []}
          columns={columns}
          rowKey={rowKey}
          context={context}
          empty={empty}
          renderToolbar={renderToolbar}
          getSelectionProps={getSelectionProps}
          getRowKey={getRowKey}
          formatMessage={formatMessage}
          preview={preview}
          thumbnailLoader={thumbnailLoader}
        />
      ),
      [formatMessage, preview, thumbnailLoader]
    );

    return (
      <TablePage
        isNext
        search={{
          name: 'filename',
          label: formatMessage({ id: 'Filename' })
        }}
        filter={{
          value: filter,
          onChange: setFilter,
          mapFilterValue: (filterValue, getFv) => {
            const value = (getFv || getFilterValue)(filterValue || []);
            return {
              filter: Object.assign({}, value, {
                createdAt: value.createdAt
                  ? {
                      startTime: value.createdAt.value[0],
                      endTime: value.createdAt.value[1]
                    }
                  : null,
                updatedAt: value.updatedAt
                  ? {
                      startTime: value.updatedAt.value[0],
                      endTime: value.updatedAt.value[1]
                    }
                  : null
              })
            };
          },
          list: [
            {
              type: InputFilterItem,
              props: { name: 'id', label: formatMessage({ id: 'ID' }) }
            },
            {
              type: InputFilterItem,
              props: { name: 'namespace', label: formatMessage({ id: 'Namespace' }) }
            },
            {
              type: NumberRangeFilterItem,
              props: { name: 'size', label: formatMessage({ id: 'Size' }), unit: 'K' }
            },
            {
              type: TypeDateRangePickerFilterItem,
              props: { label: formatMessage({ id: 'CreatedAt' }), name: 'createdAt', allowEmpty: [true, true] }
            },
            {
              type: TypeDateRangePickerFilterItem,
              props: { label: formatMessage({ id: 'UpdatedAt' }), name: 'updatedAt', allowEmpty: [true, true] }
            }
          ]
        }}
        {...Object.assign({}, apis.fileManager.getFileList, {
          dataFormat: data => {
            const list = data.pageData || [];
            dataRef.current = list;
            return {
              list,
              total: data.totalCount
            };
          }
        })}
        ref={ref}
        // PC 卡片视图与表格一样用分页；移动端保持触底下拉加载
        pagination={{ paramsType: 'data', forcePagination: !isMobile }}
        name="file-manager-list"
        renderMobile={renderMobile}
        renderCard={renderCardProp === undefined ? renderCard : renderCardProp}
        columns={[
          ...getColumns({ preview, getUrl, formatMessage, thumbnailLoader }),
          {
            name: 'options',
            renderType: 'options',
            title: formatMessage({ id: 'Operation' }),
            fixed: 'right',
            getValueOf: item => getRowActions(item)
          }
        ]}
        rowSelection={rowSelection}
        selectedRows={selectedRows}
        batchActions={[
          {
            key: 'batch-add-filesystem',
            label: formatMessage({ id: 'BatchAddToFileSystem' }),
            onClick: handleBatchAddToFileSystem
          },
          {
            key: 'batch-download',
            label: formatMessage({ id: 'BatchDownloadZip' }),
            onClick: handleBatchDownload
          },
          {
            key: 'batch-delete',
            label: formatMessage({ id: 'BatchDelete' }),
            onClick: handleBatchDelete
          }
        ]}
        buttonGroup={{
          list: [
            {
              type: 'primary',
              children: formatMessage({ id: 'AddFile' }),
              onClick: () => {
                const modalApi = modal({
                  title: formatMessage({ id: 'AddFile' }),
                  children: <FileUpload />,
                  onClose: () => {
                    ref.current.reload();
                    modalApi.close();
                  },
                  footer: null
                });
              }
            }
          ]
        }}
        page={{
          ...pageProps,
          title: pageProps.title || formatMessage({ id: 'PageTitle' }),
          menu: pageProps.menu || <Menu items={menuItems} defaultCurrentKey="list" />
        }}
      />
    );
  })
);

export default List;
