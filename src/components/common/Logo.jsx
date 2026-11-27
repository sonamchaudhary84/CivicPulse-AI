import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ to = '/', light = false }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168C85] rounded-md"
    >
      <span
        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg ${
          light ? 'bg-white/15 text-white' : 'bg-[#183153] text-white'
        }`}
        aria-hidden="true"
      >
        <MapPin className="w-4 h-4 text-[#168C85]" strokeWidth={2.5} />
      </span>
      <span
        className={`font-display text-lg font-bold tracking-tight whitespace-nowrap ${
          light ? 'text-white' : 'text-[#183153]'
        }`}
      >
        CivicPulse AI
      </span>
    </Link>
  );
}
