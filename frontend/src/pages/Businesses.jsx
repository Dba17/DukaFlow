
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2, Plus, Store, LogOut, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

export default function Businesses() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [businesses, setBusinesses] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
  })

  useEffect(() => {
    async function loadBusinesses() {
      try {
        const response = await api.get('/api/businesses')
        setBusinesses(response.data.businesses || [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load your businesses. Please try again.',
        )
      } finally {
        setLoading(false)
      }
    }

    loadBusinesses()
  }, [])

  function selectBusiness(business) {
    localStorage.setItem('dukaflow_business_id', business.id)
    localStorage.setItem('dukaflow_business', JSON.stringify(business))
    navigate('/dashboard')
  }

  async function handleCreateBusiness(e) {
    e.preventDefault()
    setError('')
    setCreating(true)

    try {
      const response = await api.post('/api/businesses', form)
      const business = response.data.business

      if (!business?.id) {
        throw new Error('Business was created, but its details were not returned.')
      }

      setBusinesses((previous) => [...previous, business])
      selectBusiness(business)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Unable to create your business.',
      )
    } finally {
      setCreating(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('dukaflow_business_id')
    localStorage.removeItem('dukaflow_business')
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-blue-600 p-2 text-white">
              <Store size={22} />
            </div>
            <span className="text-xl font-bold text-slate-900">
              DukaFlow
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <div className="mb-10">
          <p className="text-sm font-medium text-blue-600">
            BUSINESS WORKSPACE
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Welcome, {user?.fullName || 'there'}!
          </h1>

          <p className="mt-2 text-slate-500">
            Select a business to continue or create a new one.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-slate-500">Loading your businesses...</p>
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            <section>
              <h2 className="mb-4 text-lg font-semibold text-slate-900">
                Your businesses
              </h2>

              {businesses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <Building2 className="mx-auto mb-3 text-slate-400" size={32} />
                  <p className="font-medium text-slate-700">
                    No businesses yet
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Create your first business to get started.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {businesses.map((business) => (
                    <button
                      key={business.id}
                      onClick={() => selectBusiness(business)}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-blue-400 hover:shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                          <Building2 size={22} />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-900">
                            {business.name}
                          </p>
                          <p className="mt-1 text-sm text-slate-500">
                            {business.address || 'Business workspace'}
                          </p>
                        </div>
                      </div>

                      <ArrowRight className="text-slate-400" size={20} />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Plus size={22} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-900">
                    Create a business
                  </h2>
                  <p className="text-sm text-slate-500">
                    Set up another business workspace.
                  </p>
                </div>
              </div>

              <form onSubmit={handleCreateBusiness} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Business name *
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={150}
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="e.g. Dba Electronics"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Phone number
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="Business phone number"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Address
                  </label>
                  <input
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    placeholder="Business location"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creating}
                  className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creating ? 'Creating business...' : 'Create business'}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}
