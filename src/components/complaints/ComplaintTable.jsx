import { Link } from 'react-router-dom';
import { ArrowUpDown, Eye } from 'lucide-react';
import { PriorityIndicator, StatusIndicator } from '../common/StatusBadge';
import Pagination from '../common/Pagination';
import EmptyState from '../common/EmptyState';
import { formatDate } from '../../utils/formatters';

export default function ComplaintTable({
  complaints = [],
  mode = 'citizen',
  detailBasePath = '/citizen/complaints',
  currentPage = 1,
  pageSize = 6,
  onPageChange,
  sortField,
  sortOrder,
  onSort,
  emptyTitle,
  emptyDescription,
  onResetFilters,
}) {
  if (complaints.length === 0) {
    return (
      <EmptyState
        title={emptyTitle || 'No matching complaints'}
        description={emptyDescription || 'Adjust your search or filter selections to view civic complaints.'}
        actionLabel={onResetFilters ? 'Clear Filters' : undefined}
        onAction={onResetFilters}
      />
    );
  }

  const totalItems = complaints.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedRows = complaints.slice(startIdx, startIdx + pageSize);

  const renderSortButton = (field, label) => {
    if (!onSort) return <span>{label}</span>;
    const isActive = sortField === field;
    return (
      <button
        type="button"
        onClick={() => onSort(field)}
        className={`inline-flex items-center gap-1 font-semibold hover:text-[#183153] transition-colors ${
          isActive ? 'text-[#183153]' : 'text-[#718096]'
        }`}
      >
        <span>{label}</span>
        <ArrowUpDown className="w-3.5 h-3.5" />
      </button>
    );
  };

  return (
    <div className="bg-white border border-[#E3E8EF] rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E3E8EF] bg-[#F5F7FA] text-xs font-semibold text-[#718096]">
              <th className="py-3 px-4 whitespace-nowrap">
                {renderSortButton('id', 'Complaint ID')}
              </th>
              <th className="py-3 px-4 whitespace-nowrap">
                {mode === 'admin' ? 'Issue' : 'Issue Type'}
              </th>
              <th className="py-3 px-4 whitespace-nowrap">Location</th>
              {mode === 'admin' && (
                <th className="py-3 px-4 whitespace-nowrap">Department</th>
              )}
              {mode === 'citizen' && (
                <th className="py-3 px-4 whitespace-nowrap">
                  {renderSortButton('reportedAt', 'Date Reported')}
                </th>
              )}
              <th className="py-3 px-4 whitespace-nowrap">
                {renderSortButton('priority', 'Priority')}
              </th>
              <th className="py-3 px-4 whitespace-nowrap">
                {mode === 'admin' ? 'Status' : 'Current Status'}
              </th>
              {mode === 'admin' && (
                <th className="py-3 px-4 whitespace-nowrap">
                  {renderSortButton('reportedAt', 'Date')}
                </th>
              )}
              <th className="py-3 px-4 text-right whitespace-nowrap">
                {mode === 'admin' ? 'Action' : 'View Details'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E3E8EF] text-sm">
            {paginatedRows.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-[#F5F7FA]/70 transition-colors"
              >
                <td className="py-3.5 px-4 font-mono text-xs font-medium text-[#183153] tabular-nums whitespace-nowrap">
                  {item.id}
                </td>
                <td className="py-3.5 px-4 max-w-[240px]">
                  <p className="font-medium text-[#263445] truncate">{item.title}</p>
                  <p className="text-xs text-[#718096] truncate">{item.category}</p>
                </td>
                <td className="py-3.5 px-4 max-w-[220px]">
                  <p className="text-[#263445] truncate">{item.location.ward}</p>
                  <p className="text-xs text-[#718096] truncate">{item.location.address}</p>
                </td>
                {mode === 'admin' && (
                  <td className="py-3.5 px-4 text-xs text-[#263445] whitespace-nowrap">
                    {item.department}
                  </td>
                )}
                {mode === 'citizen' && (
                  <td className="py-3.5 px-4 text-xs text-[#718096] tabular-nums whitespace-nowrap">
                    {formatDate(item.reportedAt)}
                  </td>
                )}
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <PriorityIndicator priority={item.priority} />
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <StatusIndicator status={item.status} />
                </td>
                {mode === 'admin' && (
                  <td className="py-3.5 px-4 text-xs text-[#718096] tabular-nums whitespace-nowrap">
                    {formatDate(item.reportedAt)}
                  </td>
                )}
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <Link
                    to={`${detailBasePath}/${item.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#183153] border border-[#E3E8EF] rounded-lg hover:bg-[#F5F7FA] transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#168C85]" />
                    <span>{mode === 'admin' ? 'Manage' : 'Details'}</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {onPageChange && (
        <Pagination
          currentPage={safePage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
