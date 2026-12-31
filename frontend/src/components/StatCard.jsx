import { TrendingUp, TrendingDown } from 'lucide-react'

export default function StatCard({
  title,
  value,
  change,
  positive = true,
  icon: Icon,
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{title}</p>

        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
          <Icon size={21} />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-slate-900 mt-4">
        {value}
      </h3>

      <div className={`flex items-center gap-1 mt-2 text-xs ${
        positive ? 'text-green-600' : 'text-red-600'
      }`}>
        {positive ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
        <span>{change}</span>
        <span className="text-slate-400">vs last month</span>
      </div>
    </div>
  )
}