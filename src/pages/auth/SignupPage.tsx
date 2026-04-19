import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { UserPlus, AlertCircle, CheckCircle2, X, Camera } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import type { Role } from '../../types'
import { useAuthStore } from '../../store/auth'
import { useToast } from '../../hooks/useToast'

export default function SignupPage() {
  const signup = useAuthStore((s) => s.signup)
  const user = useAuthStore((s) => s.currentUser)
  const navigate = useNavigate()
  const toast = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState<Role>('INTERNEE')
  const [profilePicture, setProfilePicture] = useState<string | null>(null)
  const [university, setUniversity] = useState('')
  const [program, setProgram] = useState('')
  const [organization, setOrganization] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [formErrors, setFormErrors] = useState({ name: '', email: '', password: '', confirmPassword: '' })

  // Handle profile picture selection
  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image must be less than 2MB')
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfilePicture(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeProfilePicture = () => {
    setProfilePicture(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Reset role-specific fields when role changes
  useEffect(() => {
    setUniversity('')
    setProgram('')
    setOrganization('')
  }, [role])

  useEffect(() => {
    if (user) navigate(`/${user.role.toLowerCase()}`, { replace: true })
  }, [navigate, user])

  const validateForm = () => {
    const errors = { name: '', email: '', password: '', confirmPassword: '' }
    let isValid = true

    if (!name.trim()) {
      errors.name = 'Name is required'
      isValid = false
    }

    if (!email.trim()) {
      errors.email = 'Email is required'
      isValid = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address'
      isValid = false
    }

    if (!password) {
      errors.password = 'Password is required'
      isValid = false
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters'
      isValid = false
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password'
      isValid = false
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
      isValid = false
    }

    setFormErrors(errors)
    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setLoading(true)
    setError(null)
    
    // Build signup data based on role
    const signupData: any = { name, email, password, role }
    
    if (role === 'INTERNEE') {
      signupData.university = university
      signupData.program = program
    } else if (role === 'COACH') {
      signupData.organization = organization
    } else if (role === 'UNIVERSITY') {
      signupData.university = university
    }
    
    if (profilePicture) {
      signupData.profilePicture = profilePicture
    }
    
    const res = await signup(signupData)
    setLoading(false)
    if (!res.ok) {
      setError(res.error)
      toast.error('Sign up failed. Please try again.')
      return
    }
    toast.success('Account created successfully! Welcome aboard.')
    navigate(`/${role.toLowerCase()}`, { replace: true })
  }

  const passwordStrength = password.length >= 8 ? 'Strong' : password.length >= 6 ? 'Medium' : 'Weak'
  const passwordStrengthColor = passwordStrength === 'Strong' ? 'text-green-600' : passwordStrength === 'Medium' ? 'text-amber-600' : 'text-red-600'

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
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white mb-6 shadow-lg">
            <UserPlus className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Create Account</h1>
          <p className="text-slate-600">Join thousands of interns managing their careers</p>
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
                Get Started
              </CardTitle>
              <p className="mt-1 text-sm text-slate-600">Sign up to manage your internship</p>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Full Name */}
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-semibold text-slate-700 block">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value)
                      setFormErrors({ ...formErrors, name: '' })
                      setError(null)
                    }}
                    placeholder="John Doe"
                    required
                  />
                  {formErrors.name && (
                    <div className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {formErrors.name}
                    </div>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-semibold text-slate-700 block">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setFormErrors({ ...formErrors, email: '' })
                      setError(null)
                    }}
                    placeholder="you@company.com"
                    required
                  />
                  {formErrors.email && (
                    <div className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {formErrors.email}
                    </div>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-semibold text-slate-700 block">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setFormErrors({ ...formErrors, password: '' })
                      setError(null)
                    }}
                    placeholder="••••••••"
                    required
                  />
                  {password && (
                    <div className={`text-xs font-medium ${passwordStrengthColor}`}>
                      Strength: {passwordStrength}
                    </div>
                  )}
                  {formErrors.password && (
                    <div className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {formErrors.password}
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="text-sm font-semibold text-slate-700 block">
                    Confirm Password <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value)
                      setFormErrors({ ...formErrors, confirmPassword: '' })
                      setError(null)
                    }}
                    placeholder="••••••••"
                    required
                  />
                  {password === confirmPassword && confirmPassword && (
                    <div className="text-xs text-green-600 flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Passwords match
                    </div>
                  )}
                  {formErrors.confirmPassword && (
                    <div className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {formErrors.confirmPassword}
                    </div>
                  )}
                </div>

                {/* Role Selection */}
                <div className="space-y-2">
                  <label htmlFor="role" className="text-sm font-semibold text-slate-700 block">
                    Select Your Role <span className="text-red-500">*</span>
                  </label>
                  <Select id="role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                    <option value="INTERNEE">👨‍🎓 Internee (Student)</option>
                    <option value="COACH">💼 Industry Coach</option>
                    <option value="UNIVERSITY">🏫 University Supervisor</option>
                  </Select>
                </div>

                {/* Profile Picture Upload */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 block">
                    Profile Picture <span className="text-slate-400">(optional)</span>
                  </label>
                  <div className="flex items-center gap-4">
                    {profilePicture ? (
                      <div className="relative">
                        <img 
                          src={profilePicture} 
                          alt="Profile preview" 
                          className="h-20 w-20 rounded-full object-cover border-2 border-emerald-500"
                        />
                        <button
                          type="button"
                          onClick={removeProfilePicture}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="h-20 w-20 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center hover:border-emerald-500 hover:bg-emerald-50 transition-colors"
                      >
                        <Camera className="h-8 w-8 text-slate-400" />
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureChange}
                      className="hidden"
                    />
                    <span className="text-xs text-slate-500">Upload a photo (max 2MB)</span>
                  </div>
                </div>

                {/* Internee-specific fields */}
                {role === 'INTERNEE' && (
                  <>
                    <div className="space-y-2">
                      <label htmlFor="university" className="text-sm font-semibold text-slate-700 block">
                        University <span className="text-slate-400">(optional)</span>
                      </label>
                      <Input
                        id="university"
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                        placeholder="e.g., The Superior University"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="program" className="text-sm font-semibold text-slate-700 block">
                        Program <span className="text-slate-400">(optional)</span>
                      </label>
                      <Input
                        id="program"
                        value={program}
                        onChange={(e) => setProgram(e.target.value)}
                        placeholder="e.g., BS Software Engineering"
                      />
                    </div>
                  </>
                )}

                {/* Coach-specific fields */}
                {role === 'COACH' && (
                  <div className="space-y-2">
                    <label htmlFor="organization" className="text-sm font-semibold text-slate-700 block">
                      Organization <span className="text-slate-400">(optional)</span>
                    </label>
                    <Input
                      id="organization"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="e.g., Tech Solutions Inc."
                    />
                  </div>
                )}

                {/* University Supervisor-specific fields */}
                {role === 'UNIVERSITY' && (
                  <div className="space-y-2">
                    <label htmlFor="university" className="text-sm font-semibold text-slate-700 block">
                      University <span className="text-slate-400">(optional)</span>
                    </label>
                    <Input
                      id="university"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder="e.g., The Superior University"
                    />
                  </div>
                )}

                {/* General Error */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-lg border-2 border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 flex items-center gap-2"
                  >
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {error}
                  </motion.div>
                )}

                {/* Sign Up Button */}
                <Button
                  type="submit"
                  className="w-full h-12 text-base font-semibold"
                  isLoading={loading}
                >
                  {loading ? 'Creating account...' : 'Create account'}
                </Button>
              </form>
            </CardContent>

            <CardFooter>
              <p className="text-center text-sm text-slate-600 w-full">
                Already have an account?{' '}
                <Link 
                  className="font-semibold text-emerald-600 hover:text-emerald-700 transition-colors" 
                  to="/auth/login"
                >
                  Sign in
                </Link>
              </p>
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
          <p>By signing up, you agree to our Terms of Service and Privacy Policy</p>
        </motion.div>
      </div>
    </div>
  )
}

