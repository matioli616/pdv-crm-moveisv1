export default function PageHeader({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between px-8 py-5 bg-paper border-b border-line">
      <div>
        <h2 className="font-display text-[25px] font-semibold text-ink">{title}</h2>
        {sub && <p className="text-sm text-muted mt-0.5">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
