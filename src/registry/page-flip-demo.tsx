"use client";

import { PageFlip } from "./page-flip";

const CHAPTERS = [
  {
    title: "The Quiet Harbour",
    text: "Fog rolled in before dawn, and the boats sat still as sleeping gulls along the pier.",
  },
  {
    title: "",
    text: "Mara counted the lanterns twice. One was missing, and it had never been missing before.",
  },
  {
    title: "Salt and Paper",
    text: "The lighthouse keeper kept a ledger of every ship that passed, written in a careful hand.",
  },
  { title: "", text: "On the last page, in ink still wet, someone had written her name." },
  {
    title: "Low Tide",
    text: "By noon the water had pulled back so far that the old wreck showed its ribs.",
  },
  { title: "", text: "She waded out with the ledger under her arm and the lantern in her hand." },
];

const pages = [
  <div
    key="cover"
    className="flex h-full flex-col justify-between bg-primary p-6 text-primary-foreground"
  >
    <span className="text-xs uppercase tracking-[0.2em] opacity-70">A novella</span>
    <div>
      <span className="block font-serif text-3xl leading-tight">The Lantern Ledger</span>
      <span className="mt-2 block text-sm text-primary-foreground/80">
        Drag the page or press the arrow keys
      </span>
    </div>
  </div>,
  ...CHAPTERS.map((c, i) => (
    <div key={i} className="flex h-full flex-col p-6 font-serif text-foreground">
      {c.title && <p className="mb-3 text-lg font-semibold">{c.title}</p>}
      <p className="text-sm leading-relaxed text-muted-foreground">{c.text}</p>
      <span className="mt-auto text-center text-xs text-muted-foreground">{i + 1}</span>
    </div>
  )),
  <div
    key="end"
    className="flex h-full items-center justify-center bg-muted font-serif text-muted-foreground"
  >
    The end
  </div>,
];

export default function PageFlipDemo() {
  return (
    <div className="flex min-h-[460px] w-full items-center justify-center overflow-hidden p-8">
      <PageFlip pages={pages} />
    </div>
  );
}
