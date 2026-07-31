import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, Users, Brain, LayoutDashboard } from 'lucide-react'

export default function Navbar() {
  const { logout, username, role } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-blue-800 text-white px-6 py-4 flex items-center justify-between shadow-lg">
      <div className="flex items-center gap-2">
        <Brain className="w-7 h-7 text-blue-300" />
        <span className="text-xl font-bold tracking-wide">MedAI Dx</span>
      </div>

      <div className="flex items-center gap-6">
        <Link to="/dashboard" className="flex items-center gap-1 hover:text-blue-300 transition">
          <LayoutDashboard className="w-4 h-4" />
          Dashboard
        </Link>
        <Link to="/patients" className="flex items-center gap-1 hover:text-blue-300 transition">
          <Users className="w-4 h-4" />
          Pacientes
        </Link>
        <Link to="/predict" className="flex items-center gap-1 hover:text-blue-300 transition">
          <Brain className="w-4 h-4" />
          Predicción
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm text-blue-300">
          {username} — {role}
        </span>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1 bg-blue-700 hover:bg-blue-600 px-3 py-1 rounded transition"
        >
          <LogOut className="w-4 h-4" />
          Salir
        </button>
      </div>
    </nav>
  )
}