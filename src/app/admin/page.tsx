import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export async function approveLeave(formData: FormData) {
  'use server'

  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }

  const leaveId = Number(formData.get('leaveId'))
  if (!leaveId) return

  await prisma.leave.update({
    where: { id: leaveId },
    data: { status: 'APPROVED' },
  })

  revalidatePath('/admin')
}

export async function rejectLeave(formData: FormData) {
  'use server'

  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }

  const leaveId = Number(formData.get('leaveId'))
  if (!leaveId) return

  await prisma.leave.update({
    where: { id: leaveId },
    data: { status: 'REJECTED' },
  })

  revalidatePath('/admin')
}

export async function generatePayroll(formData: FormData) {
  'use server'

  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    throw new Error('Unauthorized')
  }

  const userIdValue = formData.get('userId')
  const monthValue = formData.get('month')
  const yearValue = formData.get('year')

  if (!userIdValue || !monthValue || !yearValue) {
    return
  }

  const userId = Number(userIdValue)
  const monthIndex = Number(monthValue)
  const year = Number(yearValue)

  if (Number.isNaN(userId) || Number.isNaN(monthIndex) || Number.isNaN(year)) {
    return
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { baseSalary: true },
  })

  if (!user) return

  const startOfMonth = new Date(year, monthIndex, 1)
  const startOfNextMonth = new Date(year, monthIndex + 1, 1)

  const attendanceCount = await prisma.attendance.count({
    where: {
      userId,
      date: {
        gte: startOfMonth,
        lt: startOfNextMonth,
      },
    },
  })

  const amount = (user.baseSalary / 30) * attendanceCount
  const monthName = MONTHS[monthIndex] ?? 'Unknown'

  const existingPayroll = await prisma.payroll.findFirst({
    where: {
      userId,
      month: monthName,
      year,
    },
  })

  if (existingPayroll) {
    await prisma.payroll.update({
      where: { id: existingPayroll.id },
      data: {
        amount,
        status: 'UNPAID',
      },
    })
  } else {
    await prisma.payroll.create({
      data: {
        userId,
        month: monthName,
        year,
        amount,
        status: 'UNPAID',
      },
    })
  }

  revalidatePath('/admin')
}

export default async function AdminDashboardPage() {
  const session = await auth()

  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  const [users, pendingLeaves, recentPayrolls] = await Promise.all([
    prisma.user.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        baseSalary: true,
      },
    }),
    prisma.leave.findMany({
      where: { status: 'PENDING' },
      include: {
        user: {
          select: { name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    prisma.payroll.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { name: true, email: true },
        },
      },
      take: 12,
    }),
  ])

  type UserRow = (typeof users)[number]
  type LeaveRow = (typeof pendingLeaves)[number]
  type PayrollRow = (typeof recentPayrolls)[number]

  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  })

  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6">
      <header className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Admin Control Center</h1>
        <p className="mt-2 text-sm text-slate-600">Manage staff, leave requests, and payroll from one place.</p>
      </header>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Team Overview</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 font-medium">Name</th>
                <th className="py-2 font-medium">Email</th>
                <th className="py-2 font-medium">Role</th>
                <th className="py-2 font-medium">Base Salary</th>
                <th className="py-2 font-medium">Payroll</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user: UserRow) => (
                <tr key={user.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 text-slate-900">{user.name ?? 'Unnamed'}</td>
                  <td className="py-2 text-slate-600">{user.email}</td>
                  <td className="py-2">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-700">
                      {user.role}
                    </span>
                  </td>
                  <td className="py-2 text-slate-900">{currencyFormatter.format(user.baseSalary)}</td>
                  <td className="py-2">
                    <form action={generatePayroll} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="userId" value={user.id} />
                      <select
                        name="month"
                        defaultValue={currentMonth}
                        className="rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                      >
                        {MONTHS.map((month, index) => (
                          <option key={month} value={index}>
                            {month}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        name="year"
                        defaultValue={currentYear}
                        className="w-20 rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                      />
                      <button
                        type="submit"
                        className="rounded-md bg-blue-600 px-3 py-1 text-sm font-medium text-white transition hover:bg-blue-500"
                      >
                        Generate
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Pending Leave Requests</h2>
          <div className="mt-4 space-y-4">
            {pendingLeaves.length === 0 ? (
              <p className="text-sm text-slate-500">No pending leave requests at the moment.</p>
            ) : (
              pendingLeaves.map((leave: LeaveRow) => (
                <div key={leave.id} className="rounded-md border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{leave.user?.name ?? 'Employee'}</p>
                      <p className="text-xs text-slate-500">{leave.user?.email}</p>
                    </div>
                    <p className="text-sm text-slate-700">
                      {dateFormatter.format(leave.startDate)} – {dateFormatter.format(leave.endDate)}
                    </p>
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{leave.reason}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <form action={approveLeave}>
                      <input type="hidden" name="leaveId" value={leave.id} />
                      <button
                        type="submit"
                        className="rounded-md bg-emerald-600 px-3 py-1 text-sm font-medium text-white transition hover:bg-emerald-500"
                      >
                        Approve
                      </button>
                    </form>
                    <form action={rejectLeave}>
                      <input type="hidden" name="leaveId" value={leave.id} />
                      <button
                        type="submit"
                        className="rounded-md bg-rose-600 px-3 py-1 text-sm font-medium text-white transition hover:bg-rose-500"
                      >
                        Reject
                      </button>
                    </form>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Recent Payroll Runs</h2>
          <div className="mt-4 space-y-4">
            {recentPayrolls.length === 0 ? (
              <p className="text-sm text-slate-500">No payroll entries generated yet.</p>
            ) : (
              recentPayrolls.map((payroll: PayrollRow) => (
                <div key={payroll.id} className="rounded-md border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{payroll.user?.name ?? 'Employee'}</p>
                      <p className="text-xs text-slate-500">{payroll.user?.email}</p>
                    </div>
                    <p className="text-sm text-slate-700">
                      {payroll.month} {payroll.year}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-900">{currencyFormatter.format(payroll.amount)}</p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${payroll.status === 'PAID'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-700'
                        }`}
                    >
                      {payroll.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
