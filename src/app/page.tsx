import Link from 'next/link'
import { Button, Card, CardBody } from '@heroui/react'
import {
  ClockIcon,
  CalendarIcon,
  CurrencyRupeeIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  BoltIcon
} from '@heroicons/react/24/outline'

export default function Home() {
  const features = [
    {
      icon: ClockIcon,
      title: 'Attendance Tracking',
      description: 'Clock in and out with ease. Track working hours automatically with our intuitive system.'
    },
    {
      icon: CalendarIcon,
      title: 'Leave Management',
      description: 'Request and approve leaves seamlessly. Keep track of all leave requests in one place.'
    },
    {
      icon: CurrencyRupeeIcon,
      title: 'Payroll Automation',
      description: 'Generate accurate payroll based on attendance. Support for INR with automatic calculations.'
    },
    {
      icon: ShieldCheckIcon,
      title: 'Privacy First',
      description: 'Your data stays local. SQLite database with no external dependencies or cloud storage.'
    },
    {
      icon: UserGroupIcon,
      title: 'Role-Based Access',
      description: 'Separate dashboards for employees and admins. Secure authentication with NextAuth v5.'
    },
    {
      icon: BoltIcon,
      title: 'Lightning Fast',
      description: 'Built with Next.js 16 and Turbopack. Modern UI powered by Hero UI components.'
    }
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-slate-50 to-white opacity-70"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 sm:pt-40 sm:pb-32">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-100 mb-8">
              <span>🚀 Local-First HR Management</span>
            </div>
            <h1 className="text-5xl sm:text-7xl font-bold tracking-tight text-slate-900 mb-8 leading-tight">
              Manage your team with <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                confidence and speed
              </span>
            </h1>
            <p className="mt-6 text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
              A privacy-focused, local-first HR solution. Track attendance, manage leaves, and process payroll without your data ever leaving your device.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                as={Link}
                href="/sign-in"
                size="lg"
                className="bg-slate-900 text-white font-semibold px-8 h-12 rounded-full shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all"
              >
                Get Started
              </Button>
              <Button
                as={Link}
                href="/sign-in"
                size="lg"
                variant="bordered"
                className="border-slate-200 text-slate-700 font-semibold px-8 h-12 rounded-full hover:bg-slate-50 transition-all"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Everything You Need
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              A complete suite of tools designed for modern teams who value privacy and efficiency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card
                  key={index}
                  className="border border-slate-200 bg-white shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <CardBody className="p-8">
                    <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-6">
                      <Icon className="w-6 h-6 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </CardBody>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden bg-slate-900 py-24">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/40 via-slate-900 to-slate-900"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">
            Ready to transform your HR?
          </h2>
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
            Join the future of local-first software. Secure, fast, and reliable.
          </p>
          <Button
            as={Link}
            href="/sign-in"
            size="lg"
            className="bg-white text-slate-900 font-bold px-12 h-14 rounded-full hover:bg-indigo-50 transition-all"
          >
            Start Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <span className="text-white font-bold">H</span>
              </div>
              <span className="font-bold text-slate-900 text-lg">HR System</span>
            </div>

            <div className="flex gap-8 text-sm font-medium text-slate-600">
              <Link href="/sign-in" className="hover:text-indigo-600 transition-colors">Sign In</Link>
              <Link href="/dashboard" className="hover:text-indigo-600 transition-colors">Dashboard</Link>
              <Link href="/admin" className="hover:text-indigo-600 transition-colors">Admin</Link>
            </div>

            <p className="text-sm text-slate-500">
              © {new Date().getFullYear()} HR System. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
