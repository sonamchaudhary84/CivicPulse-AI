import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function RegionBarChart({ data = [] }) {
  return (
    <div className="bg-white border border-[#E3E8EF] rounded-xl p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[#183153]">Region-wise Resolved vs Pending</h3>
        <p className="text-xs text-[#718096] mt-0.5">Zone-level civic performance from live complaints</p>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 20, left: 24, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E3E8EF" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: '#718096', fontSize: 11 }}
              axisLine={{ stroke: '#E3E8EF' }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="region"
              width={120}
              tick={{ fill: '#263445', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E3E8EF',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Bar dataKey="resolved" name="Resolved" stackId="a" fill="#168C85" maxBarSize={20} />
            <Bar dataKey="pending" name="Pending" stackId="a" fill="#D6A83E" radius={[0, 4, 4, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
