import type { ReactNode } from "react";

import heroImage from "@/assets/hero-delivery.jpg";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-20">
      <div className="hidden lg:block">
        <img
          src={heroImage}
          alt="Ilustração de comidas e cupons de desconto"
          width={1280}
          height={1024}
          loading="lazy"
          className="w-full -rotate-2 rounded-3xl border-2 border-ink shadow-pop-lg"
        />
      </div>
      <div className="mx-auto w-full max-w-md animate-rise rounded-3xl border-2 border-ink bg-card p-6 shadow-pop-lg sm:p-8">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="mt-1 text-muted-foreground">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
