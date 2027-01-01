
import { useState } from 'react'
import { Bell, Search, LogOut, ChevronDown, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  function handleLogout() {
    localStorage.removeItem('dukaflow_business_id')
    localStorage.removeItem('dukaflow_business')
    logout()
    navigate('/login', { replace: true })
  }

  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U'

  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Dashboard
        </h2>
        <p className="text-sm text-slate-500">
          Welcome back! Here's your business overview.
        </p>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden md:flex items-center bg-slate-100 rounded-lg px-3 py-2">
          <Search size={18} className="text-slate-400" />
          <input
            placeholder="Search..."
            className="bg-transparent outline-none px-2 text-sm w-40"
          />
        </div>

        <button className="relative text-slate-600">
          <Bell size={22} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-3 rounded-lg p-2 hover:bg-slate-50"
          >
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              {initials}
            </div>

            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-slate-800">
                {user?.fullName || 'User'}
              </p>
              <p className="text-xs text-slate-500">
                {user?.email || 'Account'}
              </p>
            </div>

            <ChevronDown size={16} className="text-slate-500" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 rounded-xl border border-slate-200 bg-white py-2 shadow-lg z-50">
              <div className="border-b border-slate-100 px-4 py-3">
                <p className="text-xs text-slate-500">Signed in as</p>
                <p className="mt-1 truncate text-sm font-medium text-slate-800">
                  {user?.email}
                </p>
              </div>

              <button
                onClick={() => {
                  setMenuOpen(false)
                  navigate('/businesses')
                }}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50"
              >
                <User size={17} />
                Switch business
              </button>

              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
