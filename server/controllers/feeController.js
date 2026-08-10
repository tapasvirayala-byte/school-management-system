import { db } from '../config/db.js';
import { sendParentSmsAlert } from '../utils/notificationService.js';

function normalizeGrade(g) {
  if (!g) return '10th';
  const str = String(g).trim();
  if (/^lkg$/i.test(str)) return 'LKG';
  if (/^ukg$/i.test(str)) return 'UKG';
  if (/^1(st)?$/i.test(str)) return '1st';
  if (/^2(nd)?$/i.test(str)) return '2nd';
  if (/^3(rd)?$/i.test(str)) return '3rd';
  if (/^4(th)?$/i.test(str)) return '4th';
  if (/^5(th)?$/i.test(str)) return '5th';
  if (/^6(th)?$/i.test(str)) return '6th';
  if (/^7(th)?$/i.test(str)) return '7th';
  if (/^8(th)?$/i.test(str)) return '8th';
  if (/^9(th)?$/i.test(str)) return '9th';
  if (/^10(th)?$/i.test(str)) return '10th';
  return str;
}

function normalizeSection(s) {
  if (!s) return 'sec-A';
  const str = String(s).trim();
  if (/^a$/i.test(str) || /^sec-?a$/i.test(str)) return 'sec-A';
  if (/^b$/i.test(str) || /^sec-?b$/i.test(str)) return 'sec-B';
  return str;
}

export const getAllFees = (req, res) => {
  try {
    const { status, className, section, rollNo, search } = req.query;
    let fees = db.getCollection('fees') || [];
    const students = db.getCollection('students') || [];

    // Auto-sync & generate fee ledger records for all active registered students
    students.forEach(s => {
      const existing = fees.find(f => String(f.rollNo) === String(s.rollNo));
      if (!existing) {
        const defaultTotal = 15000;
        const newFeeRecord = db.insert('fees', {
          studentId: s.id,
          rollNo: s.rollNo,
          studentName: s.name,
          className: normalizeGrade(s.className),
          section: normalizeSection(s.section),
          title: `Annual Tuition & Academic Fee (${normalizeGrade(s.className)} ${normalizeSection(s.section)})`,
          feeType: 'Tuition Fee',
          totalAmount: defaultTotal,
          paidAmount: 0,
          remainingBalance: defaultTotal,
          status: 'PENDING',
          dueDate: '2026-09-30',
          lastPaymentDate: null,
          receiptNo: null,
          paymentHistory: []
        });
        fees.push(newFeeRecord);
      } else {
        // Keep student name & ID in sync with student management
        if (existing.studentName !== s.name || existing.studentId !== s.id) {
          db.updateById('fees', existing.id, { studentName: s.name, studentId: s.id });
        }
      }
    });

    // Automatically remove orphaned fee records for non-existent / deleted students
    const activeRollNos = new Set(students.map(s => String(s.rollNo)));
    const orphanedCount = fees.filter(f => f.rollNo && !activeRollNos.has(String(f.rollNo))).length;
    if (orphanedCount > 0) {
      db.delete('fees', f => f.rollNo && !activeRollNos.has(String(f.rollNo)));
      fees = db.getCollection('fees');
    }

    // Apply filtering
    if (className) {
      fees = fees.filter(f => normalizeGrade(f.className).toLowerCase() === normalizeGrade(className).toLowerCase());
    }
    if (section) {
      fees = fees.filter(f => normalizeSection(f.section).toLowerCase() === normalizeSection(section).toLowerCase());
    }
    if (status) {
      fees = fees.filter(f => String(f.status).toUpperCase() === String(status).toUpperCase());
    }
    if (rollNo) {
      fees = fees.filter(f => String(f.rollNo) === String(rollNo));
    }
    if (search) {
      const q = search.toLowerCase();
      fees = fees.filter(f =>
        f.studentName?.toLowerCase().includes(q) ||
        f.rollNo?.toLowerCase().includes(q) ||
        f.title?.toLowerCase().includes(q)
      );
    }

    res.json({ count: fees.length, fees });
  } catch (err) {
    console.error('getAllFees error:', err);
    res.status(500).json({ message: 'Failed to fetch fee ledger records.' });
  }
};

export const createFeeInvoice = (req, res) => {
  try {
    const { studentId, rollNo, studentName, className, section, title, feeType, totalAmount, dueDate } = req.body;

    if (!rollNo || !title || !totalAmount) {
      return res.status(400).json({ message: 'Roll Number, Title, and Total Amount are required.' });
    }

    const student = db.findOne('students', s => String(s.rollNo) === String(rollNo));
    const resolvedName = student ? student.name : (studentName || 'Student #' + rollNo);
    const resolvedId = student ? student.id : (studentId || null);
    const resolvedClass = student ? normalizeGrade(student.className) : normalizeGrade(className || '10th');
    const resolvedSec = student ? normalizeSection(student.section) : normalizeSection(section || 'sec-A');

    const tot = Number(totalAmount);

    const invoice = db.insert('fees', {
      studentId: resolvedId,
      rollNo,
      studentName: resolvedName,
      className: resolvedClass,
      section: resolvedSec,
      title,
      feeType: feeType || 'Tuition Fee',
      totalAmount: tot,
      paidAmount: 0,
      remainingBalance: tot,
      dueDate: dueDate || '2026-09-30',
      status: 'PENDING',
      lastPaymentDate: null,
      receiptNo: null,
      paymentHistory: []
    });

    res.status(201).json({ message: 'Fee record created successfully', invoice });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create fee record.' });
  }
};

export const updateFeeInvoice = (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const invoice = db.findById('fees', id);
    if (!invoice) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    const tot = Number(updates.totalAmount !== undefined ? updates.totalAmount : (invoice.totalAmount || invoice.amount || 15000));
    const paid = Number(updates.paidAmount !== undefined ? updates.paidAmount : (invoice.paidAmount || 0));
    const rem = Math.max(0, tot - paid);

    let status = 'PENDING';
    if (rem === 0 && tot > 0) status = 'PAID';

    const updated = db.updateById('fees', id, {
      ...updates,
      totalAmount: tot,
      paidAmount: paid,
      remainingBalance: rem,
      status
    });

    res.json({ message: 'Fee record updated successfully', invoice: updated });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update fee record.' });
  }
};

export const deleteFeeInvoice = (req, res) => {
  try {
    const { id } = req.params;
    const deletedCount = db.deleteById('fees', id);

    if (deletedCount === 0) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    res.json({ message: 'Fee record deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete fee record.' });
  }
};

export const recordInPersonPayment = (req, res) => {
  try {
    const { id } = req.params;
    const { amountPaid, paymentMethod, paymentType, remarks } = req.body;

    const invoice = db.findById('fees', id);
    if (!invoice) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    const recAmt = Number(amountPaid);
    if (isNaN(recAmt) || recAmt <= 0) {
      return res.status(400).json({ message: 'Valid payment amount received at school counter is required.' });
    }

    const currentTotal = Number(invoice.totalAmount || invoice.amount || 15000);
    const currentPaid = Number(invoice.paidAmount || 0);

    const newPaidTotal = currentPaid + recAmt;
    const newRemaining = Math.max(0, currentTotal - newPaidTotal);

    let newStatus = 'INSTALLMENT';
    if (newRemaining === 0) {
      newStatus = 'PAID';
    }

    const receiptNo = `RCP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const todayStr = new Date().toISOString().split('T')[0];

    const newPaymentEntry = {
      receiptNo,
      amountPaid: recAmt,
      paymentMode: paymentMethod || 'Cash at Counter',
      paymentType: paymentType || (newRemaining === 0 ? 'Full Settlement' : 'Installment Payment'),
      date: todayStr,
      recordedBy: req.user?.name || 'School Bursar Counter',
      remarks: remarks || 'In-person payment received at school office counter.'
    };

    const history = Array.isArray(invoice.paymentHistory) ? invoice.paymentHistory : [];
    history.push(newPaymentEntry);

    const updated = db.updateById('fees', id, {
      totalAmount: currentTotal,
      paidAmount: newPaidTotal,
      remainingBalance: newRemaining,
      status: newStatus,
      lastPaymentDate: todayStr,
      receiptNo,
      paymentMethod: paymentMethod || 'Cash at Counter',
      paymentHistory: history
    });

    const student = db.findOne('students', s => String(s.rollNo) === String(invoice.rollNo));
    sendParentSmsAlert({
      parentPhone: student ? student.parentPhone : '+91 98765 43210',
      studentName: invoice.studentName,
      rollNo: invoice.rollNo,
      message: `Dear Parent, In-person fee payment of ₹${recAmt.toLocaleString('en-IN')} for ${invoice.studentName} (Roll #${invoice.rollNo}) was received at Springfield Academy Office counter. Receipt No: ${receiptNo}. Outstanding Dues Balance: ₹${newRemaining.toLocaleString('en-IN')}.`,
      type: 'FEE_PAYMENT'
    });

    res.json({
      message: `In-person payment of ₹${recAmt.toLocaleString('en-IN')} recorded successfully! Status: ${newStatus}`,
      invoice: updated,
      receipt: newPaymentEntry
    });
  } catch (err) {
    console.error('Record in-person payment error:', err);
    res.status(500).json({ message: 'Failed to record in-person counter payment.' });
  }
};

export const getFeeReceipt = (req, res) => {
  try {
    const { id } = req.params;
    const fee = db.findById('fees', id);

    if (!fee) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    const student = db.findOne('students', s => String(s.rollNo) === String(fee.rollNo));
    const history = Array.isArray(fee.paymentHistory) ? fee.paymentHistory : [];
    const latestTx = history[history.length - 1] || {
      receiptNo: fee.receiptNo || `RCP-${new Date().getFullYear()}-1001`,
      amountPaid: fee.paidAmount || fee.amount || 0,
      paymentMode: fee.paymentMethod || 'Cash at Counter',
      date: fee.lastPaymentDate || fee.paidDate || new Date().toISOString().split('T')[0],
      recordedBy: 'School Bursar Office',
      remarks: 'Official School Counter Receipt'
    };

    res.json({
      receipt: {
        receiptNo: latestTx.receiptNo,
        paidDate: latestTx.date,
        paymentMethod: latestTx.paymentMode,
        studentName: fee.studentName,
        rollNo: fee.rollNo,
        className: `${normalizeGrade(fee.className)} ${normalizeSection(fee.section)}`,
        parentName: student ? student.parentName : 'N/A',
        title: fee.title,
        feeType: fee.feeType,
        totalAmount: fee.totalAmount || fee.amount || 15000,
        paidAmount: fee.paidAmount || 0,
        amountThisTx: latestTx.amountPaid,
        remainingBalance: fee.remainingBalance !== undefined ? fee.remainingBalance : 0,
        status: fee.status,
        paymentHistory: history,
        recordedBy: latestTx.recordedBy,
        remarks: latestTx.remarks,
        schoolInfo: {
          name: 'Springfield Academy of Excellence',
          address: '100 Education Lane, Academic Heights',
          phone: '+91 98765 43210'
        }
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate fee receipt.' });
  }
};
