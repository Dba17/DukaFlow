import { useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  Package,
  AlertTriangle,
  Archive,
  X,
  RefreshCw,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import api from '../services/api'

const formatETB = (value) =>
  `${Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ETB`

const getStock = (product) =>
  Number(product.current_stock ?? product.currentStock ?? 0)

const getThreshold = (product) =>
  Number(product.low_stock_threshold ?? product.lowStockThreshold ?? 5)

const getCost = (product) =>
  Number(product.cost_price ?? product.costPrice ?? 0)

const getPrice = (product) =>
  Number(product.selling_price ?? product.sellingPrice ?? 0)

const initialForm = {
  name: '',
  sku: '',
  description: '',
  costPrice: '0',
  sellingPrice: '',
  currentStock: '0',
  lowStockThreshold: '5',
}

export default function Products() {
  const businessId = localStorage.getItem('dukaflow_business_id')

  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(initialForm)

  async function loadProducts() {
    if (!businessId) {
      setError('No business selected. Please select a business first.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await api.get(
        `/api/businesses/${businessId}/products?active=true`,
      )

      setProducts(response.data.products || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load products. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [businessId])

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return products

    return products.filter((product) =>
      [product.name, product.sku]
        .some((value) => String(value || '').toLowerCase().includes(term)),
    )
  }, [products, search])

  const lowStockCount = products.filter(
    (product) => getStock(product) <= getThreshold(product),
  ).length

  function updateForm(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!form.name.trim()) {
      setError('Product name is required.')
      return
    }

    if (form.sellingPrice === '' || Number(form.sellingPrice) < 0) {
      setError('Enter a valid selling price.')
      return
    }

    const numericFields = [
      form.costPrice,
      form.sellingPrice,
      form.currentStock,
      form.lowStockThreshold,
    ]

    if (numericFields.some((value) => value === '' || !Number.isFinite(Number(value)) || Number(value) < 0)) {
      setError('Prices and stock quantities must be valid non-negative numbers.')
      return
    }

    setSaving(true)

    try {
      await api.post(`/api/businesses/${businessId}/products`, {
        name: form.name.trim(),
        sku: form.sku.trim() || null,
        description: form.description.trim() || null,
        costPrice: Number(form.costPrice),
        sellingPrice: Number(form.sellingPrice),
        currentStock: Number(form.currentStock),
        lowStockThreshold: Number(form.lowStockThreshold),
      })

      setForm(initialForm)
      setShowForm(false)
      setSuccess('Product added successfully.')
      await loadProducts()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to add product. Please check the details and try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleArchive(product) {
    const confirmed = window.confirm(
      `Archive "${product.name}"? It will no longer appear in the active product list.`,
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await api.delete(
        `/api/businesses/${businessId}/products/${product.id}`,
      )

      setSuccess('Product archived successfully.')
      await loadProducts()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to archive this product.',
      )
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />

      <main className="flex-1 min-w-0">
        <Header />

        <div className="p-5 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Products</h2>
              <p className="text-sm text-slate-500 mt-1">
                Manage your products, prices and available stock.
              </p>
            </div>

            <button
              onClick={() => {
                setError('')
                setSuccess('')
                setShowForm(true)
              }}
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-sm font-semibold transition"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              {success}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Active Products</p>
                <Package className="text-blue-600" size={20} />
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-3">
                {products.length}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Low Stock</p>
                <AlertTriangle className="text-amber-600" size={20} />
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-3">
                {lowStockCount}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Search Results</p>
                <Search className="text-slate-500" size={20} />
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-3">
                {filteredProducts.length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl">
            <div className="p-4 md:p-5 border-b border-slate-100 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <div>
                <h3 className="font-bold text-slate-900">Product List</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Products belonging to the selected business.
                </p>
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1 sm:w-72">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search name or SKU..."
                    className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                  />
                </div>

                <button
                  onClick={loadProducts}
                  disabled={loading}
                  title="Refresh products"
                  className="border border-slate-200 rounded-lg px-3 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="p-12 text-center text-sm text-slate-500">
                Loading products...
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-12 text-center">
                <Package size={35} className="mx-auto text-slate-300 mb-3" />
                <h4 className="font-semibold text-slate-700">
                  {search ? 'No matching products' : 'No products yet'}
                </h4>
                <p className="text-sm text-slate-500 mt-1">
                  {search
                    ? 'Try another product name or SKU.'
                    : 'Add your first product to start managing your inventory.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-medium">Product</th>
                      <th className="px-5 py-4 font-medium">SKU</th>
                      <th className="px-5 py-4 font-medium">Cost Price</th>
                      <th className="px-5 py-4 font-medium">Selling Price</th>
                      <th className="px-5 py-4 font-medium">Stock</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 font-medium text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts.map((product) => {
                      const stock = getStock(product)
                      const threshold = getThreshold(product)
                      const isLowStock = stock <= threshold

                      return (
                        <tr
                          key={product.id}
                          className="border-t border-slate-100 hover:bg-slate-50/70"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                              {product.description || 'No description'}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-slate-500">
                            {product.sku || '—'}
                          </td>

                          <td className="px-5 py-4 text-slate-600 whitespace-nowrap">
                            {formatETB(getCost(product))}
                          </td>

                          <td className="px-5 py-4 font-semibold text-slate-800 whitespace-nowrap">
                            {formatETB(getPrice(product))}
                          </td>

                          <td className="px-5 py-4 font-semibold text-slate-800">
                            {stock.toLocaleString()} 
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                isLowStock
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-green-100 text-green-700'
                              }`}
                            >
                              {isLowStock ? 'Low stock' : 'In stock'}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-right">
                            <button
                              onClick={() => handleArchive(product)}
                              title="Archive product"
                              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-red-600 transition"
                            >
                              <Archive size={16} />
                              <span className="hidden lg:inline">Archive</span>
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Add Product</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Enter the product details and opening stock.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Product Name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateForm}
                    required
                    maxLength={180}
                    placeholder="e.g. Samsung Galaxy A15"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    SKU
                  </label>
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={updateForm}
                    maxLength={100}
                    placeholder="e.g. SAM-A15-001"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Cost Price (ETB) *
                  </label>
                  <input
                    name="costPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.costPrice}
                    onChange={updateForm}
                    required
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Selling Price (ETB) *
                  </label>
                  <input
                    name="sellingPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.sellingPrice}
                    onChange={updateForm}
                    required
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Opening Stock *
                  </label>
                  <input
                    name="currentStock"
                    type="number"
                    min="0"
                    step="0.001"
                    value={form.currentStock}
                    onChange={updateForm}
                    required
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Low Stock Alert At *
                  </label>
                  <input
                    name="lowStockThreshold"
                    type="number"
                    min="0"
                    step="0.001"
                    value={form.lowStockThreshold}
                    onChange={updateForm}
                    required
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={updateForm}
                    rows={3}
                    placeholder="Optional product description"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 resize-y"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
