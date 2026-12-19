'use client';
import { useState } from 'react';
import { ReorderableList } from '../../src';
import { Block } from '../components/demo';

const STEPS = [
  { id: 'lint', name: 'Lint' },
  { id: 'test', name: 'Test' },
  { id: 'build', name: 'Build' },
  { id: 'deploy', name: 'Deploy' },
];

export const Example = () => {
  const [items, setItems] = useState(STEPS);
  const reorder = (ids: string[]) =>
    setItems(ids.flatMap((id) => items.filter((i) => i.id === id)));
  return (
    <Block
      caption="Drag the grip, or focus it and press Alt with the up or down arrow. The caller owns the order."
      className="max-w-sm"
    >
      <ReorderableList
        aria-label="Pipeline steps"
        items={items}
        onReorder={reorder}
        renderItem={(item, index) => (
          <span className="flex items-center gap-2">
            <span className="w-4 tabular-nums text-muted-foreground">{index + 1}</span>
            {item.name}
          </span>
        )}
      />
    </Block>
  );
};
