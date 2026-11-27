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

export default function DepartmentBarChart({ data = [] }) {
  return (
    <div className="bg-white border border-[#E3E8EF] rounded-xl p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[#183153]">Department-wise Complaints</h3>
        <p className="text-xs text-[#718096] mt-0.5">Active workload vs resolved tickets per municipal wing</p>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E3E8EF" vertical={false} />
            <XAxis
              dataKey="department"
              tick={{ fill: '#718096', fontSize: 11 }}
              axisLine={{ stroke: '#E3E8EF' }}
              tickLine={false}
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
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Bar dataKey="active" name="Active / Pending" fill="#E58B35" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="resolved" name="Resolved" fill="#27845B" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
