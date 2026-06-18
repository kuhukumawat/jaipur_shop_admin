import { useEffect, useState } from 'react'
import { categoryAPI } from '../../lib/api'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Tag, X, Check } from 'lucide-react'
import ConfirmDialog from '../../components/shared/ConfirmDialog'

interface Category {
  _id: string
  title: string
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [newTitle, setNewTitle] = useState('')
  const [adding, setAdding] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<{ open: boolean; id: string; title: string }>({ open: false, id: '', title: '' })

  const fetchCategories = async () => {
    try {
      const res = await categoryAPI.getAll()
      setCategories(res.data.data || [])
    } catch (err) {
      toast.error('Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCategories() }, [])

  const handleAdd = async () => {
    const title = newTitle.trim()
    if (!title) return
    setAdding(true)
    try {
      await categoryAPI.create(title)
      toast.success(`"${title}" created`)
      setNewTitle('')
      setShowForm(false)
      fetchCategories()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setAdding(false)
    }
  }

  const startEdit = (cat: Category) => {
    setEditId(cat._id)
    setEditTitle(cat.title)
  }

  const cancelEdit = () => {
    setEditId(null)
    setEditTitle('')
  }

  const handleUpdate = async (id: string) => {
    const title = editTitle.trim()
    if (!title) return
    try {
      await categoryAPI.update(id, title)
      toast.success('Category updated')
      cancelEdit()
      fetchCategories()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDelete = (id: string, title: string) => {
    setConfirmDialog({ open: true, id, title })
  }

  const confirmDelete = async () => {
    const { id, title } = confirmDialog
    setConfirmDialog(prev => ({ ...prev, open: false }))
    setDeleting(id)
    try {
      await categoryAPI.delete(id)
      toast.success(`"${title}" deleted`)
      fetchCategories()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-sm text-gray-500 mt-0.5">{categories.length} categories total</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </button>
        )}
      </div>

      {/* Add form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-indigo-100 shadow-sm p-4 flex items-center gap-3">
          <Tag className="h-4 w-4 text-indigo-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') { setShowForm(false); setNewTitle('') } }}
            placeholder="Category name (e.g. Dairy, Meat)"
            className="flex-1 text-sm outline-none text-gray-800 placeholder-gray-400"
          />
          <div className="flex items-center gap-2">
            <button
              onClick={handleAdd}
              disabled={adding || !newTitle.trim()}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
            >
              {adding
                ? <div className="h-3.5 w-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                : <Check className="h-3.5 w-3.5" />}
              Save
            </button>
            <button
              onClick={() => { setShowForm(false); setNewTitle('') }}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Categories list */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-indigo-600" />
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-gray-400">
            <Tag className="h-10 w-10 mb-3 opacity-30" />
            <p className="text-sm">No categories yet</p>
            <p className="text-xs mt-1">Add one above to get started</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {categories.map((cat, idx) => (
              <li
                key={cat._id}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/70 transition-colors group"
              >
                {/* Index number */}
                <span className="text-xs font-medium text-gray-300 w-5 text-right shrink-0">{idx + 1}</span>

                {/* Tag icon */}
                <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                  <Tag className="h-4 w-4 text-indigo-500" />
                </div>

                {/* Title — inline edit */}
                {editId === cat._id ? (
                  <input
                    autoFocus
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleUpdate(cat._id); if (e.key === 'Escape') cancelEdit() }}
                    className="flex-1 text-sm font-medium text-gray-900 border-b border-indigo-400 outline-none bg-transparent py-0.5"
                  />
                ) : (
                  <span className="flex-1 text-sm font-medium text-gray-900">{cat.title}</span>
                )}

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {editId === cat._id ? (
                    <>
                      <button
                        onClick={() => handleUpdate(cat._id)}
                        className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
                        title="Save"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Cancel"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEdit(cat)}
                        className="p-1.5 rounded-lg hover:bg-indigo-50 text-gray-400 hover:text-indigo-600 transition-colors"
                        title="Edit"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat._id, cat.title)}
                        disabled={deleting === cat._id}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors disabled:opacity-50"
                        title="Delete"
                      >
                        {deleting === cat._id
                          ? <div className="h-3.5 w-3.5 rounded-full border-2 border-red-300 border-t-red-600 animate-spin" />
                          : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-xs text-gray-400">
        💡 Tip: Click the edit icon or press <kbd className="px-1 py-0.5 bg-gray-100 rounded text-gray-500">Enter</kbd> to save inline edits. Press <kbd className="px-1 py-0.5 bg-gray-100 rounded text-gray-500">Esc</kbd> to cancel.
      </p>

      <ConfirmDialog
        open={confirmDialog.open}
        title="Delete Category"
        message={`Are you sure you want to delete "${confirmDialog.title}"? Products in this category will be unassigned.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmDialog(prev => ({ ...prev, open: false }))}
      />
    </div>
  )
}
