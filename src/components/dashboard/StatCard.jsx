export default function StatCard({ label, value, subtitle, tone = 'default' }) {
  const toneValueClass = {
    default: 'text-[#183153]',
    teal: 'text-[#168C85]',
    resolved: 'text-[#27845B]',
    high: 'text-[#E58B35]',
    critical: 'text-[#D94848]',
  }[tone] || 'text-[#183153]';

  return (
    <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 flex flex-col justify-between gap-2">
      <p className="text-xs font-medium text-[#718096]">{label}</p>
      <p className={`font-display text-2xl sm:text-3xl font-bold tabular-nums tracking-tight ${toneValueClass}`}>
        {value}
      </p>
      {subtitle && <p className="text-xs text-[#718096]">{subtitle}</p>}
    </div>
  );
}
