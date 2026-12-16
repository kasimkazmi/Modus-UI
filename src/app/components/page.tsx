import React from "react";
import Link from "next/link";
import { MoveRight } from "lucide-react";
import { registry } from "@/registry";
import { isNew, platformOf } from "@/lib/registry";
import { NewBadge } from "@/components/new-badge";
import { PlatformIcon, type ComponentPlatform } from "@/components/platform-icon";

const COMPONENT_LIST: {
  title: string;
  href: string;
  isNew?: boolean;
  platform?: ComponentPlatform;
  disabled?: boolean;
}[] = [
  ...registry.map((item) => ({
    title: item.title,
    href: `/components/${item.name}`,
    isNew: isNew(item),
    platform: platformOf(item),
  })),
  { title: "Coming Soon", href: "/components/coming-soon", disabled: true },
];

export default function ComponentsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <header className="mb-20">
        <h1 className="mb-6 font-serif text-5xl tracking-tight text-foreground md:text-6xl">
          Components
        </h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Explore our collection of premium React components designed for clarity, accuracy, and
          effortless trust. Built for modern editorial interfaces.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-x-12 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
        {COMPONENT_LIST.map((component) => (
          <div key={component.title} className="group relative">
            {component.disabled ? (
              <div className="flex cursor-not-allowed items-center justify-between border-b border-transparent py-2 text-muted-foreground/40">
                <span className="text-base font-medium">{component.title}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-0 transition-opacity group-hover:opacity-100">
                  Coming Soon
                </span>
              </div>
            ) : (
              <Link
                href={component.href}
                prefetch={false}
                className="group flex items-center justify-between border-b border-border/40 py-2 transition-all duration-300 hover:border-foreground"
              >
                <span className="flex items-center gap-2 text-base font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                  {component.platform && <PlatformIcon platform={component.platform} />}
                  {component.title}
                  {component.isNew && <NewBadge />}
                </span>
                <MoveRight className="h-4 w-4 -translate-x-2 text-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            )}
          </div>
        ))}
      </div>

      <footer className="mt-32 flex items-center justify-between border-t border-border/40 pt-8 text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/40">
        <span>Modus UI Library</span>
        <span>Version 1.0.0</span>
      </footer>
    </div>
  );
}
