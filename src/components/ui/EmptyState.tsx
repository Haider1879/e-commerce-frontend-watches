export function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 py-16 text-center">
      <p className="font-serif text-xl text-ink/80">{title}</p>
      {subtitle && <p className="text-sm text-ink/50">{subtitle}</p>}
    </div>
  );
}
