import React from 'react';
import { Printer, CheckCircle, Clock, ShieldCheck } from 'lucide-react';
import Modal from './Modal';

export default function ReceiptModal({ isOpen, onClose, receiptData }) {
  if (!receiptData) return null;

  const { receipt } = receiptData;

  const handlePrint = () => {
    window.print();
  };

  const isFullPaid = receipt.remainingBalance === 0 || receipt.status === 'PAID';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Official In-Person School Fee Receipt">
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginBottom: '1rem' }}>
        <button className="btn btn-primary btn-sm" onClick={handlePrint}>
          <Printer size={14} /> Print Counter Receipt
        </button>
      </div>

      <div className="printable-card" id="printable-receipt" style={{ background: '#ffffff', color: '#0f172a', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        {/* Receipt Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '2px dashed #6366f1' }}>
          <div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#1e1b4b', letterSpacing: '-0.02em' }}>SPRINGFIELD ACADEMY</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>Official School Office Bursar & Cashier Receipt</div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.15rem' }}>100 Education Lane, Academic Heights • Ph: +91 98765 43210</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: isFullPaid ? '#dcfce7' : '#fef3c7', color: isFullPaid ? '#15803d' : '#b45309', padding: '0.35rem 0.85rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 800 }}>
              {isFullPaid ? <CheckCircle size={14} /> : <Clock size={14} />}
              {isFullPaid ? 'PAID IN FULL' : 'PARTIAL INSTALLMENT'}
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#4338ca', marginTop: '0.35rem' }}>
              Receipt #{receipt.receiptNo || 'RCP-2026-1001'}
            </div>
          </div>
        </div>

        {/* Student & Payment Info Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
          <div style={{ background: '#f8fafc', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
            <div style={{ color: '#64748b', fontSize: '0.725rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Student & Class Profile</div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a', marginTop: '0.2rem' }}>{receipt.studentName}</div>
            <div style={{ color: '#334155', fontWeight: 600, fontSize: '0.825rem', marginTop: '0.15rem' }}>
              Roll No: <span style={{ color: '#4338ca', fontWeight: 800 }}>#{receipt.rollNo}</span> • Class: <strong>{receipt.className}</strong>
            </div>
            <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '0.15rem' }}>Parent / Guardian: <strong>{receipt.parentName || 'N/A'}</strong></div>
          </div>

          <div style={{ background: '#f8fafc', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
            <div style={{ color: '#64748b', fontSize: '0.725rem', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Counter Transaction Details</div>
            <div style={{ color: '#334155', marginTop: '0.25rem' }}>Date Received: <strong>{receipt.paidDate}</strong></div>
            <div style={{ color: '#334155', marginTop: '0.15rem' }}>Payment Mode: <strong>{receipt.paymentMethod || 'Cash at Counter'}</strong></div>
            <div style={{ color: '#334155', marginTop: '0.15rem' }}>Recorded By: <strong>{receipt.recordedBy || 'School Bursar Counter'}</strong></div>
          </div>
        </div>

        {/* Ledger Breakdown Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.25rem' }}>
          <thead>
            <tr style={{ background: '#f1f5f9', color: '#475569', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '0.65rem 0.85rem', textAlign: 'left' }}>Fee Description</th>
              <th style={{ padding: '0.65rem 0.85rem', textAlign: 'right' }}>Total Fee Due</th>
              <th style={{ padding: '0.65rem 0.85rem', textAlign: 'right' }}>Amount Paid This Transaction</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: '0.85rem 0.85rem', fontWeight: 700, color: '#0f172a' }}>
                {receipt.title}
                <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 400 }}>Category: {receipt.feeType}</div>
              </td>
              <td style={{ padding: '0.85rem 0.85rem', textAlign: 'right', fontWeight: 700, color: '#334155' }}>
                ₹{Number(receipt.totalAmount || receipt.amount || 0).toLocaleString('en-IN')}
              </td>
              <td style={{ padding: '0.85rem 0.85rem', textAlign: 'right', fontWeight: 800, fontSize: '1.1rem', color: '#16a34a' }}>
                ₹{Number(receipt.amountThisTx || receipt.amount || 0).toLocaleString('en-IN')}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Summary Dues Card */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', background: '#eef2ff', padding: '1rem 1.25rem', borderRadius: '10px', marginBottom: '1.5rem', border: '1px solid #c7d2fe' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#4338ca', fontWeight: 700, textTransform: 'uppercase' }}>Total Paid To Date</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#3730a3' }}>
              ₹{Number(receipt.paidAmount || receipt.amountThisTx || 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: isFullPaid ? '#15803d' : '#b45309', fontWeight: 700, textTransform: 'uppercase' }}>
              {isFullPaid ? 'Remaining Dues' : 'Outstanding Balance Due'}
            </div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isFullPaid ? '#16a34a' : '#dc2626' }}>
              ₹{Number(receipt.remainingBalance !== undefined ? receipt.remainingBalance : 0).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        {/* Cashier Verification Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0', fontSize: '0.75rem', color: '#94a3b8' }}>
          <div>
            <div style={{ fontWeight: 700, color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <ShieldCheck size={14} color="#6366f1" /> Official School Stamp & Verification
            </div>
            <div>In-person cash receipt verified at school finance counter.</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ height: '35px', borderBottom: '1px solid #94a3b8', width: '140px', marginBottom: '0.25rem' }}></div>
            <div style={{ fontWeight: 700, color: '#475569' }}>School Bursar Signature</div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
