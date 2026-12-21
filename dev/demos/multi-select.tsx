'use client';
import { useState } from 'react';
import { InlineCode, MultiSelect } from '../../src';
import { Block } from '../components/demo';

const HOSTS = ['admin', 'components', 'core', 'platform'].map((v) => ({
  value: v,
  label: `${v}.example.com`,
}));

export const Example = () => {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Block
      caption={
        <>
          Several values from a list; nothing picked means all. The picked values are{' '}
          <InlineCode>{value.join(', ') || 'none'}</InlineCode>.
        </>
      }
    >
      <MultiSelect
        aria-label="App host"
        placeholder="All app hosts"
        options={HOSTS}
        value={value}
        onValueChange={setValue}
        labels={{ many: (n) => `${String(n)} app hosts` }}
        className="w-52"
      />
    </Block>
  );
};

export const Sizes = () => (
  <Block caption="sm is 28 px for a filter bar, md 30 px for a form. Two picks show their names, more a count; the list is as wide as its longest item.">
    <div className="flex flex-wrap items-center gap-2">
      <MultiSelect
        size="sm"
        aria-label="Host"
        placeholder="All hosts"
        options={HOSTS}
        className="w-44"
      />
      <MultiSelect
        aria-label="Host"
        placeholder="All hosts"
        options={HOSTS}
        defaultValue={['admin', 'core', 'platform']}
        className="w-44"
      />
    </div>
  </Block>
);
