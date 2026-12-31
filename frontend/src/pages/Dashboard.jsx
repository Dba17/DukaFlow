import {
  DollarSign,
  ShoppingCart,
  Package,
  AlertTriangle,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import StatCard from '../components/StatCard'
import SalesChart from '../components/SalesChart'

const transactions = [
  { id: '#SALE-001', customer: 'Abebe Bekele', amount: '2,500 ETB', status: 'Completed' },
  { id: '#SALE-002', customer: 'Hana Ali', amount: '1,200 ETB', status: 'Completed' },
  { id: '#SALE-003', customer: 'Mohammed Ahmed', amount: '3,400 ETB', status: 'Pending' },
]

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />

      <main className="flex-1 min-w-0">
        <Header />

        <div className="p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <StatCard
              title="Total Sales"
              value="45,200 ETB"
              change="+12.5%"
              icon={DollarSign}
            />

            <StatCard
              title="Total Orders"
              value="128"
              change="+8.2%"
              icon={ShoppingCart}
            />

            <StatCard
              title="Products"
              value="356"
              change="+4.3%"
              icon={Package}
            />

            <StatCard
              title="Low Stock Items"
              value="12"
              change="+2 items"
              positive={false}
              icon={AlertTriangle}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-7">
            <div className="xl:col-span-2">
              <SalesChart />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-bold text-slate-900">
                Inventory Alerts
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Products requiring attention
              </p>

              {[
                { name: 'Classic Shirt', stock: 3 },
                { name: 'Blue Jeans', stock: 2 },
                { name: 'Leather Shoes', stock: 1 },
              ].map((item) => (
                <div
                  key={item.name}
                  className="flex justify-between items-center border-b border-slate-100 py-4"
                >
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-slate-400">Remaining stock</p>
                  </div>

                  <span className="text-sm font-bold text-red-600">
                    {item.stock} left
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 mt-7">
            <h3 className="font-bold text-slate-900 mb-5">
              Recent Transactions
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-slate-500 bg-slate-50">
                  <tr>
                    <th className="p-3">Transaction ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b border-slate-100">
                      <td className="p-3 font-medium">{transaction.id}</td>
                      <td className="p-3">{transaction.customer}</td>
                      <td className="p-3 font-semibold">{transaction.amount}</td>
                      <td className="p-3">
                        <span className={`px-3 py-1 rounded-full text-xs ${
                          transaction.status === 'Completed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {transaction.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
  )
}