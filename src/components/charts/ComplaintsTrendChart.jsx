import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function ComplaintsTrendChart({
  data = [],
  title = 'Complaints Over Time',
  subtitle = 'Monthly reported vs resolved volume',
}) {
  return (
    <div className="bg-white border border-[#E3E8EF] rounded-xl p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[#183153]">{title}</h3>
        <p className="text-xs text-[#718096] mt-0.5">{subtitle}</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E3E8EF" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: '#718096', fontSize: 12 }}
              axisLine={{ stroke: '#E3E8EF' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#718096', fontSize: 12 }}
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
            <Line
              type="monotone"
              dataKey="reported"
              name="Reported"
              stroke="#183153"
              strokeWidth={2.25}
              dot={{ r: 3.5, fill: '#183153' }}
            />
            <Line
              type="monotone"
              dataKey="resolved"
              name="Resolved"
              stroke="#168C85"
              strokeWidth={2.25}
              dot={{ r: 3.5, fill: '#168C85' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
