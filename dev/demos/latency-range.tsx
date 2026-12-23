import { LatencyRange } from '../../src';
import { Block } from '../components/demo';

export const Example = () => (
  <Block caption="From P50 to P99 with a dot at P90. The scale is logarithmic from 1 ms to 10 s.">
    <LatencyRange p50={15} p90={68} p99={299} label="Latency of root" className="max-w-56" />
  </Block>
);

export const Variants = () => (
  <Block
    caption="The warning tone marks a slow P90. The caller sets the threshold."
    className="max-w-56 space-y-3"
  >
    <LatencyRange p50={18} p90={152} p99={1100} />
    <LatencyRange p50={70} p90={420} p99={2300} tone="warning" />
  </Block>
);

export const States = () => (
  <Block
    caption="With no P90 there is no dot. With no data the height stays the same."
    className="max-w-56 space-y-3"
  >
    <LatencyRange p50={40} p99={1400} />
    <LatencyRange />
  </Block>
);
