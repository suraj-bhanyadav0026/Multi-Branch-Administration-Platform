import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Users, Plus, CheckCircle, XCircle, Clock, Calendar, Shield, Sparkles } from 'lucide-react';

export default function Employees() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Add Employee Form Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('WORKER'); // MANAGER, CASHIER, WORKER
  const [phone, setPhone] = useState('');
  const [salary, setSalary] = useState('');

  // Attendance Form State
  const [attendanceDate, setAttendanceDate] = useState('');

  // Disburse Salary Form Modal state
  const [showSalaryModal, setShowSalaryModal] = useState(false);
  const [activeEmp, setActiveEmp] = useState<any>(null);
  const [salaryAmount, setSalaryAmount] = useState('');
  const [bonus, setBonus] = useState('0');
  const [advancePaid, setAdvancePaid] = useState('0');
  const [paymentMonth, setPaymentMonth] = useState('June 2026');

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const data = await api.getEmployees();
      setEmployees(data);
    } catch (err: any) {
      setError(err.message || 'Error loading employee files');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
    // Default today's date for attendance calendar
    setAttendanceDate(new Date().toISOString().split('T')[0]);
  }, []);

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.createEmployee({
        name,
        role,
        phone,
        salary: parseFloat(salary)
      });

      setSuccess(`Employee ${name} registered successfully!`);
      setShowAddModal(false);
      setName('');
      setRole('WORKER');
      setPhone('');
      setSalary('');
      loadEmployees();
    } catch (err: any) {
      setError(err.message || 'Failed to add employee');
    }
  };

  const handleAttendanceChange = async (employeeId: string, status: string) => {
    setError('');
    setSuccess('');

    try {
      await api.logAttendance({
        employeeId,
        date: attendanceDate,
        status,
        checkIn: status === 'PRESENT' ? '09:00' : null,
        checkOut: status === 'PRESENT' ? '18:00' : null
      });

      setSuccess('Attendance status logged!');
      loadEmployees();
    } catch (err: any) {
      setError(err.message || 'Failed to update attendance');
    }
  };

  const triggerPaySalary = (emp: any) => {
    setActiveEmp(emp);
    setSalaryAmount(emp.salary.toString());
    setBonus('0');
    setAdvancePaid('0');
    setShowSalaryModal(true);
  };

  const handlePaySalarySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.paySalary({
        employeeId: activeEmp.id,
        amount: parseFloat(salaryAmount),
        bonus: parseFloat(bonus) || 0,
        advancePaid: parseFloat(advancePaid) || 0,
        paymentMonth
      });

      setSuccess(`Salary disbursement logged for ${activeEmp.name}! Expense created.`);
      setShowSalaryModal(false);
      setSalaryAmount('');
      setBonus('0');
      setAdvancePaid('0');
      loadEmployees();
    } catch (err: any) {
      setError(err.message || 'Disbursement failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Staff & Payroll Ledger</h1>
          <p className="text-xs text-slate-400 mt-1">Manage staff roster files, record daily attendance checks, and disburse payrolls</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1 bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs px-3.5 py-2 rounded-lg shadow-lg shadow-[#66fcf1]/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg">{error}</div>
      )}

      {success && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">{success}</div>
      )}

      {/* Roster & Attendance Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Employees Roster Table (8 columns) */}
        <div className="lg:col-span-8 bg-[#1f2833]/30 border border-slate-800 rounded-xl p-5 shadow-xl">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest font-mono">Staff Directory</h2>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="bg-[#0b0c10] border border-slate-800 rounded text-xs text-white p-1"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3 font-bold">Employee Name</th>
                  <th className="py-2.5 px-3 font-bold">Role</th>
                  <th className="py-2.5 px-3 font-bold">Salary</th>
                  <th className="py-2.5 px-3 font-bold text-center">Attendance Today</th>
                  <th className="py-2.5 px-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {employees.map((emp: any) => {
                  const todayAttObj = emp.attendance?.find((a: any) => {
                    const attD = new Date(a.date).toISOString().split('T')[0];
                    return attD === attendanceDate;
                  });

                  const attStatus = todayAttObj?.status || 'NOT_LOGGED';

                  return (
                    <tr key={emp.id} className="hover:bg-slate-800/10">
                      <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#66fcf1]" />
                        {emp.name}
                      </td>
                      <td className="py-3 px-3">
                        <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[9px] font-bold font-mono">
                          {emp.role}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-black text-white font-mono">₹{emp.salary.toLocaleString()}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleAttendanceChange(emp.id, 'PRESENT')}
                            className={`p-1.5 rounded transition-all ${
                              attStatus === 'PRESENT'
                                ? 'bg-emerald-500 text-white'
                                : 'bg-[#0b0c10] border border-slate-800 text-slate-500 hover:text-white'
                            }`}
                            title="Present"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleAttendanceChange(emp.id, 'ABSENT')}
                            className={`p-1.5 rounded transition-all ${
                              attStatus === 'ABSENT'
                                ? 'bg-rose-500 text-white'
                                : 'bg-[#0b0c10] border border-slate-800 text-slate-500 hover:text-white'
                            }`}
                            title="Absent"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleAttendanceChange(emp.id, 'LEAVE')}
                            className={`p-1.5 rounded transition-all ${
                              attStatus === 'LEAVE'
                                ? 'bg-yellow-500 text-white'
                                : 'bg-[#0b0c10] border border-slate-800 text-slate-500 hover:text-white'
                            }`}
                            title="Leave"
                          >
                            <Clock className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => triggerPaySalary(emp)}
                          className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-[10px] px-2.5 py-1 rounded cursor-pointer"
                        >
                          Disburse Pay
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Payroll Disbursal History (4 columns) */}
        <div className="lg:col-span-4 bg-[#1f2833]/40 border border-[#66fcf1]/10 rounded-xl p-5 shadow-2xl backdrop-blur-md">
          <h2 className="text-xs font-black text-[#66fcf1] uppercase tracking-widest mb-4 font-mono">Disbursal Log</h2>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {employees.flatMap(emp => emp.salaries || []).map((sal: any, idx: number) => {
              const matchedEmp = employees.find(e => e.id === sal.employeeId);
              return (
                <div key={idx} className="bg-[#0b0c10]/40 p-3 rounded-lg border border-slate-850 flex flex-col gap-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-xs text-white">{matchedEmp?.name}</span>
                    <span className="font-mono text-xs text-[#66fcf1] font-bold">₹{sal.amount}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400">
                    <span>Month: {sal.paymentMonth}</span>
                    <span className="font-mono">{new Date(sal.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
            {employees.flatMap(emp => emp.salaries || []).length === 0 && (
              <p className="text-center text-slate-500 text-xs py-10">No salary payouts logged for this cycle.</p>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Add Employee */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <XCircle className="w-5 h-5 rotate-45" />
            </button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-[#66fcf1]" />
              Register Staff
            </h3>
            <form onSubmit={handleAddEmployee} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Employee Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="E.g., Ramesh Kumar"
                  className="w-full bg-[#0b0c10] border border-[#66fcf1]/10 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-[#66fcf1]/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Role Type</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="WORKER">WORKER (Halwai/Cook)</option>
                    <option value="CASHIER">CASHIER (POS operator)</option>
                    <option value="MANAGER">MANAGER (Branch operations)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Monthly Salary (₹) *</label>
                  <input
                    type="number"
                    required
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="E.g., 18000"
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="E.g., +91 9888877777"
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-tr from-[#66fcf1] to-[#45f3ff] text-[#0b0c10] font-bold text-xs py-2.5 rounded-lg shadow-lg cursor-pointer"
              >
                Register Staff File
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Pay Salary */}
      {showSalaryModal && activeEmp && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1e2530] border border-slate-750 rounded-xl p-6 relative">
            <button onClick={() => setShowSalaryModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <XCircle className="w-5 h-5 rotate-45" />
            </button>
            <h3 className="font-bold text-base text-white mb-4 flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-[#66fcf1]" />
              Disburse Salary: {activeEmp.name}
            </h3>
            <form onSubmit={handlePaySalarySubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Base Salary (₹)</label>
                <input
                  type="number"
                  required
                  value={salaryAmount}
                  onChange={(e) => setSalaryAmount(e.target.value)}
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Bonus/Extra (₹)</label>
                  <input
                    type="number"
                    value={bonus}
                    onChange={(e) => setBonus(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Advance Deducted (₹)</label>
                  <input
                    type="number"
                    value={advancePaid}
                    onChange={(e) => setAdvancePaid(e.target.value)}
                    className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Salary Month Cycle *</label>
                <input
                  type="text"
                  required
                  value={paymentMonth}
                  onChange={(e) => setPaymentMonth(e.target.value)}
                  className="w-full bg-[#0b0c10] border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-white font-bold text-xs py-2.5 rounded-lg shadow-lg cursor-pointer"
              >
                Log Disbursal
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
