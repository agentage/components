import { StateStrip, type StripState } from '../../src';
import { Block } from '../components/demo';

const week: StripState[] = Array.from({ length: 84 }, (_, i) =>
  i === 30 || i === 31 ? 'degraded' : i === 64 ? 'down' : i < 6 ? 'none' : 'ok'
);

export const Example = () => (
  <Block caption="Seven days, one cell for 2 hours. The name of the strip counts the states.">
    <StateStrip states={week} label="State in the last 7 days" className="max-w-xl" />
  </Block>
);

export const States = () => (
  <Block
    caption="The four states, then a strip with no data. The height stays the same."
    className="max-w-xl space-y-3"
  >
    <StateStrip states={['ok', 'degraded', 'down', 'none']} label="The four states" />
    <StateStrip states={[]} />
  </Block>
);
