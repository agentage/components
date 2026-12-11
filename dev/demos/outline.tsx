'use client';
import { useState } from 'react';
import { Outline } from '../../src';
import { Block } from '../components/demo';

const ITEMS = [
  { label: 'Headings', level: 2 },
  { label: 'Level three', level: 3 },
  { label: 'Text', level: 2 },
  { label: 'Lists', level: 2 },
  { label: 'Task list', level: 3 },
  { label: 'Tables', level: 2 },
];

export const Example = () => {
  const [active, setActive] = useState(0);
  return (
    <Block caption="The contents of a note: 26 px rows at 13.5 px, level 3 steps in 12 px, the heading in view in the primary colour. One Tab stop; Up, Down, Home and End move between rows.">
      <div className="w-[280px] rounded-card border border-border bg-sidebar p-3">
        <Outline items={ITEMS} active={active} onSelect={setActive} />
      </div>
    </Block>
  );
};
