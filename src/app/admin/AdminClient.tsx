'use client'

import { Button, Card, CardHeader, CardBody, Chip, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell } from '@heroui/react'
import { Avatar } from '@/components/Avatar'
import { approveLeave, rejectLeave, generatePayroll } from './actions'

interface AdminClientProps {
  users: Array<{
    id: number
    name: string | null
    email: string
    role: string
    baseSalary: number
  }>
  pendingLeaves: Array<{
    id: number
    startDate: Date
    endDate: Date
    reason: string
    user: {
      name: string | null
      email: string
    } | null
  }>
  recentPayrolls: Array<{
    id: number
    month: string
    year: number
    amount: number
    status: string
    user: {
      name: string | null
      email: string
    } | null
  }>
  currentMonth: number
  currentYear: number
  months: string[]
}

export function AdminClient({
  users,
  pendingLeaves,
  recentPayrolls,
  currentMonth,
  currentYear,
  months,
}: AdminClientProps) {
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
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <Card className="border-2 border-purple-200">
          <CardBody className="p-6">
            <h1 className="text-2xl font-bold text-slate-900">Admin Control Center</h1>
            <p className="mt-2 text-sm text-slate-600">Manage staff, leave requests, and payroll from one place.</p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Team Overview</h2>
          </CardHeader>
          <CardBody>
            <Table aria-label="Team members">
              <TableHeader>
                <TableColumn>MEMBER</TableColumn>
                <TableColumn>EMAIL</TableColumn>
                <TableColumn>ROLE</TableColumn>
                <TableColumn>BASE SALARY</TableColumn>
                <TableColumn>PAYROLL</TableColumn>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar name={user.name || ''} size="sm" />
                        <span>{user.name ?? 'Unnamed'}</span>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip color={user.role === 'ADMIN' ? 'secondary' : 'default'} variant="flat" size="sm">
                        {user.role}
                      </Chip>
                    </TableCell>
                    <TableCell className="font-medium">{currencyFormatter.format(user.baseSalary)}</TableCell>
                    <TableCell>
                      <form action={generatePayroll} className="flex items-center gap-2">
                        <input type="hidden" name="userId" value={user.id} />
                        <select
                          name="month"
                          defaultValue={currentMonth}
                          className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                        >
                          {months.map((month, index) => (
                            <option key={month} value={index}>
                              {month.slice(0, 3)}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          name="year"
                          defaultValue={currentYear}
                          className="w-16 rounded-md border border-slate-300 px-2 py-1 text-xs"
                        />
                        <Button type="submit" color="primary" size="sm">
                          Generate
                        </Button>
                      </form>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardBody>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Pending Leave Requests</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {pendingLeaves.length === 0 ? (
                  <p className="text-sm text-slate-500">No pending leave requests at the moment.</p>
                ) : (
                  pendingLeaves.map((leave) => (
                    <Card key={leave.id} className="shadow-sm">
                      <CardBody className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Avatar name={leave.user?.name || ''} size="sm" />
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{leave.user?.name ?? 'Employee'}</p>
                              <p className="text-xs text-slate-500">{leave.user?.email}</p>
                            </div>
                          </div>
                          <p className="text-xs text-slate-600">
                            {dateFormatter.format(leave.startDate)} – {dateFormatter.format(leave.endDate)}
                          </p>
                        </div>
                        <p className="mt-3 text-sm text-slate-600">{leave.reason}</p>
                        <div className="mt-4 flex gap-2">
                          <form action={approveLeave}>
                            <input type="hidden" name="leaveId" value={leave.id} />
                            <Button type="submit" color="success" size="sm">
                              Approve
                            </Button>
                          </form>
                          <form action={rejectLeave}>
                            <input type="hidden" name="leaveId" value={leave.id} />
                            <Button type="submit" color="danger" size="sm">
                              Reject
                            </Button>
                          </form>
                        </div>
                      </CardBody>
                    </Card>
                  ))
                )}
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold">Recent Payroll Runs</h2>
            </CardHeader>
            <CardBody>
              <div className="space-y-4">
                {recentPayrolls.length === 0 ? (
                  <p className="text-sm text-slate-500">No payroll entries generated yet.</p>
                ) : (
                  recentPayrolls.map((payroll) => (
                    <Card key={payroll.id} className="shadow-sm">
                      <CardBody className="p-4">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Avatar name={payroll.user?.name || ''} size="sm" />
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{payroll.user?.name ?? 'Employee'}</p>
                              <p className="text-xs text-slate-500">{payroll.user?.email}</p>
                            </div>
                          </div>
                          <p className="text-xs text-slate-600">
                            {payroll.month} {payroll.year}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <p className="text-sm font-semibold text-purple-600">
                            {currencyFormatter.format(payroll.amount)}
                          </p>
                          <Chip
                            color={payroll.status === 'PAID' ? 'success' : 'default'}
                            variant="flat"
                            size="sm"
                          >
                            {payroll.status}
                          </Chip>
                        </div>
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
