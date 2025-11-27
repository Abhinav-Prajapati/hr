'use client'

import { Button, Card, CardHeader, CardBody, Chip, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Input, Textarea } from '@heroui/react'
import { Avatar } from '@/components/Avatar'
import { clockIn, clockOut, requestLeave } from './actions'

interface DashboardClientProps {
  user: {
    name: string | null
    baseSalary: number
  }
  canClockIn: boolean
  canClockOut: boolean
  todayAttendance: { clockOut: Date | null } | null
  recentAttendance: Array<{
    id: number
    date: Date
    clockIn: Date | null
    clockOut: Date | null
  }>
  leaveRequests: Array<{
    id: number
    startDate: Date
    endDate: Date
    reason: string
    status: string
  }>
}

export function DashboardClient({
  user,
  canClockIn,
  canClockOut,
  todayAttendance,
  recentAttendance,
  leaveRequests,
}: DashboardClientProps) {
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
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <Card className="border-2 border-purple-200">
          <CardBody className="p-6">
            <div className="flex items-center gap-4">
              <Avatar name={user.name || ''} size="lg" />
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Welcome back{user.name ? `, ${user.name}` : ''}!</h1>
                <p className="mt-1 text-sm text-slate-600">
                  Base salary: <span className="font-semibold text-purple-600">₹{user.baseSalary.toLocaleString('en-IN')}</span>
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-col items-start gap-1 pb-0">
              <h2 className="text-lg font-semibold">Clock In</h2>
            </CardHeader>
            <CardBody>
              <p className="mb-4 text-sm text-slate-600">
                {canClockIn ? 'Start your workday by clocking in.' : 'You have already clocked in today.'}
              </p>
              <form action={clockIn}>
                <Button
                  type="submit"
                  color="primary"
                  size="lg"
                  className="w-full"
                  isDisabled={!canClockIn}
                >
                  Clock In
                </Button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex flex-col items-start gap-1 pb-0">
              <h2 className="text-lg font-semibold">Clock Out</h2>
            </CardHeader>
            <CardBody>
              <p className="mb-4 text-sm text-slate-600">
                {canClockOut
                  ? 'Wrap up your day by clocking out.'
                  : todayAttendance
                    ? 'You have already clocked out for today.'
                    : 'Clock in before clocking out.'}
              </p>
              <form action={clockOut}>
                <Button
                  type="submit"
                  color="success"
                  size="lg"
                  className="w-full"
                  isDisabled={!canClockOut}
                >
                  Clock Out
                </Button>
              </form>
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Recent Attendance</h2>
          </CardHeader>
          <CardBody>
            <Table aria-label="Recent attendance records">
              <TableHeader>
                <TableColumn>DATE</TableColumn>
                <TableColumn>CLOCK IN</TableColumn>
                <TableColumn>CLOCK OUT</TableColumn>
              </TableHeader>
              <TableBody emptyContent="No attendance records yet.">
                {recentAttendance.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell>{dateFormatter.format(record.date)}</TableCell>
                    <TableCell>
                      {record.clockIn ? timeFormatter.format(record.clockIn) : '--'}
                    </TableCell>
                    <TableCell>
                      {record.clockOut ? timeFormatter.format(record.clockOut) : '--'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardBody>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Request Leave</h2>
            </CardHeader>
            <CardBody>
              <form action={requestLeave} className="space-y-4">
                <Input
                  type="date"
                  name="startDate"
                  label="Start Date"
                  labelPlacement="outside"
                  placeholder="Select start date"
                  isRequired
                />
                <Input
                  type="date"
                  name="endDate"
                  label="End Date"
                  labelPlacement="outside"
                  placeholder="Select end date"
                  isRequired
                />
                <Textarea
                  name="reason"
                  label="Reason"
                  labelPlacement="outside"
                  placeholder="Briefly describe your leave request"
                  minRows={4}
                  isRequired
                />
                <Button type="submit" color="secondary" size="lg" className="w-full">
                  Submit Request
                </Button>
              </form>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Leave History</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {leaveRequests.length === 0 ? (
                  <p className="text-sm text-slate-500">No leave requests submitted yet.</p>
                ) : (
                  leaveRequests.map((leave) => (
                    <Card key={leave.id} className="shadow-sm">
                      <CardBody className="p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-medium text-slate-900">
                            {dateFormatter.format(leave.startDate)} – {dateFormatter.format(leave.endDate)}
                          </p>
                          <Chip
                            color={
                              leave.status === 'APPROVED'
                                ? 'success'
                                : leave.status === 'REJECTED'
                                  ? 'danger'
                                  : 'warning'
                            }
                            variant="flat"
                            size="sm"
                          >
                            {leave.status}
                          </Chip>
                        </div>
                        <p className="mt-2 text-sm text-slate-600">{leave.reason}</p>
                      </CardBody>
                    </Card>
                  ))
                )}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  )
}
