import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Receipt,
  BarChart3,
  Settings,
  Store,
} from 'lucide-react'

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { name: 'Products', icon: Package, path: '/products' },
  { name: 'Sales & POS', icon: ShoppingBag },
  { name: 'Customers', icon: Users },
  { name: 'Expenses', icon: Receipt },
  { name: 'Reports', icon: BarChart3 },
]

export default function Sidebar() {
  let businessName = 'Your Business'

  try {
    const business = JSON.parse(
      localStorage.getItem('dukaflow_business') || 'null',
    )
    if (business?.name) businessName = business.name
  } catch {
    // Use the default business label.
  }

  return (
    <aside className="w-64 min-h-screen bg-slate-950 text-white p-5 flex flex-col shrink-0">
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-blue-600 p-2 rounded-xl">
          <Store size={24} />
        </div>

        <div>
          <h1 className="text-xl font-bold">DukaFlow</h1>
          <p className="text-xs text-slate-400">Business Management</p>
        </div>
      </div>

      <p className="text-xs text-slate-500 uppercase mb-4">
        Main Menu
      </p>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon

          if (!item.path) {
            return (
              <button
                key={item.name}
                type="button"
                disabled
                title="Coming soon"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-slate-500 opacity-60 cursor-not-allowed"
              >
                <Icon size={19} />
                {item.name}
              </button>
            )
          }

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-auto">
        <button
          type="button"
          disabled
          title="Coming soon"
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 opacity-60 cursor-not-allowed"
        >
          <Settings size={19} />
          Settings
        </button>

        <div className="border-t border-slate-800 mt-5 pt-5">
          <p className="text-sm font-semibold truncate">{businessName}</p>
          <p className="text-xs text-slate-500">DukaFlow Business</p>
        </div>
      </div>
    </aside>
  )
}
