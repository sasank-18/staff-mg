import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle2, ShieldCheck, CreditCard, Wallet, Smartphone, AlertCircle } from 'lucide-react';

interface RazorpayModalProps {
  isOpen: boolean;
  onClose: () => void;
  payrollData: {
    id: string;
    employeeName: string;
    employeeEmail: string;
    employeePhone: string | null;
    amount: number;
    month: number;
    year: number;
  } | null;
  onSuccess: (transactionId: string) => void;
}

export const RazorpayModal: React.FC<RazorpayModalProps> = ({
  isOpen,
  onClose,
  payrollData,
  onSuccess
}) => {
  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');
  const [selectedMethod, setSelectedMethod] = useState<'card' | 'upi' | 'wallet'>('upi');
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (isOpen) {
      setStep('details');
      setCountdown(3);
    }
  }, [isOpen]);

  useEffect(() => {
    let timer: any;
    if (step === 'processing') {
      timer = setTimeout(() => {
        setStep('success');
      }, 2000);
    } else if (step === 'success') {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            const fakeTxId = `pay_fake_${Math.random().toString(36).substring(2, 11)}`;
            onSuccess(fakeTxId);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      clearTimeout(timer);
      clearInterval(timer);
    };
  }, [step]);

  if (!isOpen || !payrollData) return null;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      {/* Razorpay Frame Container */}
      <div className="bg-slate-900 w-full max-w-md rounded-xl overflow-hidden border border-slate-700 shadow-2xl animate-fade-in flex flex-col font-sans">
        {/* Razorpay Brand Header */}
        <div className="bg-blue-600 px-6 py-4 flex items-center justify-between text-white border-b border-blue-500">
          <div className="flex items-center space-x-2">
            {/* Razorpay Logo Mock */}
            <div className="w-6 h-6 rounded-md bg-white flex items-center justify-center text-blue-600 font-extrabold text-sm">
              R
            </div>
            <div>
              <span className="font-extrabold tracking-wider text-sm block">Razorpay Secure</span>
              <span className="text-[10px] text-blue-200 block">Simulated Payment Gateway</span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-blue-100 block">Amount to Pay</span>
            <span className="font-black text-lg">₹{payrollData.amount.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Dynamic Payment Body */}
        {step === 'details' && (
          <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Product Info */}
              <div className="bg-slate-800/60 p-4 rounded-lg border border-slate-800 text-xs">
                <p className="text-slate-400 font-medium">Recipient Employee</p>
                <p className="font-bold text-white text-sm mt-0.5">{payrollData.employeeName}</p>
                <p className="text-slate-400 mt-2 font-medium">Payroll Description</p>
                <p className="font-bold text-white mt-0.5">
                  Salary payout for {monthNames[payrollData.month - 1]} {payrollData.year}
                </p>
              </div>

              {/* Mock Input credentials */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">Email Address</span>
                    <input
                      type="email"
                      readOnly
                      value={payrollData.employeeEmail}
                      className="w-full bg-slate-800 border border-slate-700 text-slate-300 py-1.5 px-2.5 rounded focus:outline-none"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-1">Contact Phone</span>
                    <input
                      type="text"
                      readOnly
                      value={payrollData.employeePhone || '+91 9999999999'}
                      className="w-full bg-slate-800 border border-slate-700 text-slate-300 py-1.5 px-2.5 rounded focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Select Payout Channel
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('upi')}
                    className={`py-3 px-2 border rounded-lg flex flex-col items-center justify-center space-y-1.5 transition-all text-xs font-bold ${
                      selectedMethod === 'upi'
                        ? 'bg-blue-600/10 border-blue-500 text-blue-400'
                        : 'bg-slate-800/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <Smartphone size={16} />
                    <span>UPI Payout</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('card')}
                    className={`py-3 px-2 border rounded-lg flex flex-col items-center justify-center space-y-1.5 transition-all text-xs font-bold ${
                      selectedMethod === 'card'
                        ? 'bg-blue-600/10 border-blue-500 text-blue-400'
                        : 'bg-slate-800/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <CreditCard size={16} />
                    <span>Bank Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('wallet')}
                    className={`py-3 px-2 border rounded-lg flex flex-col items-center justify-center space-y-1.5 transition-all text-xs font-bold ${
                      selectedMethod === 'wallet'
                        ? 'bg-blue-600/10 border-blue-500 text-blue-400'
                        : 'bg-slate-800/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <Wallet size={16} />
                    <span>Corporate Wallet</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Pay Button / Cancel */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setStep('processing')}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-lg shadow-lg hover:shadow-blue-500/10 transition-all flex items-center justify-center space-x-2 text-sm"
              >
                <span>Authorize Salary Transfer</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full bg-slate-800 hover:bg-slate-750 text-slate-400 font-bold py-2.5 px-4 rounded-lg transition-all text-xs text-center block"
              >
                Cancel Transfer
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Processing Payment */}
        {step === 'processing' && (
          <div className="p-10 flex flex-col items-center justify-center text-center space-y-6 flex-1">
            <Loader2 size={48} className="animate-spin text-blue-500" />
            <div className="space-y-1.5">
              <h4 className="text-white font-bold">Connecting Secure Payouts Networks</h4>
              <p className="text-slate-400 text-xs max-w-xs">
                Authorizing instant fund transfers to employee's node database routing nodes.
              </p>
            </div>
            <div className="flex items-center space-x-1.5 text-slate-500 text-[10px] uppercase font-bold tracking-widest bg-slate-850 px-3 py-1 rounded border border-slate-800">
              <ShieldCheck size={12} className="text-blue-500" />
              <span>PCI DSS Compliant Gateway</span>
            </div>
          </div>
        )}

        {/* Step 3: Success Confirmation */}
        {step === 'success' && (
          <div className="p-10 flex flex-col items-center justify-center text-center space-y-6 flex-1 animate-fade-in">
            <CheckCircle2 size={54} className="text-emerald-500" />
            <div className="space-y-1.5">
              <h4 className="text-emerald-400 font-bold text-lg">Transaction Succeeded!</h4>
              <p className="text-slate-300 text-sm font-semibold">
                Fund transfer processed successfully.
              </p>
              <p className="text-slate-500 text-xs mt-1">
                Refreshes and updates dashboard database in {countdown}s...
              </p>
            </div>
            <div className="bg-slate-800/40 border border-slate-800 p-3 rounded-lg w-full text-xs text-slate-400 font-mono text-left">
              <p>Order ID: {payrollData.id.substring(0, 15)}...</p>
              <p>Recipient: {payrollData.employeeName}</p>
              <p>Amount: INR {payrollData.amount.toLocaleString('en-IN')}</p>
            </div>
          </div>
        )}

        {/* Gateway Footer Security Info */}
        <div className="bg-slate-950/80 px-6 py-3 flex items-center justify-center text-[10px] text-slate-500 space-x-1 border-t border-slate-800">
          <AlertCircle size={10} />
          <span>This transaction is fully simulated for testing and demo purposes.</span>
        </div>
      </div>
    </div>
  );
};
