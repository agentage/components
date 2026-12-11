'use client';
import { Fragment, type MouseEvent } from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Chip,
  DescriptionDetail,
  DescriptionList,
  DescriptionTerm,
  DropdownMenu,
  DropdownMenuItem,
  IconButton,
  NavItem,
  NavList,
  Outline,
} from '../../../src';
import { childrenOf, countIn, NOTES, outlineOf, type Note } from '../../lib/memory-notes-data';
import { ShellIcon } from '../../lib/shell-icons';

const nameOf = (p: string): string => p.split('/').at(-1) ?? p;
type Open = (path: string) => void;
const go = (onOpen: Open, path: string) => (e: MouseEvent) => {
  e.preventDefault();
  onOpen(path);
};

/** The memory, then each folder; all links but the last, the current page. */
export const Crumbs = ({ path, onOpen }: { path: string; onOpen: Open }) => {
  const parts = path ? path.split('/') : [];
  const items = [
    { label: 'demo', to: '' },
    ...parts.map((p, i) => ({ label: p, to: parts.slice(0, i + 1).join('/') })),
  ];
  return (
    <Breadcrumb className="min-w-0 flex-1">
      <BreadcrumbList>
        {items.map((c, i) => (
          <Fragment key={c.to || 'root'}>
            {i > 0 && <BreadcrumbSeparator>/</BreadcrumbSeparator>}
            <BreadcrumbItem>
              {i === items.length - 1 ? (
                <BreadcrumbPage>{c.label}</BreadcrumbPage>
              ) : (
                <BreadcrumbLink href={`#${c.to}`} onClick={go(onOpen, c.to)}>
                  {c.label}
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

interface ActionsProps {
  details: boolean;
  onDetails: () => void;
  starred: boolean;
  onStar: () => void;
  path: string;
}

/** The pinned page actions as 28 px icon buttons, the rest in the more menu. */
export const NoteActions = ({ details, onDetails, starred, onStar, path }: ActionsProps) => (
  <div className="flex shrink-0 items-center gap-1">
    <IconButton
      label="Details"
      icon={<ShellIcon name="info" />}
      pressed={details}
      onClick={onDetails}
    />
    <IconButton
      label="Star note"
      icon={<ShellIcon name="star" />}
      pressed={starred}
      onClick={onStar}
    />
    <IconButton
      label="Copy path"
      icon={<ShellIcon name="copy" />}
      onClick={() => void navigator.clipboard?.writeText(path)}
    />
    <DropdownMenu
      size="sm"
      align="end"
      trigger={<IconButton label="More" icon={<ShellIcon name="more" />} onClick={() => {}} />}
    >
      <DropdownMenuItem icon={<ShellIcon name="pencil" />} hint="F2">
        Rename note
      </DropdownMenuItem>
      <DropdownMenuItem icon={<ShellIcon name="file" />}>Note info</DropdownMenuItem>
      <DropdownMenuItem icon={<ShellIcon name="history" />}>History</DropdownMenuItem>
    </DropdownMenu>
  </div>
);

/** A folder: its folders, then its notes, as nav rows with meta at the right. */
export const FolderPage = ({ folder, onOpen }: { folder: string; onOpen: Open }) => {
  const { folders, files } = childrenOf(folder);
  return (
    <NavList aria-label={`Contents of ${folder || 'demo'}`} className="-mx-2 px-0">
      {folders.map((f) => (
        <NavItem
          key={f}
          href={`#${f}`}
          icon={<ShellIcon name="folder" />}
          trailing={`${countIn(f)} notes`}
          onClick={go(onOpen, f)}
        >
          {nameOf(f)}
        </NavItem>
      ))}
      {files.map((f) => (
        <NavItem
          key={f}
          href={`#${f}`}
          icon={<ShellIcon name="file" />}
          trailing={NOTES[f].updated}
          onClick={go(onOpen, f)}
        >
          {nameOf(f)}
        </NavItem>
      ))}
    </NavList>
  );
};

interface DetailsProps {
  path: string;
  note: Note | undefined;
  active: number;
  onHeading: (i: number) => void;
}

/** The Details tab: key and value facts, the tags, then the Contents outline. */
export const NoteDetails = ({ path, note, active, onHeading }: DetailsProps) => {
  if (!note)
    return (
      <p className="m-0 p-[18px] text-row text-muted-foreground">Pick a note to see its details.</p>
    );
  return (
    <div className="flex flex-col gap-3 p-[18px]">
      <DescriptionList labelWidth="sm" size="md">
        <DescriptionTerm>Memory</DescriptionTerm>
        <DescriptionDetail>demo</DescriptionDetail>
        <DescriptionTerm>Path</DescriptionTerm>
        <DescriptionDetail mono>{path}</DescriptionDetail>
        <DescriptionTerm>Size</DescriptionTerm>
        <DescriptionDetail>{note.size}</DescriptionDetail>
        <DescriptionTerm>Updated</DescriptionTerm>
        <DescriptionDetail>{note.updated}</DescriptionDetail>
        <DescriptionTerm>Tags</DescriptionTerm>
        <DescriptionDetail className="flex flex-wrap gap-1.5">
          {note.tags.length
            ? note.tags.map((t) => (
                <Chip key={t} size="sm" variant="secondary">
                  {t}
                </Chip>
              ))
            : 'none'}
        </DescriptionDetail>
      </DescriptionList>
      <hr className="m-0 border-0 border-t border-border" />
      <div className="text-xs text-muted-foreground">Contents</div>
      <Outline
        items={outlineOf(note.body)}
        active={active}
        onSelect={onHeading}
        className="-mx-1.5"
      />
    </div>
  );
};
