export function SiteFooter() {
  return (
    <footer className="mt-16 border-t-2 border-ink bg-ink text-ink-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-display text-xl font-extrabold">
          Clube<span className="text-primary">Delivery</span>
        </p>
        <p className="text-base opacity-90">
          Descontos dos seus restaurantes favoritos, direto no seu pedido.
        </p>
      </div>
    </footer>
  );
}
