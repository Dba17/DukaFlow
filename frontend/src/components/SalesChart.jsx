import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

const data = [
  { day: 'Mon', sales: 2500 },
  { day: 'Tue', sales: 4200 },
  { day: 'Wed', sales: 3500 },
  { day: 'Thu', sales: 6000 },
  { day: 'Fri', sales: 4800 },
  { day: 'Sat', sales: 7500 },
  { day: 'Sun', sales: 6200 },
]

export default function SalesChart() {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="mb-6">
        <h3 className="font-bold text-slate-900">Sales Overview</h3>
        <p className="text-sm text-slate-500">
          Weekly sales performance
        </p>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis dataKey="day" axisLine={false} tickLine={false} />
            <YAxis axisLine={false} tickLine={false} />

            <Tooltip formatter={(value) => `${value.toLocaleString()} ETB`} />

            <Area
              type="monotone"
              dataKey="sales"
              stroke="#2563eb"
              strokeWidth={3}
              fill="url(#salesGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}