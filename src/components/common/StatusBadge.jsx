import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  Wrench,
  XCircle,
} from 'lucide-react';

const STATUS_STYLES = {
  Submitted: {
    text: 'text-[#183153]',
    bg: 'bg-[#F5F7FA] border-[#E3E8EF]',
    Icon: FileText,
  },
  'Under Review': {
    text: 'text-[#8C6A15]',
    bg: 'bg-[#D6A83E]/12 border-[#D6A83E]/35',
    Icon: Clock,
  },
  Assigned: {
    text: 'text-[#A15614]',
    bg: 'bg-[#E58B35]/12 border-[#E58B35]/35',
    Icon: Info,
  },
  'In Progress': {
    text: 'text-[#0F6963]',
    bg: 'bg-[#168C85]/12 border-[#168C85]/35',
    Icon: Wrench,
  },
  Resolved: {
    text: 'text-[#1E6A48]',
    bg: 'bg-[#27845B]/12 border-[#27845B]/35',
    Icon: CheckCircle2,
  },
  Rejected: {
    text: 'text-[#526071]',
    bg: 'bg-[#718096]/12 border-[#718096]/30',
    Icon: XCircle,
  },
};

const PRIORITY_STYLES = {
  Critical: {
    text: 'text-[#B22E2E]',
    bg: 'bg-[#D94848]/10 border-[#D94848]/30',
    Icon: AlertCircle,
  },
  High: {
    text: 'text-[#B45D12]',
    bg: 'bg-[#E58B35]/12 border-[#E58B35]/30',
    Icon: AlertTriangle,
  },
  Medium: {
    text: 'text-[#8C6A15]',
    bg: 'bg-[#D6A83E]/12 border-[#D6A83E]/30',
    Icon: Info,
  },
  Low: {
    text: 'text-[#1E6A48]',
    bg: 'bg-[#27845B]/10 border-[#27845B]/25',
    Icon: CheckCircle2,
  },
};

export function StatusIndicator({ status }) {
  const cfg = STATUS_STYLES[status] || STATUS_STYLES.Submitted;
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${cfg.bg} ${cfg.text}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}

export function PriorityIndicator({ priority }) {
  const cfg = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  const Icon = cfg.Icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${cfg.bg} ${cfg.text}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{priority}</span>
    </span>
  );
}
