'use client';
import { useRef, useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogWindow,
  DialogFooter,
  FormField,
  Input,
  Textarea,
} from '../../src';
import { Block, Row } from '../components/demo';

export const Example = () => {
  const [open, setOpen] = useState(false);
  return (
    <Block caption="A centred dialog with a title, a form and a footer. Escape, a backdrop click or the close button dismisses it.">
      <Button onClick={() => setOpen(true)}>New report</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="New report"
        description="Name the report and describe what it covers."
      >
        <div className="space-y-3">
          <FormField label="Name" required>
            <Input placeholder="Weekly usage" />
          </FormField>
          <FormField label="Summary">
            <Textarea placeholder="What does the report cover?" rows={3} />
          </FormField>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => setOpen(false)}>Create</Button>
        </DialogFooter>
      </Dialog>
    </Block>
  );
};

const SecretDialog = () => {
  const [open, setOpen] = useState(false);
  const done = useRef<HTMLButtonElement>(null);
  return (
    <Block caption="dismissible={false} turns off Escape, the backdrop and the close button, so only your own button closes it. initialFocus sets the element that takes the focus.">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Show token
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        dismissible={false}
        initialFocus={done}
        title="Copy your token"
        description="You see this token only now."
      >
        Copy the token, then click Done to close this window.
        <DialogFooter>
          <Button ref={done} onClick={() => setOpen(false)}>
            Done
          </Button>
        </DialogFooter>
      </Dialog>
    </Block>
  );
};

const Confirms = () => {
  const [kind, setKind] = useState<'default' | 'destructive' | null>(null);
  return (
    <Block caption="With onConfirm it is a confirm dialog: Cancel and Confirm, focus on the safe action. The tone colours the confirm button.">
      <Row>
        <Button variant="outline" onClick={() => setKind('default')}>
          Publish report
        </Button>
        <Button variant="destructive" onClick={() => setKind('destructive')}>
          Remove report
        </Button>
      </Row>
      <Dialog
        open={kind !== null}
        onOpenChange={() => setKind(null)}
        title={kind === 'destructive' ? 'Remove the report?' : 'Publish the report?'}
        description={
          kind === 'destructive' ? 'The report is deleted for everyone.' : 'Everyone can read it.'
        }
        confirmLabel={kind === 'destructive' ? 'Remove' : 'Publish'}
        tone={kind ?? 'default'}
        onConfirm={() => {}}
      />
    </Block>
  );
};

export const Variants = () => (
  <div className="space-y-5">
    <Confirms />
    <SecretDialog />
  </div>
);

export const Sizes = () => {
  const [size, setSize] = useState<'sm' | 'md' | 'lg' | null>(null);
  const [win, setWin] = useState(false);
  return (
    <div className="space-y-5">
      <Block caption="size sm 440 px, md 560 px (default), lg 800 px, xl the 1020 x 800 px settings box.">
        <Row>
          {(['sm', 'md', 'lg'] as const).map((s) => (
            <Button key={s} variant="outline" onClick={() => setSize(s)}>
              Open {s}
            </Button>
          ))}
        </Row>
        <Dialog
          open={size !== null}
          onOpenChange={() => setSize(null)}
          size={size ?? 'md'}
          title={`A ${size ?? 'md'} dialog`}
        >
          The body takes the width of the size.
        </Dialog>
      </Block>
      <Block caption="draggable and resizable: move it by the title bar, resize it by any edge or corner (min 320 x 180, kept inside the window). Alt+arrows move it, Alt+Shift+arrows resize it.">
        <Button variant="outline" onClick={() => setWin(true)}>
          Open settings window
        </Button>
        <DialogWindow
          open={win}
          onOpenChange={setWin}
          size="lg"
          draggable
          resizable
          title="Settings"
          description="Drag the title bar, or an edge or corner."
        >
          <div className="space-y-3">
            <FormField label="Display name">
              <Input placeholder="Demo User" />
            </FormField>
            <FormField label="About">
              <Textarea rows={4} placeholder="A few words" />
            </FormField>
          </div>
        </DialogWindow>
      </Block>
    </div>
  );
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const States = () => {
  const [kind, setKind] = useState<'typed' | 'async' | null>(null);
  return (
    <Block caption="confirmText keeps Confirm disabled until the phrase is retyped exactly. A promise from onConfirm keeps the dialog open with a pending confirm until it settles.">
      <Row>
        <Button variant="destructive" onClick={() => setKind('typed')}>
          Delete folder
        </Button>
        <Button variant="outline" onClick={() => setKind('async')}>
          Archive folder
        </Button>
      </Row>
      <Dialog
        open={kind === 'typed'}
        onOpenChange={() => setKind(null)}
        title="Delete work-notes?"
        description="Every file in this folder is deleted. This cannot be undone."
        tone="destructive"
        confirmText="work-notes"
        confirmLabel="Delete folder"
        onConfirm={() => {}}
      />
      <Dialog
        open={kind === 'async'}
        onOpenChange={() => setKind(null)}
        title="Archive work-notes?"
        description="The folder becomes read-only. It takes a moment."
        confirmLabel="Archive"
        onConfirm={() => wait(1500)}
      />
    </Block>
  );
};

export const Composition = () => {
  const [open, setOpen] = useState(false);
  return (
    <Block caption="Danger zone: a card at the end of a settings page whose action opens a destructive dialog. Every overlay portals to document.body, so a clipping or scrolling parent never cuts it off.">
      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle>Danger zone</CardTitle>
          <CardDescription>Actions here cannot be undone.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="m-0 text-ui font-medium">Delete this project</p>
              <p className="m-0 text-xs text-muted-foreground">
                Removes every run, secret and log of my-project.
              </p>
            </div>
            <Button variant="destructive" size="sm" onClick={() => setOpen(true)}>
              Delete project
            </Button>
          </div>
        </CardContent>
      </Card>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Delete my-project?"
        description="The project and all its data are removed. This cannot be undone."
        tone="destructive"
        confirmText="my-project"
        confirmLabel="Delete project"
        onConfirm={() => {}}
      />
    </Block>
  );
};
