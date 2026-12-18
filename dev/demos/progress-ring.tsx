'use client';
import { ProgressRing } from '../../src';
import { Block } from '../components/demo';

export const Example = () => (
  <Block caption="A ring gauge for one current reading, as on a host card. The label names the meter.">
    <ProgressRing label="CPU" value={42} detail="4 cores" />
  </Block>
);

export const States = () => (
  <Block caption="Past the limit the arc and the value turn destructive; with no reading it shows a dash.">
    <div className="flex flex-wrap gap-6">
      <ProgressRing label="Memory" value={92} limit={85} detail="7.4 of 8 GB" />
      <ProgressRing
        label="Disk"
        value={3.1}
        max={8}
        formatValue={(v) => `${String(v)}G`}
        detail="of 8 GB"
      />
      <ProgressRing label="Load" value={null} detail="No sample yet" />
    </div>
  </Block>
);
