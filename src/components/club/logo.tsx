import { Link } from "@tanstack/react-router";

export function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-2" aria-label="Clube Delivery — início">
      {/* Mesma arte do favicon (círculo com "%"), para o logo e a aba do navegador serem iguais. */}
      <img
        src="/favicon.svg"
        alt=""
        width={40}
        height={40}
        className="size-10 -rotate-6 transition-transform group-hover:rotate-0"
      />
      <span className="font-display text-xl font-extrabold leading-none tracking-tight">
        Clube<span className="text-primary">Delivery</span>
      </span>
    </Link>
  );
}
