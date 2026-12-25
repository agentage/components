'use client';
import { useEffect, useRef, useState } from 'react';
import { Button, Markdown } from '../../src';
import { Block } from '../components/demo';
import { ANSWER } from '../lib/chat-data';

export const Example = () => (
  <Block
    caption="Headings, lists, inline code, links, tables and fenced code highlighted by its language."
    className="max-w-[460px]"
  >
    <Markdown>{ANSWER}</Markdown>
  </Block>
);

export const Variants = () => (
  <Block
    caption="A task list: each box sits in a 24 px target, so a near miss still counts."
    className="max-w-[460px]"
  >
    <Markdown>
      {'- [x] Ship the tree view\n- [x] Port the tab strip\n- [ ] Replace the shell copies'}
    </Markdown>
  </Block>
);

const useStream = (text: string) => {
  const [n, setN] = useState(text.length);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(timer.current), []);
  const play = (): void => {
    window.clearInterval(timer.current);
    setN(0);
    timer.current = window.setInterval(() => {
      setN((v) => {
        if (v >= text.length) window.clearInterval(timer.current);
        return Math.min(text.length, v + 6);
      });
    }, 30);
  };
  return [text.slice(0, n), play] as const;
};

export const States = () => {
  const [shown, play] = useStream(ANSWER);
  return (
    <Block
      caption="Streaming: the same component re-renders with a growing string. Earlier blocks stay in place; nothing flashes."
      className="max-w-[460px]"
    >
      <Button variant="outline" onClick={play} className="mb-3">
        Stream the answer
      </Button>
      <Markdown>{shown}</Markdown>
    </Block>
  );
};

export const Composition = () => (
  <>
    <Block
      caption="Raw HTML in the text shows as text; it is never rendered."
      className="max-w-[460px]"
    >
      <Markdown>{'A tag in the answer: <script>alert(1)</script> stays text.'}</Markdown>
    </Block>
    <Block
      caption='images="link" shows each image as a link and loads nothing, for text from a model or a note.'
      className="max-w-[460px]"
    >
      <Markdown images="link">{'![Release chart](https://example.test/chart.png)'}</Markdown>
    </Block>
  </>
);
