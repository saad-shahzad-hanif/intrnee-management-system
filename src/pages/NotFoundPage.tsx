import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertCircle, Home, ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'

export default function NotFoundPage() {
  return (
    <div className="min-h-full flex items-center justify-center px-4 py-10 bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-xl">
          <CardHeader>
            <div className="flex items-center gap-3 mb-2">
              <motion.div
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <AlertCircle className="h-6 w-6 text-amber-600" />
              </motion.div>
              <CardTitle className="text-2xl">Page Not Found</CardTitle>
            </div>
            <p className="mt-2 text-sm text-slate-600">Error 404</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <div className="text-center py-8 bg-slate-50 rounded-lg border border-slate-200">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="text-5xl font-bold text-slate-900 mb-2"
                >
                  404
                </motion.div>
                <p className="text-slate-600">This page doesn't exist</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900">
                The route you're trying to access is not available in this application. Please navigate back to a valid page.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <Link to="/" className="w-full">
                <Button className="w-full" size="lg">
                  <Home className="h-5 w-5" />
                  Go to Home
                </Button>
              </Link>
              <button
                onClick={() => window.history.back()}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors font-medium"
              >
                <ArrowLeft className="h-5 w-5" />
                Go Back
              </button>
            </div>

            <div className="text-center text-xs text-slate-500">
              If this is unexpected, please contact support
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

