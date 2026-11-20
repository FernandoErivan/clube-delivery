import { cn } from "@/lib/utils";

const tones = [
  "bg-primary text-primary-foreground",
  "bg-highlight text-highlight-foreground",
  "bg-success text-success-foreground",
  "bg-ink text-ink-foreground",
];

export function EstablishmentAvatar({
  name,
  imageUrl,
  className,
}: {
  name: string;
  imageUrl?: string | undefined;
  className?: string | undefined;
}) {
  const tone = tones[(name.charCodeAt(0) || 0) % tones.length];
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        loading="lazy"
        className={cn("rounded-xl border-2 border-ink object-cover", className)}
      />
    );
  }
  return (
    <div
      className={cn(
        "grid place-items-center rounded-xl border-2 border-ink font-display font-extrabold",
        tone,
        className,
      )}
      aria-hidden
    >
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}
