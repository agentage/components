'use client';
import { useState } from 'react';
import { IconButton } from '../../src';
import { Block, Row } from '../components/demo';
import { ShellIcon } from '../lib/shell-icons';

export const Example = () => (
  <Block caption="An icon-only control: `label` is required, names the button and shows as its tooltip.">
    <Row>
      <IconButton icon={<ShellIcon name="pencil" />} label="Edit" onClick={() => {}} />
      <IconButton icon={<ShellIcon name="share" />} label="Share" onClick={() => {}} />
      <IconButton icon={<ShellIcon name="info" />} label="Help" onClick={() => {}} />
    </Row>
  </Block>
);

export const Sizes = () => (
  <Block caption="md is 32 px (headers) and sm is 28 px, both with a 16 px icon. Inside a field or a nav row the button is 24 px.">
    <Row className="gap-3">
      <IconButton size="md" icon={<ShellIcon name="plus" />} label="New tab" onClick={() => {}} />
      <IconButton size="sm" icon={<ShellIcon name="close" />} label="Close" onClick={() => {}} />
    </Row>
  </Block>
);

export const States = () => {
  const [panel, setPanel] = useState(true);
  return (
    <div className="space-y-5">
      <Block caption="Pressed keeps the accent surface on and turns the icon primary, for toggles.">
        <Row className="gap-1">
          <IconButton
            icon={<ShellIcon name="panel" />}
            label="Show right panel"
            pressed={panel}
            onClick={() => setPanel((p) => !p)}
          />
        </Row>
      </Block>
      <Block caption="Disabled uses the native attribute: half opacity, no hover fill, default cursor.">
        <Row className="gap-1">
          <IconButton
            icon={<ShellIcon name="trash" />}
            label="Delete"
            disabled
            onClick={() => {}}
          />
        </Row>
      </Block>
    </div>
  );
};
