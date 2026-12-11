'use client';
import { Fragment, useState } from 'react';
import {
  Button,
  Dialog,
  NavItem,
  NavList,
  NavSeparator,
  SearchField,
  SettingsLayout,
} from '../../../src';
import { Block } from '../../components/demo';
import { ShellIcon } from '../../lib/shell-icons';
import { filterSettingsGroups } from '../../lib/shell-settings-data';
import { SettingsBody } from './settings-sections';

interface PanelProps {
  section: string;
  onSection: (id: string) => void;
}

/** The section list with its search and the open section; Up and Down move between sections. */
const SettingsPanel = ({ section, onSection }: PanelProps) => {
  const [query, setQuery] = useState('');
  const groups = filterSettingsGroups(query);
  const search = (
    <SearchField
      placeholder="Search"
      aria-label="Search settings"
      value={query}
      onValueChange={setQuery}
    />
  );
  const nav = (
    <>
      <NavList>
        {groups.map((g, i) => (
          <Fragment key={g[0].id}>
            {i > 0 && <NavSeparator />}
            {g.map((s) => (
              <NavItem
                key={s.id}
                icon={<ShellIcon name={s.icon} />}
                current={s.id === section}
                onClick={() => onSection(s.id)}
              >
                {s.title}
              </NavItem>
            ))}
          </Fragment>
        ))}
      </NavList>
      {groups.length === 0 && (
        <p className="m-0 px-[18px] py-1.5 text-xs text-muted-foreground">No section matches.</p>
      )}
    </>
  );
  return (
    <SettingsLayout search={search} nav={nav}>
      <SettingsBody id={section} />
    </SettingsLayout>
  );
};

export const Example = () => {
  const [section, setSection] = useState('account');
  const [open, setOpen] = useState(false);
  return (
    <Block caption="The app settings: search and grouped sections at the left, the open section at the right. Open it as the shell does: an xl dialog you can drag by the title and resize by the edges; Escape closes it.">
      <Button variant="outline" className="mb-3" onClick={() => setOpen(true)}>
        <ShellIcon name="gear" />
        Open settings
      </Button>
      <div className="h-[600px] max-w-[1020px] overflow-hidden rounded-card border border-border bg-sidebar">
        <SettingsPanel section={section} onSection={setSection} />
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Settings"
        size="xl"
        flush
        draggable
        resizable
        className="bg-sidebar"
      >
        <SettingsPanel section={section} onSection={setSection} />
      </Dialog>
    </Block>
  );
};
