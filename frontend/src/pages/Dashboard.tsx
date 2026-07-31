import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import { getPredictionHistory, getPatients } from '../services/api'
import { Users, Activity, AlertTriangle, CheckCircle } from 'lucide-react'

export default function Dashboard() {
  const [patients, setPatients] = useState([])
  const [consultations, setConsultations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientsRes, consultationsRes] = await Promise.all([
          getPatients(),
          getPredictionHistory()
        ])
        setPatients(patientsRes.data)
        setConsultations(consultationsRes.data)
      } catch (error) {
        console.error(error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const highRisk = consultations.filter((c: any) => c.risk_level === 'Alto').length
  const positive = consultations.filter((c: any) => c.prediction === 'Positivo').length

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Clínico</h1>

        {loading ? (
          <p className="text-gray-500">Cargando datos...</p>
        ) : (
          <>
            {/* Tarjetas de resumen */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
                <Users className="w-10 h-10 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">Total Pacientes</p>
                  <p className="text-2xl font-bold text-gray-800">{patients.length}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
                <Activity className="w-10 h-10 text-green-600" />
                <div>
                  <p className="text-sm text-gray-500">Consultas Totales</p>
                  <p className="text-2xl font-bold text-gray-800">{consultations.length}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
                <AlertTriangle className="w-10 h-10 text-red-500" />
                <div>
                  <p className="text-sm text-gray-500">Riesgo Alto</p>
                  <p className="text-2xl font-bold text-gray-800">{highRisk}</p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow p-5 flex items-center gap-4">
                <CheckCircle className="w-10 h-10 text-yellow-500" />
                <div>
                  <p className="text-sm text-gray-500">Diagnósticos Positivos</p>
                  <p className="text-2xl font-bold text-gray-800">{positive}</p>
                </div>
              </div>
            </div>

            {/* Historial de consultas */}
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">
                Historial de Consultas Recientes
              </h2>
              {consultations.length === 0 ? (
                <p className="text-gray-400 text-sm">No hay consultas registradas aún.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                      <tr>
                        <th className="px-4 py-3">ID Trazabilidad</th>
                        <th className="px-4 py-3">Paciente ID</th>
                        <th className="px-4 py-3">Predicción</th>
                        <th className="px-4 py-3">Riesgo</th>
                        <th className="px-4 py-3">Modelo</th>
                        <th className="px-4 py-3">Fecha</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {consultations.map((c: any) => (
                        <tr key={c.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-mono text-xs text-blue-600">
                            {c.id}
                          </td>
                          <td className="px-4 py-3">{c.patient_id}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              c.prediction === 'Positivo'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {c.prediction}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              c.risk_level === 'Alto'
                                ? 'bg-red-100 text-red-700'
                                : c.risk_level === 'Medio'
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {c.risk_level}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-500">{c.model_version}</td>
                          <td className="px-4 py-3 text-gray-500">
                            {new Date(c.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}