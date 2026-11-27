import { Inbox } from 'lucide-react';

export default function EmptyState({
  title = 'No complaints found',
  description = 'Try clearing your active search filters or submit a new civic issue report.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-white border border-[#E3E8EF] rounded-xl">
      <div className="w-11 h-11 rounded-lg bg-[#F5F7FA] border border-[#E3E8EF] flex items-center justify-center text-[#718096] mb-3">
        <Inbox className="w-5 h-5" />
      </div>
      <h3 className="text-base font-semibold text-[#263445]">{title}</h3>
      <p className="text-sm text-[#718096] mt-1 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2 text-sm font-medium text-white bg-[#183153] hover:bg-[#183153]/90 rounded-lg transition-colors whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
