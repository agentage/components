import { Button, Page } from '../../src';
import { Block } from '../components/demo';

const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="flex h-72 w-full max-w-2xl flex-col rounded-[10px] border border-border bg-sidebar">
    {children}
  </div>
);

const Body = () => (
  <>
    <h2 className="mt-0 mb-2 text-lg font-semibold">Summary</h2>
    <p className="m-0 mb-3">Owns the cloud host and the weekly release.</p>
    {Array.from({ length: 8 }, (_, i) => (
      <p key={i} className="m-0 mb-3 text-muted-foreground">
        Note line {i + 1}: the page scrolls inside its own box, so the shell around it stays put.
      </p>
    ))}
  </>
);

export const Example = () => (
  <Block caption="The main area of an app: one scroll box, the 18 px body padding (48 px at the bottom), a 22 px heading with actions.">
    <Frame>
      <Page heading="alex.md" actions={<Button variant="outline">Edit</Button>} tabIndex={0}>
        <Body />
      </Page>
    </Frame>
  </Block>
);

export const Variants = () => (
  <Block caption="maxWidth caps a reading column; the page stays left-aligned.">
    <Frame>
      <Page heading="A narrow page" maxWidth={360} tabIndex={0}>
        <Body />
      </Page>
    </Frame>
  </Block>
);

export const States = () => (
  <>
    <Block caption="fill: the page does not scroll; the child takes the rest of the height and scrolls by itself.">
      <Frame>
        <Page heading="Log" actions={<Button variant="outline">Refresh</Button>} fill>
          <section
            aria-label="Log lines"
            tabIndex={0}
            className="min-h-0 flex-1 overflow-auto rounded-[10px] border border-border bg-card p-3"
          >
            <Body />
          </section>
        </Page>
      </Frame>
    </Block>
    <Block caption="Actions without a heading: one right-aligned row above the content.">
      <Frame>
        <Page actions={<Button variant="outline">Add</Button>} tabIndex={0}>
          <Body />
        </Page>
      </Frame>
    </Block>
  </>
);
