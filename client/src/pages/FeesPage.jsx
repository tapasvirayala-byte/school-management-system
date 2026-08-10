import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, FileText, CheckCircle, Clock, Filter, Search, ShieldCheck, Wallet } from 'lucide-react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import ReceiptModal from '../components/ReceiptModal';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function FeesPage() {
  const { user } = useAuth();
  const isAdminOrPrincipal = user?.role === 'ADMIN' || user?.role === 'PRINCIPAL';

  const indianGrades = ['LKG', 'UKG', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

  const [fees, setFees] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [filterClass, setFilterClass] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [selectedFeeForPayment, setSelectedFeeForPayment] = useState(null);

  const [receiptData, setReceiptData] = useState(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  const [invoiceFormData, setInvoiceFormData] = useState({
    rollNo: '',
    studentName: '',
    studentId: null,
    className: '10th',
    section: 'sec-A',
    title: 'Annual Tuition & Academic Fee',
    feeType: 'Tuition Fee',
    totalAmount: '15000',
    dueDate: '2026-09-30'
  });

  const [paymentFormData, setPaymentFormData] = useState({
    amountPaid: '',
    paymentMethod: 'Cash at Counter',
    paymentType: 'Installment Payment',
    remarks: 'Paid at counter'
  });

  const fetchFeesAndStudents = async () => {
    try {
      let query = '?';
      if (filterClass) query += `className=${encodeURIComponent(filterClass)}&`;
      if (filterSection) query += `section=${encodeURIComponent(filterSection)}&`;
      if (filterStatus) query += `status=${encodeURIComponent(filterStatus)}&`;
      if (searchTerm) query += `search=${encodeURIComponent(searchTerm)}&`;
      if (user?.role === 'STUDENT' || user?.role === 'PARENT') {
        const roll = user?.rollNo || user?.childRollNo || '101';
        query += `rollNo=${encodeURIComponent(roll)}&`;
      }
      const res = await apiRequest(`/fees${query}`);
      setFees(res.fees || []);

      const studentRes = await apiRequest('/students');
      setAllStudents(studentRes.students || []);
    } catch (err) {
      console.error('Failed to load fee records or student data:', err);
    }
  };

  useEffect(() => {
    fetchFeesAndStudents();
  }, [filterClass, filterSection, filterStatus, searchTerm, user]);

  const handleClassSectionChange = (cls, sec) => {
    const matchingStudents = allStudents.filter(
      s => String(s.className).toLowerCase() === cls.toLowerCase() &&
           String(s.section).toLowerCase().includes(sec.toLowerCase())
    );
    const firstStudent = matchingStudents[0];
    setInvoiceFormData(prev => ({
      ...prev,
      className: cls,
      section: sec,
      rollNo: firstStudent ? firstStudent.rollNo : '',
      studentName: firstStudent ? firstStudent.name : '',
      studentId: firstStudent ? firstStudent.id : null
    }));
  };

  const handleStudentSelect = (rollNo) => {
    const selected = allStudents.find(s => String(s.rollNo) === String(rollNo));
    if (selected) {
      setInvoiceFormData(prev => ({
        ...prev,
        rollNo: selected.rollNo,
        studentName: selected.name,
        studentId: selected.id,
        className: selected.className || prev.className,
        section: selected.section || prev.section
      }));
    }
  };

  const handleOpenAddInvoiceModal = () => {
    setEditingInvoice(null);

    const defaultClass = filterClass || '10th';
    const defaultSec = filterSection || 'sec-A';

    const matchingStudents = allStudents.filter(
      s => String(s.className).toLowerCase() === defaultClass.toLowerCase() &&
           String(s.section).toLowerCase().includes(defaultSec.toLowerCase())
    );
    const firstStudent = matchingStudents[0] || allStudents[0];

    setInvoiceFormData({
      rollNo: firstStudent ? firstStudent.rollNo : '',
      studentName: firstStudent ? firstStudent.name : '',
      studentId: firstStudent ? firstStudent.id : null,
      className: firstStudent ? firstStudent.className : defaultClass,
      section: firstStudent ? firstStudent.section : defaultSec,
      title: 'Annual Tuition & Academic Fee',
      feeType: 'Tuition Fee',
      totalAmount: '15000',
      dueDate: '2026-09-30'
    });
    setIsInvoiceModalOpen(true);
  };

  const handleOpenEditInvoiceModal = (fee) => {
    setEditingInvoice(fee);
    setInvoiceFormData({
      rollNo: fee.rollNo,
      studentName: fee.studentName,
      studentId: fee.studentId || null,
      className: fee.className || '10th',
      section: fee.section || 'sec-A',
      title: fee.title,
      feeType: fee.feeType || 'Tuition Fee',
      totalAmount: String(fee.totalAmount || fee.amount || 15000),
      dueDate: fee.dueDate || '2026-09-30'
    });
    setIsInvoiceModalOpen(true);
  };

  const handleSaveInvoice = async (e) => {
    e.preventDefault();
    if (!invoiceFormData.rollNo || !invoiceFormData.studentName) {
      alert('Please select or enter a valid student for this fee structure.');
      return;
    }

    try {
      if (editingInvoice) {
        await apiRequest(`/fees/${editingInvoice.id}`, 'PUT', invoiceFormData);
      } else {
        await apiRequest('/fees', 'POST', invoiceFormData);
      }
      setIsInvoiceModalOpen(false);
      fetchFeesAndStudents();
    } catch (err) {
      alert(err.message || 'Failed to save fee structure');
    }
  };

  const handleDeleteInvoice = async (fee) => {
    if (!window.confirm(`Delete fee record for ${fee.studentName}?`)) return;
    try {
      await apiRequest(`/fees/${fee.id}`, 'DELETE');
      fetchFeesAndStudents();
    } catch (err) {
      alert(err.message || 'Failed to delete fee record');
    }
  };

  const handleOpenPaymentModal = (fee) => {
    setSelectedFeeForPayment(fee);
    const remaining = fee.remainingBalance !== undefined ? fee.remainingBalance : (fee.totalAmount || fee.amount || 15000);
    setPaymentFormData({
      amountPaid: String(remaining > 0 ? remaining : ''),
      paymentMethod: 'Cash at Counter',
      paymentType: remaining === (fee.totalAmount || fee.amount || 15000) ? 'Full Settlement' : 'Installment Payment',
      remarks: 'Paid at counter'
    });
    setIsPaymentModalOpen(true);
  };

  const handleSaveInPersonPayment = async (e) => {
    e.preventDefault();
    if (!selectedFeeForPayment) return;

    try {
      await apiRequest(`/fees/${selectedFeeForPayment.id}/record-payment`, 'POST', paymentFormData);
      setIsPaymentModalOpen(false);
      fetchFeesAndStudents();

      const receiptRes = await apiRequest(`/fees/${selectedFeeForPayment.id}/receipt`);
      setReceiptData(receiptRes);
      setIsReceiptModalOpen(true);
    } catch (err) {
      alert(err.message || 'Failed to record payment');
    }
  };

  const handleViewReceipt = async (fee) => {
    try {
      const res = await apiRequest(`/fees/${fee.id}/receipt`);
      setReceiptData(res);
      setIsReceiptModalOpen(true);
    } catch (err) {
      alert(err.message || 'Receipt unavailable');
    }
  };

  const totalLedgerAmount = fees.reduce((sum, f) => sum + (Number(f.totalAmount || f.amount) || 0), 0);
  const totalCollectedAmount = fees.reduce((sum, f) => sum + (Number(f.paidAmount) || (f.status === 'PAID' ? Number(f.amount || 0) : 0)), 0);
  const totalPendingAmount = fees.reduce((sum, f) => sum + (Number(f.remainingBalance) || (f.status !== 'PAID' ? Number(f.amount || 0) : 0)), 0);

  const feeColumns = [
    {
      header: 'Student',
      accessor: 'studentName',
      render: (val, row) => (
        <div>
          <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{val}</strong>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 700 }}>
            #{row.rollNo} • Class {row.className} ({row.section})
          </div>
        </div>
      )
    },
    { header: 'Category', accessor: 'title', render: (val) => <span style={{ fontWeight: 600 }}>{val}</span> },
    {
      header: 'Total Fee',
      accessor: 'totalAmount',
      render: (val, row) => <strong style={{ color: 'var(--text-main)' }}>₹{Number(val || row.amount || 0).toLocaleString('en-IN')}</strong>
    },
    {
      header: 'Paid',
      accessor: 'paidAmount',
      render: (val, row) => <strong style={{ color: '#10b981' }}>₹{Number(val || (row.status === 'PAID' ? row.amount : 0)).toLocaleString('en-IN')}</strong>
    },
    {
      header: 'Remaining',
      accessor: 'remainingBalance',
      render: (val, row) => {
        const rem = val !== undefined ? val : (row.status === 'PAID' ? 0 : (row.amount || 0));
        return (
          <strong style={{ color: rem > 0 ? 'var(--accent-rose)' : '#10b981' }}>
            ₹{Number(rem).toLocaleString('en-IN')}
          </strong>
        );
      }
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (val) => (
        <span className={`badge ${val === 'PAID' ? 'badge-success' : val === 'INSTALLMENT' ? 'badge-warning' : 'badge-danger'}`} style={{ fontSize: '0.675rem' }}>
          {val === 'PAID' ? 'PAID' : val === 'INSTALLMENT' ? 'INSTALLMENT' : 'PENDING'}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: 'id',
      render: (val, row) => (
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          {isAdminOrPrincipal && (
            <button
              className="btn btn-sm btn-primary"
              style={{ padding: '0.2rem 0.5rem', fontSize: '0.725rem' }}
              onClick={() => handleOpenPaymentModal(row)}
            >
              <Wallet size={12} /> Record Payment
            </button>
          )}
          <button
            className="btn btn-sm btn-secondary"
            style={{ padding: '0.2rem 0.5rem', fontSize: '0.725rem' }}
            onClick={() => handleViewReceipt(row)}
          >
            <FileText size={12} /> Receipt
          </button>
        </div>
      )
    }
  ];

  const currentClassStudents = allStudents.filter(
    s => String(s.className).toLowerCase() === String(invoiceFormData.className).toLowerCase() &&
         String(s.section).toLowerCase().includes(String(invoiceFormData.section).toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>Fee Management</h1>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>Class fee ledgers, in-person counter payments, and receipts</p>
        </div>

        {isAdminOrPrincipal && (
          <button className="btn btn-primary btn-sm" onClick={handleOpenAddInvoiceModal}>
            <Plus size={14} /> Add Fee
          </button>
        )}
      </div>

      {/* Policy Banner */}
      <div style={{ padding: '0.5rem 0.85rem', background: 'rgba(6,182,212,0.1)', borderRadius: '8px', borderLeft: '3px solid var(--accent-cyan)', fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <ShieldCheck size={16} /> 🔒 School Counter Payments: Cash / Cheque / POS Card / Counter UPI
      </div>

      {/* KPI Cards */}
      <div className="grid-stats" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
        <div className="glass-panel" style={{ padding: '0.85rem 1rem', marginBottom: 0 }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Ledger</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.15rem' }}>₹{totalLedgerAmount.toLocaleString('en-IN')}</div>
        </div>

        <div className="glass-panel" style={{ padding: '0.85rem 1rem', marginBottom: 0 }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Collected</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#10b981', marginTop: '0.15rem' }}>₹{totalCollectedAmount.toLocaleString('en-IN')}</div>
        </div>

        <div className="glass-panel" style={{ padding: '0.85rem 1rem', marginBottom: 0 }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Outstanding Dues</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--accent-rose)', marginTop: '0.15rem' }}>₹{totalPendingAmount.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-panel" style={{ padding: '0.75rem 1rem', marginBottom: 0 }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '180px', position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.1rem', fontSize: '0.825rem' }}
              placeholder="Search student or roll number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Filter size={14} color="var(--text-muted)" />
            <select className="form-control" style={{ width: '120px', fontSize: '0.8rem' }} value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
              <option value="">All Grades</option>
              {indianGrades.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <select className="form-control" style={{ width: '100px', fontSize: '0.8rem' }} value={filterSection} onChange={(e) => setFilterSection(e.target.value)}>
              <option value="">All Sec</option>
              <option value="sec-A">sec-A</option>
              <option value="sec-B">sec-B</option>
            </select>
            <select className="form-control" style={{ width: '130px', fontSize: '0.8rem' }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">All Status</option>
              <option value="PAID">PAID</option>
              <option value="INSTALLMENT">INSTALLMENT</option>
              <option value="PENDING">PENDING</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <DataTable
          columns={feeColumns}
          data={fees}
          onEdit={isAdminOrPrincipal ? handleOpenEditInvoiceModal : null}
          onDelete={isAdminOrPrincipal ? handleDeleteInvoice : null}
          emptyMessage="No fee records found."
        />
      </div>

      {/* Modal 1: Record Counter Payment */}
      {selectedFeeForPayment && (
        <Modal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          title={`Record Counter Payment (${selectedFeeForPayment.studentName})`}
        >
          <form onSubmit={handleSaveInPersonPayment}>
            <div className="form-row">
              <div className="form-group">
                <label>Amount Received (₹)</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="5000"
                  value={paymentFormData.amountPaid}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, amountPaid: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Payment Type</label>
                <select
                  className="form-control"
                  value={paymentFormData.paymentType}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, paymentType: e.target.value })}
                >
                  <option value="Installment Payment">Installment Payment</option>
                  <option value="Full Settlement">Full Settlement</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Payment Method</label>
              <select
                className="form-control"
                value={paymentFormData.paymentMethod}
                onChange={(e) => setPaymentFormData({ ...paymentFormData, paymentMethod: e.target.value })}
              >
                <option value="Cash at Counter">Cash at Counter</option>
                <option value="Demand Draft / Cheque">Cheque / DD</option>
                <option value="Counter Card POS">Counter Card POS</option>
                <option value="Counter UPI QR">Counter UPI QR</option>
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setIsPaymentModalOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary"><CheckCircle size={14} /> Save & Issue Receipt</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal 2: Add / Edit Fee Structure linked to Class & Real Student */}
      <Modal isOpen={isInvoiceModalOpen} onClose={() => setIsInvoiceModalOpen(false)} title={editingInvoice ? 'Edit Fee Structure' : 'Add Fee Structure'}>
        <form onSubmit={handleSaveInvoice}>
          <div className="form-row">
            <div className="form-group">
              <label>Class Grade</label>
              <select
                className="form-control"
                value={invoiceFormData.className}
                onChange={(e) => handleClassSectionChange(e.target.value, invoiceFormData.section)}
              >
                {indianGrades.map(g => <option key={g} value={g}>{g} Grade</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Section</label>
              <select
                className="form-control"
                value={invoiceFormData.section}
                onChange={(e) => handleClassSectionChange(invoiceFormData.className, e.target.value)}
              >
                <option value="sec-A">sec-A</option>
                <option value="sec-B">sec-B</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Select Registered Student (Class {invoiceFormData.className} {invoiceFormData.section})</label>
            {currentClassStudents.length > 0 ? (
              <select
                className="form-control"
                value={invoiceFormData.rollNo}
                onChange={(e) => handleStudentSelect(e.target.value)}
                required
              >
                <option value="">-- Choose Student --</option>
                {currentClassStudents.map(s => (
                  <option key={s.id} value={s.rollNo}>
                    Roll #{s.rollNo} - {s.name} (Parent: {s.parentName || 'N/A'})
                  </option>
                ))}
              </select>
            ) : (
              <div style={{ padding: '0.65rem 0.85rem', background: 'rgba(244,63,94,0.1)', border: '1px solid var(--accent-rose)', borderRadius: '8px', color: 'var(--accent-rose)', fontSize: '0.8rem', marginBottom: '0.5rem' }}>
                ⚠️ No registered students in Class {invoiceFormData.className} ({invoiceFormData.section}). You can type student details manually below or select another class.
              </div>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Roll Number</label>
              <input
                type="text"
                className="form-control"
                value={invoiceFormData.rollNo}
                onChange={(e) => setInvoiceFormData({ ...invoiceFormData, rollNo: e.target.value })}
                placeholder="Roll Number"
                required
              />
            </div>
            <div className="form-group">
              <label>Student Name</label>
              <input
                type="text"
                className="form-control"
                value={invoiceFormData.studentName}
                onChange={(e) => setInvoiceFormData({ ...invoiceFormData, studentName: e.target.value })}
                placeholder="Student Name"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Total Annual Fee (₹ INR)</label>
              <input
                type="number"
                className="form-control"
                value={invoiceFormData.totalAmount}
                onChange={(e) => setInvoiceFormData({ ...invoiceFormData, totalAmount: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Payment Due Date</label>
              <input
                type="date"
                className="form-control"
                value={invoiceFormData.dueDate}
                onChange={(e) => setInvoiceFormData({ ...invoiceFormData, dueDate: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setIsInvoiceModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">{editingInvoice ? 'Update Fee' : 'Save Fee'}</button>
          </div>
        </form>
      </Modal>

      <ReceiptModal isOpen={isReceiptModalOpen} onClose={() => setIsReceiptModalOpen(false)} receiptData={receiptData} />
    </div>
  );
}
