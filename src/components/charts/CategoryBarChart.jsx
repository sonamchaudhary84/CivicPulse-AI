import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function CategoryBarChart({ data = [] }) {
  return (
    <div className="bg-white border border-[#E3E8EF] rounded-xl p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[#183153]">Complaints by Category</h3>
        <p className="text-xs text-[#718096] mt-0.5">Distribution across civic issue types</p>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E3E8EF" vertical={false} />
            <XAxis
              dataKey="category"
              tick={{ fill: '#718096', fontSize: 11 }}
              axisLine={{ stroke: '#E3E8EF' }}
              tickLine={false}
              interval={0}
              angle={-18}
              textAnchor="end"
              height={48}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: '#718096', fontSize: 11 }}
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
            <Bar dataKey="count" name="Complaints" fill="#183153" radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
