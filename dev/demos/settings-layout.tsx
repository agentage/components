'use client';
import { useState } from 'react';
import {
  NavItem,
  NavList,
  NavSeparator,
  SearchField,
  SettingsHeading,
  SettingsLayout,
  SettingsRow,
  SettingsSection,
  Switch,
} from '../../src';
import { Block } from '../components/demo';
import { ShellIcon } from '../lib/shell-icons';

export const Example = () => {
  const [query, setQuery] = useState('');
  return (
    <Block caption="SettingsLayout: a 232 px section list with a search field, the open section at the right. SettingsSection gives the 14 px title, meta and note; SettingsRow puts the label at the left and the control at the right.">
      <div className="h-[360px] max-w-[760px] overflow-hidden rounded-card border border-border bg-sidebar">
        <SettingsLayout
          search={
            <SearchField
              placeholder="Search"
              aria-label="Search settings"
              value={query}
              onValueChange={setQuery}
            />
          }
          nav={
            <NavList>
              <NavItem icon={<ShellIcon name="user" />}>Account</NavItem>
              <NavSeparator />
              <NavItem icon={<ShellIcon name="bell" />} current>
                Notifications
              </NavItem>
            </NavList>
          }
        >
          <SettingsSection
            title="Notifications"
            meta="2 rules"
            description="What the shell shows when an app sends a notice."
          >
            <SettingsRow label="Show a toast for each notice" description="Errors always show one.">
              <Switch defaultChecked aria-label="Show a toast for each notice" />
            </SettingsRow>
            <SettingsRow label="Mark the inbox read when it opens">
              <Switch aria-label="Mark the inbox read when it opens" />
            </SettingsRow>
            <SettingsHeading>Quiet hours</SettingsHeading>
            <SettingsRow label="Hold notices from 22:00 to 07:00">
              <Switch aria-label="Hold notices from 22:00 to 07:00" />
            </SettingsRow>
          </SettingsSection>
        </SettingsLayout>
      </div>
    </Block>
  );
};
