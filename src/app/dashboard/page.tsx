import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

function getDayBounds(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
  return { start, end }
}

export async function clockIn() {
  'use server'

  const session = await auth()
  if (!session?.user?.id) {
    throw new Error('Unauthorized')
  }

  const userId = Number(session.user.id)
  const now = new Date()
  const { start, end } = getDayBounds(now)

  const existing = await prisma.attendance.findFirst({
    where: {
      userId,
      date: {
        gte: start,
        lt: end,
      },
    },
  })

  if (existing) {
    return
  }

  await prisma.attendance.create({
    data: {
      userId,
      date: now,
      clockIn: now,
    },
  })

  revalidatePath('/dashboard')
}

export async function clockOut() {
  'use server'

  const session = await auth()
  if (!session?.user?.id) {
    throw new Error('Unauthorized')
  }

  const userId = Number(session.user.id)
  const now = new Date()
  const { start, end } = getDayBounds(now)

  const openAttendance = await prisma.attendance.findFirst({
    where: {
      userId,
      date: {
        gte: start,
        lt: end,
      },
      clockOut: null,
    },
    orderBy: { clockIn: 'desc' },
  })

  if (!openAttendance) {
    return
  }

  await prisma.attendance.update({
    where: { id: openAttendance.id },
    data: { clockOut: now },
  })

  revalidatePath('/dashboard')
}

export async function requestLeave(formData: FormData) {
  'use server'

  const session = await auth()
  if (!session?.user?.id) {
    throw new Error('Unauthorized')
  }

  const userId = Number(session.user.id)
  const startDateValue = formData.get('startDate')
  const endDateValue = formData.get('endDate')
  const reasonValue = formData.get('reason')

  if (!startDateValue || !endDateValue || !reasonValue) {
    return
  }

  const reason = String(reasonValue).trim()
  const startDate = new Date(String(startDateValue))
  const endDate = new Date(String(endDateValue))

  if (!reason || Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate < startDate) {
    return
  }

  await prisma.leave.create({
    data: {
      userId,
      startDate,
      endDate,
      reason,
      status: 'PENDING',
    },
  })

  revalidatePath('/dashboard')
}

export default async function DashboardPage() {
  const session = await auth()

  if (!session?.user?.id) {
    redirect('/sign-in')
  }

  const userId = Number(session.user.id)
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      baseSalary: true,
    },
  })

  if (!user) {
    redirect('/sign-in')
  }

  const now = new Date()
  const { start, end } = getDayBounds(now)

  const todayAttendance = await prisma.attendance.findFirst({
    where: {
      userId,
      date: {
        gte: start,
        lt: end,
      },
    },
    orderBy: { clockIn: 'desc' },
  })

  const recentAttendance = await prisma.attendance.findMany({
    where: { userId },
    orderBy: { date: 'desc' },
    take: 10,
  })

  type AttendanceRecord = (typeof recentAttendance)[number]

  const leaveRequests = await prisma.leave.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 10,
  })

  type LeaveRecord = (typeof leaveRequests)[number]

  const canClockIn = !todayAttendance
  const canClockOut = Boolean(todayAttendance && !todayAttendance.clockOut)

  const dateFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const timeFormatter = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
  })

  return (
    <div className="mx-auto max-w-3xl space-y-8 p-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Welcome back{user.name ? `, ${user.name}` : ''}</h1>
        <p className="mt-2 text-sm text-slate-600">
          Base salary: <span className="font-medium text-slate-900">₹{user.baseSalary.toLocaleString('en-IN')}</span>
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <form action={clockIn} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Clock In</h2>
          <p className="mt-2 text-sm text-slate-600">
            {canClockIn ? 'Start your workday by clocking in.' : 'You have already clocked in today.'}
          </p>
          <button
            type="submit"
            disabled={!canClockIn}
            className="mt-4 w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Clock In
          </button>
        </form>

        <form action={clockOut} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Clock Out</h2>
          <p className="mt-2 text-sm text-slate-600">
            {canClockOut
              ? 'Wrap up your day by clocking out.'
              : todayAttendance
                ? 'You have already clocked out for today.'
                : 'Clock in before clocking out.'}
          </p>
          <button
            type="submit"
            disabled={!canClockOut}
            className="mt-4 w-full rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Clock Out
          </button>
        </form>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Recent Attendance</h2>
        <table className="mt-4 w-full table-auto text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500">
            <tr>
              <th className="py-2 font-medium">Date</th>
              <th className="py-2 font-medium">Clock In</th>
              <th className="py-2 font-medium">Clock Out</th>
            </tr>
          </thead>
          <tbody>
            {recentAttendance.length === 0 ? (
              <tr>
                <td className="py-4 text-slate-500" colSpan={3}>
                  No attendance records yet.
                </td>
              </tr>
            ) : (
              recentAttendance.map((record: AttendanceRecord) => (
                <tr key={record.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 text-slate-900">{dateFormatter.format(record.date)}</td>
                  <td className="py-2 text-slate-600">
                    {record.clockIn ? timeFormatter.format(record.clockIn) : '--'}
                  </td>
                  <td className="py-2 text-slate-600">
                    {record.clockOut ? timeFormatter.format(record.clockOut) : '--'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
        <form action={requestLeave} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Request Leave</h2>
          <div className="mt-4 grid gap-4">
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Start Date
              <input
                type="date"
                name="startDate"
                required
                className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              End Date
              <input
                type="date"
                name="endDate"
                required
                className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              Reason
              <textarea
                name="reason"
                rows={4}
                required
                className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="Briefly describe your leave request"
              />
            </label>
          </div>
          <button
            type="submit"
            className="mt-4 w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            Submit Request
          </button>
        </form>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Leave History</h2>
          <div className="mt-4 space-y-4">
            {leaveRequests.length === 0 ? (
              <p className="text-sm text-slate-500">No leave requests submitted yet.</p>
            ) : (
              leaveRequests.map((leave: LeaveRecord) => (
                <div key={leave.id} className="rounded-md border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-900">
                      {dateFormatter.format(leave.startDate)} – {dateFormatter.format(leave.endDate)}
                    </p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${leave.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : leave.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                    >
                      {leave.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{leave.reason}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
