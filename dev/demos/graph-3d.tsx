'use client';
import { useMemo, useRef, useState } from 'react';
import { Chip, Graph3D, IconButton, neighborhood, ToggleGroup, type Graph3DApi } from '../../src';
import { Block } from '../components/demo';
import { GROUPS, SAMPLE } from '../lib/graph-data';
import { UiIcon } from '../lib/ui-icons';

const FRAME = 'rounded-row border border-border';

export const Example = () => {
  const graph = useRef<Graph3DApi>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const [rotate, setRotate] = useState(true);
  const [opened, setOpened] = useState('');
  const toggle = (key: string) =>
    setHidden((keys) => (keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]));
  return (
    <Block
      caption={`Drag to rotate. Click the graph, then scroll to zoom. A click selects a node and a double click opens it${opened ? `: opened ${opened}` : ''}. The chips and the buttons are outside the component: they use hiddenGroups and apiRef.`}
    >
      <div className="relative">
        <Graph3D
          {...SAMPLE}
          groups={GROUPS}
          hiddenGroups={hidden}
          value={selected}
          onValueChange={setSelected}
          onOpen={setOpened}
          display={{ autoRotate: rotate }}
          apiRef={graph}
          aria-label="Notes and their links"
          className={`${FRAME} h-[480px]`}
        />
        <div className="absolute bottom-3 left-3 right-14 flex flex-wrap gap-1.5">
          {GROUPS.map(({ key, label, color }) => (
            <Chip
              key={key}
              pressed={!hidden.includes(key)}
              onClick={() => toggle(key)}
              className="border-border bg-card text-foreground"
            >
              <i
                className="mr-1 inline-block size-2 rounded-full border"
                style={{ borderColor: color, background: hidden.includes(key) ? 'none' : color }}
              />
              {label}
            </Chip>
          ))}
        </div>
        <div className="absolute right-3 bottom-3 flex flex-col rounded-row border border-border bg-card">
          <IconButton
            label="Zoom in"
            icon={<UiIcon name="plus" />}
            onClick={() => graph.current?.zoomIn()}
          />
          <IconButton
            label="Zoom out"
            icon={<UiIcon name="minus" />}
            onClick={() => graph.current?.zoomOut()}
          />
          <IconButton
            label="Fit all"
            icon={<UiIcon name="fit" />}
            onClick={() => graph.current?.fit()}
          />
          <IconButton
            label="Rotate"
            icon={<UiIcon name="refresh" />}
            pressed={rotate}
            onClick={() => setRotate(!rotate)}
          />
        </div>
      </div>
    </Block>
  );
};

export const Variants = () => {
  const [depth, setDepth] = useState('1');
  const local = useMemo(
    () => neighborhood(SAMPLE.nodes, SAMPLE.links, 'specs/topic-1', Number(depth)),
    [depth]
  );
  return (
    <Block caption="A local graph: neighborhood keeps the nodes at most 1 to 3 links away from one note. All labels and the arrows are on. A label that would cover another one is hidden.">
      <ToggleGroup
        variant="segmented"
        aria-label="Depth"
        value={depth}
        onValueChange={setDepth}
        options={['1', '2', '3'].map((value) => ({ value, label: value }))}
        className="mb-2"
      />
      <Graph3D
        {...local}
        groups={GROUPS}
        defaultValue="specs/topic-1"
        display={{ labels: 'all', arrows: true, autoRotate: false }}
        aria-label="Notes around one note"
        className={FRAME}
      />
    </Block>
  );
};
