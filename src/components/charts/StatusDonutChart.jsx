import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

export default function StatusDonutChart({ data = [] }) {
  const total = data.reduce((acc, item) => acc + item.value, 0);

  return (
    <div className="bg-white border border-[#E3E8EF] rounded-xl p-5 flex flex-col">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[#183153]">Complaint Status Distribution</h3>
        <p className="text-xs text-[#718096] mt-0.5">Current workflow breakdown</p>
      </div>

      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={78}
              paddingAngle={2}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E3E8EF',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        {data.map((item) => (
          <div key={item.name} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-[#263445] truncate">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              <span className="truncate">{item.name}</span>
            </span>
            <span className="font-mono font-medium text-[#183153] tabular-nums">
              {item.value}
              {total > 0 ? ` (${Math.round((item.value / total) * 100)}%)` : ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
