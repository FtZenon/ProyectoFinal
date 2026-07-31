import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import { getPatients, createPatient, deletePatient } from '../services/api'
import { UserPlus, Trash2, Search } from 'lucide-react'

interface Patient {
  id: number
  name: string
  age: number
  gender: string
  symptoms: string
  medical_history: string
}

export default function Patients() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '',
    age: '',
    gender: 'Masculino',
    symptoms: '',
    medical_history: ''
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchPatients = async () => {
    try {
      const res = await getPatients()
      setPatients(res.data)
    } catch {
      setError('Error cargando pacientes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPatients()
  }, [])

  const handleCreate = async () => {
    if (!form.name || !form.age) {
      setError('Nombre y edad son obligatorios')
      return
    }
    setSaving(true)
    setError('')
    try {
      await createPatient({
        ...form,
        age: parseInt(form.age)
      })
      setForm({ name: '', age: '', gender: 'Masculino', symptoms: '', medical_history: '' })
      setShowForm(false)
      fetchPatients()
    } catch {
      setError('Error creando paciente')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este paciente?')) return
    try {
      await deletePatient(id)
      fetchPatients()
    } catch {
      setError('Error eliminando paciente')
    }
  }

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Pacientes</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg transition"
          >
            <UserPlus className="w-4 h-4" />
            Nuevo Paciente
          </button>
        </div>

        {/* Formulario */}
        {showForm && (
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Registrar Paciente</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Nombre</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Juan Pérez"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Edad</label>
                <input
                  type="number"
                  value={form.age}
                  onChange={e => setForm({ ...form, age: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="35"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Género</label>
                <select
                  value={form.gender}
                  onChange={e => setForm({ ...form, gender: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Masculino</option>
                  <option>Femenino</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Síntomas</label>
                <input
                  type="text"
                  value={form.symptoms}
                  onChange={e => setForm({ ...form, symptoms: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Fatiga, sed excesiva..."
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-600 mb-1">Historial Médico</label>
                <textarea
                  value={form.medical_history}
                  onChange={e => setForm({ ...form, medical_history: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Hipertensión, diabetes familiar..."
                  rows={3}
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

            <div className="flex gap-3 mt-4">
              <button
                onClick={handleCreate}
                disabled={saving}
                className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2 rounded-lg transition disabled:opacity-50"
              >
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-5 py-2 rounded-lg transition"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Buscador */}
        <div className="bg-white rounded-xl shadow p-4 mb-4 flex items-center gap-3">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar paciente por nombre..."
            className="w-full focus:outline-none text-gray-700"
          />
        </div>

        {/* Lista */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          {loading ? (
            <p className="text-gray-400 p-6">Cargando pacientes...</p>
          ) : filtered.length === 0 ? (
            <p className="text-gray-400 p-6">No hay pacientes registrados.</p>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Nombre</th>
                  <th className="px-4 py-3">Edad</th>
                  <th className="px-4 py-3">Género</th>
                  <th className="px-4 py-3">Síntomas</th>
                  <th className="px-4 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-500">#{p.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-800">{p.name}</td>
                    <td className="px-4 py-3">{p.age} años</td>
                    <td className="px-4 py-3">{p.gender}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{p.symptoms || '—'}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-red-500 hover:text-red-700 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}