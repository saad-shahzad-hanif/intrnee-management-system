import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn, Sparkles } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'

import type { Role } from '../../types'
import { useAuthStore } from '../../store/auth'
import { useToast } from '../../hooks/useToast'

export default function LoginPage() {
  const login = useAuthStore((s) => s.login)
  const user = useAuthStore((s) => s.currentUser)
  const navigate = useNavigate()
  const toast = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('INTERNEE')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) navigate(`/${user.role.toLowerCase()}`, { replace: true })
  }, [navigate, user])

  const demoCredentials = useMemo(() => {
    const creds: Record<Role, { email: string; password: string }> = {
      INTERNEE: { email: 'ahmed@example.com', password: 'password123' },
      COACH: { email: 'coach@example.com', password: 'password123' },
      UNIVERSITY: { email: 'university@example.com', password: 'password123' },
    }
    return creds[role]
  }, [role])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const res = await login({ email, password, role })
    setLoading(false)
    if (!res.ok) {
      setError(res.error)
      toast.error('Sign in failed. Please check your credentials.')
      return
    }
    toast.success('Welcome! You have been signed in successfully.')
    navigate(`/${role.toLowerCase()}`, { replace: true })
  }

  return (
    <div className="min-h-full flex items-center justify-center px-4 py-12 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      <div className="w-full max-w-md">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white mb-6 shadow-lg">
            <Sparkles className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Internee Manager</h1>
          <p className="text-slate-600">Professional internship management platform</p>
        </motion.div>

        {/* Card with Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl">
                <LogIn className="h-6 w-6 text-cyan-600" />
                Welcome back
              </CardTitle>
              <p className="mt-1 text-sm text-slate-600">Sign in to your account</p>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Role Selection */}
                <div className="space-y-2">
                  <label htmlFor="role" className="text-sm font-semibold text-slate-700 block">
                    Select Your Role
                  </label>
                  <Select 
                    id="role" 
                    value={role} 
                    onChange={(e) => {
                      setRole(e.target.value as Role)
                      setError(null)
                    }}
                  >
                    <option value="INTERNEE">👨‍🎓 Internee (Student)</option>
                    <option value="COACH">💼 Industry Coach</option>
                    <option value="UNIVERSITY">🏫 University Supervisor</option>
                  </Select>
                </div>

                {/* Email Input */}
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-semibold text-slate-700 block">
                    Email Address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError(null)
                    }}
                    placeholder="you@company.com"
                    required
                  />
                </div>

                {/* Password Input */}
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-semibold text-slate-700 block">
                    Password
                  </label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setError(null)
                    }}
                    placeholder="••••••••"
                    required
                  />
                </div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-lg border-2 border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Sign In Button */}
                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold"
                  isLoading={loading}
                >
                  {loading ? 'Signing in...' : 'Sign in'}
                </Button>
              </form>
            </CardContent>

            <CardFooter>
              <div className="w-full">
                {/* Demo Credentials */}
                <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-200">
                  <p className="text-xs font-semibold text-blue-900 mb-2">Demo Credentials:</p>
                  <div className="space-y-1 text-xs text-blue-800 font-mono">
                    <p>Email: <span className="font-bold">{demoCredentials.email}</span></p>
                    <p>Password: <span className="font-bold">{demoCredentials.password}</span></p>
                  </div>
                </div>

                {/* Sign Up Link */}
                <p className="text-center text-sm text-slate-600">
                  Don't have an account?{' '}
                  <Link 
                    className="font-semibold text-cyan-600 hover:text-cyan-700 transition-colors" 
                    to="/auth/signup"
                  >
                    Create one
                  </Link>
                </p>
              </div>
            </CardFooter>
          </Card>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-8 text-center text-xs text-slate-500"
        >
          <p>Secure, modern internship management for 2026</p>
        </motion.div>
      </div>
    </div>
  )
}

