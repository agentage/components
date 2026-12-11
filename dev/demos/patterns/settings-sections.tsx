'use client';
import { useId, useState } from 'react';
import {
  Chip,
  FormField,
  Input,
  MiniBars,
  Progress,
  RadioGroup,
  RadioGroupItem,
  SettingsHeading,
  SettingsRow,
  SettingsSection,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../../src';
import {
  SETTINGS_EXTENSIONS,
  SETTINGS_USAGE as U,
  SETTINGS_ZOOMS,
} from '../../lib/shell-settings-data';

const STATE_CHIP = { running: 'success', failed: 'destructive', stopped: 'secondary' } as const;

const Account = () => (
  <SettingsSection title="Account" description="Your name and id as the host knows them.">
    <FormField label="Name">
      <Input value="Demo User" readOnly />
    </FormField>
    <FormField label="User id">
      <Input value="usr_demo_7f3a9c21e4b8" readOnly mono />
    </FormField>
  </SettingsSection>
);

const Usage = () => (
  <SettingsSection title="Your usage" meta={U.plan}>
    <p className="m-0">{U.percent}% of your weekly limit used.</p>
    <SettingsRow
      label={<b className="font-semibold">This week</b>}
      description={`Resets ${U.resets}`}
    >
      <Progress value={U.percent} label="Weekly limit" className="flex-[2.5]" />
      <span className="text-xs text-muted-foreground">{U.percent}% used</span>
    </SettingsRow>
    <MiniBars
      data={U.days.map((d) => d.calls)}
      height={96}
      className="h-24"
      chartLabel="Calls per day this week"
    />
    <div
      className="-mt-1.5 grid grid-cols-7 text-center text-xs text-muted-foreground"
      aria-hidden="true"
    >
      {U.days.map((d) => (
        <span key={d.day}>{d.day}</span>
      ))}
    </div>
    <SettingsHeading>By app</SettingsHeading>
    <Table size="sm">
      <TableHeader>
        <TableRow>
          <TableHead>App</TableHead>
          <TableHead className="text-right">Calls</TableHead>
          <TableHead className="text-right">Tokens</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {U.byApp.map((r) => (
          <TableRow key={r.app}>
            <TableCell className="font-mono">{r.app}</TableCell>
            <TableCell className="text-right">{r.calls.toLocaleString('en')}</TableCell>
            <TableCell className="text-right">{r.tokens}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </SettingsSection>
);

const Appearance = () => {
  const [zoom, setZoom] = useState('100');
  const labelId = useId();
  return (
    <SettingsSection title="Appearance" description="One dark theme.">
      <SettingsHeading id={labelId}>Interface zoom</SettingsHeading>
      <RadioGroup size="md" aria-labelledby={labelId} value={zoom} onValueChange={setZoom}>
        {SETTINGS_ZOOMS.map((z) => (
          <RadioGroupItem key={z} value={String(z)}>
            {z}%
          </RadioGroupItem>
        ))}
      </RadioGroup>
    </SettingsSection>
  );
};

const Notifications = () => (
  <SettingsSection
    title="Notifications"
    description="What the shell shows when an app sends a notice."
  >
    <SettingsRow label="Show a toast for each notice">
      <Switch defaultChecked aria-label="Show a toast for each notice" />
    </SettingsRow>
    <SettingsRow label="Mark the inbox read when it opens">
      <Switch defaultChecked aria-label="Mark the inbox read when it opens" />
    </SettingsRow>
  </SettingsSection>
);

const Extensions = () => {
  const [on, setOn] = useState(() =>
    Object.fromEntries(SETTINGS_EXTENSIONS.map((x) => [x.id, x.state !== 'stopped']))
  );
  return (
    <SettingsSection title="Extensions" meta={`${SETTINGS_EXTENSIONS.length} installed`}>
      <div>
        {SETTINGS_EXTENSIONS.map((x) => {
          const state = on[x.id] ? (x.state === 'stopped' ? 'running' : x.state) : 'stopped';
          return (
            <SettingsRow
              key={x.id}
              label={
                <span className="flex items-baseline gap-2.5">
                  <b className="font-semibold">{x.title}</b>
                  <span className="font-mono text-xs text-muted-foreground">
                    {x.id} {x.version}
                  </span>
                </span>
              }
            >
              <Chip size="sm" variant={STATE_CHIP[state]}>
                {state}
              </Chip>
              <Switch
                checked={on[x.id]}
                aria-label={`${on[x.id] ? 'Stop' : 'Start'} ${x.title}`}
                onCheckedChange={(v) => setOn((o) => ({ ...o, [x.id]: v }))}
              />
            </SettingsRow>
          );
        })}
      </div>
    </SettingsSection>
  );
};

const Hosts = () => {
  const [host, setHost] = useState('local');
  return (
    <SettingsSection title="Hosts" description="Where your extensions run.">
      <RadioGroup size="md" aria-label="Host" value={host} onValueChange={setHost}>
        <RadioGroupItem value="local">Local (this machine)</RadioGroupItem>
        <RadioGroupItem value="cloud">Cloud</RadioGroupItem>
        <RadioGroupItem value="hybrid" disabled>
          Hybrid <span className="text-xs text-muted-foreground">coming soon</span>
        </RadioGroupItem>
      </RadioGroup>
    </SettingsSection>
  );
};

const Tokens = () => (
  <SettingsSection
    title="Tokens"
    description="Tokens for agents and scripts. Not built in this preview."
  />
);

const BODIES: Record<string, () => React.JSX.Element> = {
  account: Account,
  tokens: Tokens,
  usage: Usage,
  appearance: Appearance,
  notifications: Notifications,
  extensions: Extensions,
  hosts: Hosts,
};

/** The open section of the settings pattern. */
export const SettingsBody = ({ id }: { id: string }) => {
  const Body = BODIES[id];
  return Body ? <Body /> : null;
};
