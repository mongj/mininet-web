import type { ItemInstance } from '@headless-tree/core';
import { ChevronRightIcon, FolderIcon, FolderOpenIcon } from 'lucide-react';
import type {
  CSSProperties,
  HTMLAttributes,
  MouseEvent,
  RefObject,
} from 'react';
import { FileTypeIcon } from '@/components/FileTypeIcon';
import type { ExplorerItem } from '@/explorer/items';

interface ExplorerRowProps {
  item: ItemInstance<ExplorerItem>;
  style: CSSProperties;
  /** The id of the item whose name was selected for the rename in progress. */
  renameSelectedRef: RefObject<string | null>;
  /** True while files dragged in from outside would land in this folder. */
  fileDrop: boolean;
  onActivate: (item: ItemInstance<ExplorerItem>) => void;
  onContextMenu: (id: string) => void;
}

export function ExplorerRow({
  item,
  style,
  renameSelectedRef,
  fileDrop,
  onActivate,
  onContextMenu,
}: ExplorerRowProps) {
  const data = item.getItemData();
  const id = item.getId();
  const props: HTMLAttributes<HTMLDivElement> = item.getProps();
  const FolderGlyph = item.isExpanded() ? FolderOpenIcon : FolderIcon;
  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- headless-tree's getProps() supplies role="treeitem"; the tree container owns keyboard navigation
    <div
      {...props}
      className="explorer-row"
      data-explorer-id={id}
      data-selected={item.isSelected() || undefined}
      data-drop-target={item.isDragTarget() || undefined}
      data-file-drop={fileDrop || undefined}
      title={data.kind === 'symlink' ? `Link to ${data.target}` : undefined}
      style={style}
      onClick={(event: MouseEvent<HTMLDivElement>) => {
        props.onClick?.(event);
        if (!event.shiftKey && !event.ctrlKey && !event.metaKey) {
          onActivate(item);
        }
      }}
      onContextMenu={() => {
        onContextMenu(id);
        if (!item.isSelected()) item.getTree().setSelectedItems([id]);
        item.setFocused();
      }}
    >
      <span className="explorer-twistie">
        {data.kind === 'dir' ? (
          <ChevronRightIcon
            className="size-4 transition-transform data-expanded:rotate-90"
            data-expanded={item.isExpanded() || undefined}
          />
        ) : null}
      </span>
      {data.kind === 'dir' ? (
        <FolderGlyph className="explorer-icon" />
      ) : (
        <FileTypeIcon
          name={data.name}
          symlink={data.kind === 'symlink'}
          className="explorer-icon"
        />
      )}
      {item.isRenaming() ? (
        <input
          {...item.getRenameInputProps()}
          aria-label="New name"
          className="explorer-input"
          spellCheck={false}
          onClick={(event) => event.stopPropagation()}
          onFocus={(event) => {
            // The input is refocused on every render; select the name once.
            if (renameSelectedRef.current === id) return;
            renameSelectedRef.current = id;
            const dot = event.target.value.lastIndexOf('.');
            event.target.setSelectionRange(
              0,
              dot > 0 ? dot : event.target.value.length,
            );
          }}
        />
      ) : (
        <span className="truncate">{data.name}</span>
      )}
    </div>
  );
}
