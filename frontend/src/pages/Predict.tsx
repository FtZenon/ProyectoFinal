import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import { getPatients, predict } from '../services/api'
import { Brain, AlertTriangle, CheckCircle, MinusCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface Patient {
  id: number
  name: string
}

interface PredictionResult {
  patient_id: number
  prediction: string
  risk_level: string
  probability: number
  explanation: Record<string, number>
  model_version: string
  traceability_id: string
}

export default function Predict() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    patient_id: '',
    pregnancies: '',
    glucose: '',
    blood_pressure: '',
    skin_thickness: '',
    insulin: '',
    bmi: '',
    diabetes_pedigree: '',
    age: ''
  })

  useEffect(() => {
    getPatients().then(res => setPatients(res.data))
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async () => {
    if (!form.patient_id) {
      setError('Selecciona un paciente')
      return
    }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await predict({
        patient_id: parseInt(form.patient_id),
        pregnancies: parseFloat(form.pregnancies) || 0,
        glucose: parseFloat(form.glucose) || 0,
        blood_pressure: parseFloat(form.blood_pressure) || 0,
        skin_thickness: parseFloat(form.skin_thickness) || 0,
        insulin: parseFloat(form.insulin) || 0,
        bmi: parseFloat(form.bmi) || 0,
        diabetes_pedigree: parseFloat(form.diabetes_pedigree) || 0,
        age: parseInt(form.age) || 0
      })
      setResult(res.data)
    } catch {
      setError('Error al procesar la predicción. Verifica los datos.')
    } finally {
      setLoading(false)
    }
  }

  const getRiskIcon = (risk: string) => {
    if (risk === 'Alto') return <AlertTriangle className="w-6 h-6 text-red-500" />
    if (risk === 'Medio') return <MinusCircle className="w-6 h-6 text-yellow-500" />
    return <CheckCircle className="w-6 h-6 text-green-500" />
  }

  const getRiskColor = (risk: string) => {
    if (risk === 'Alto') return 'bg-red-50 border-red-200 text-red-700'
    if (risk === 'Medio') return 'bg-yellow-50 border-yellow-200 text-yellow-700'
    return 'bg-green-50 border-green-200 text-green-700'
  }

  const shapData = result
    ? Object.entries(result.explanation)
        .map(([name, value]) => ({ name, value, abs: Math.abs(value) }))
        .sort((a, b) => b.abs - a.abs)
    : []

  const fields = [
    { name: 'pregnancies', label: 'Embarazos', placeholder: '0' },
    { name: 'glucose', label: 'Glucosa (mg/dL)', placeholder: '120' },
    { name: 'blood_pressure', label: 'Presión Arterial (mmHg)', placeholder: '70' },
    { name: 'skin_thickness', label: 'Grosor de Piel (mm)', placeholder: '20' },
    { name: 'insulin', label: 'Insulina (μU/mL)', placeholder: '80' },
    { name: 'bmi', label: 'IMC', placeholder: '25.0' },
    { name: 'diabetes_pedigree', label: 'Pedigree Diabetes', placeholder: '0.5' },
    { name: 'age', label: 'Edad', placeholder: '35' }
  ]

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Brain className="w-8 h-8 text-blue-700" />
          <h1 className="text-2xl font-bold text-gray-800">Análisis Predictivo</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Formulario */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Datos Clínicos</h2>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-600 mb-1">Paciente</label>
              <select
                name="patient_id"
                value={form.patient_id}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seleccionar paciente...</option>
                {patients.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (ID: {p.id})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {fields.map(field => (
                <div key={field.name}>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    {field.label}
                  </label>
                  <input
                    type="number"
                    name={field.name}
                    value={(form as any)[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>

            {error && <p className="text-red-500 text-sm mt-3">{error}</p>}

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full mt-5 bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Brain className="w-5 h-5" />
              {loading ? 'Analizando...' : 'Analizar con IA'}
            </button>
          </div>

          {/* Resultado */}
          <div className="flex flex-col gap-4">
            {result ? (
              <>
                {/* Card resultado */}
                <div className={`rounded-xl border-2 p-6 ${getRiskColor(result.risk_level)}`}>
                  <div className="flex items-center gap-3 mb-3">
                    {getRiskIcon(result.risk_level)}
                    <h2 className="text-lg font-bold">Resultado del Análisis</h2>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="font-medium">Diagnóstico</p>
                      <p className="text-xl font-bold">{result.prediction}</p>
                    </div>
                    <div>
                      <p className="font-medium">Nivel de Riesgo</p>
                      <p className="text-xl font-bold">{result.risk_level}</p>
                    </div>
                    <div>
                      <p className="font-medium">Probabilidad</p>
                      <p className="text-xl font-bold">{(result.probability * 100).toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="font-medium">Versión del Modelo</p>
                      <p className="text-xl font-bold">{result.model_version}</p>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-current border-opacity-20">
                    <p className="text-xs font-mono">ID Trazabilidad: {result.traceability_id}</p>
                  </div>
                </div>

                {/* Gráfico SHAP */}
                <div className="bg-white rounded-xl shadow p-6">
                  <h2 className="text-lg font-semibold text-gray-700 mb-1">
                    Explicabilidad del Modelo (SHAP)
                  </h2>
                  <p className="text-xs text-gray-400 mb-4">
                    Variables que más influyeron en la predicción
                  </p>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={shapData} layout="vertical">
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(val: number) => val.toFixed(4)} />
                      <Bar dataKey="value" radius={4}>
                        {shapData.map((entry, index) => (
                          <Cell
                            key={index}
                            fill={entry.value >= 0 ? '#ef4444' : '#22c55e'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <p className="text-xs text-gray-400 mt-2">
                    🔴 Aumenta el riesgo &nbsp; 🟢 Reduce el riesgo
                  </p>
                </div>
              </>
            ) : (
              <div className="bg-white rounded-xl shadow p-10 flex flex-col items-center justify-center text-gray-400 h-full">
                <Brain className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-center">Completa los datos clínicos y presiona<br />"Analizar con IA" para ver los resultados</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}