import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-[#E3E8EF] bg-white text-xs text-[#718096]">
      <p className="tabular-nums">
        Showing <span className="font-medium text-[#263445]">{start}</span> to{' '}
        <span className="font-medium text-[#263445]">{end}</span> of{' '}
        <span className="font-medium text-[#263445]">{totalItems}</span> complaints
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E3E8EF] bg-white text-[#263445] font-medium hover:bg-[#F5F7FA] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Previous</span>
        </button>
        <span className="px-2.5 py-1.5 tabular-nums font-medium text-[#263445]">
          Page {currentPage} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E3E8EF] bg-white text-[#263445] font-medium hover:bg-[#F5F7FA] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
