import { Check, Clock, CircleDot } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';

export default function ComplaintTimeline({ timeline = [] }) {
  return (
    <ol className="relative space-y-6">
      {timeline.map((item, idx) => {
        const isLast = idx === timeline.length - 1;
        const isCompleted = item.state === 'completed';
        const isCurrent = item.state === 'current';

        return (
          <li key={item.step} className="relative flex gap-4">
            {!isLast && (
              <span
                className={`absolute left-3.5 top-8 -bottom-6 w-px ${
                  isCompleted ? 'bg-[#27845B]/50' : 'bg-[#E3E8EF]'
                }`}
                aria-hidden="true"
              />
            )}

            <div
              className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 border ${
                isCompleted
                  ? 'bg-[#27845B] border-[#27845B] text-white'
                  : isCurrent
                  ? 'bg-[#168C85]/15 border-[#168C85] text-[#168C85]'
                  : 'bg-[#F5F7FA] border-[#E3E8EF] text-[#718096]'
              }`}
            >
              {isCompleted ? (
                <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
              ) : isCurrent ? (
                <CircleDot className="w-3.5 h-3.5" />
              ) : (
                <Clock className="w-3.5 h-3.5" />
              )}
            </div>

            <div className="flex-1 min-w-0 pt-0.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`text-sm font-semibold ${
                    isCompleted || isCurrent ? 'text-[#263445]' : 'text-[#718096]'
                  }`}
                >
                  {idx + 1}. {item.step}
                </p>
                <span className="text-xs text-[#718096] tabular-nums">
                  {item.timestamp ? formatDateTime(item.timestamp) : isCurrent ? 'In Queue' : 'Pending'}
                </span>
              </div>
              {item.detail && (
                <p className="text-xs text-[#718096] mt-1 leading-relaxed">{item.detail}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
