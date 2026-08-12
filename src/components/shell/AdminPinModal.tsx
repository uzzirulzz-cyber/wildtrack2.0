import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, ShieldAlert, KeyRound, CheckCircle2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AdminPinModal: React.FC = () => {
  const { isAdminModalOpen, setIsAdminModalOpen, verifyAdminPin, pendingAdminTab } = useApp();
  const [pin, setPin] = useState<string[]>(['', '', '', '', '', '', '', '']);
  const [error, setError] = useState<boolean>(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isAdminModalOpen) {
      setPin(['', '', '', '', '', '', '', '']);
      setError(false);
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 150);
    }
  }, [isAdminModalOpen]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setError(false);

    if (value && index < 7) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto submit when 8 digits are entered
    if (index === 7 && value) {
      const fullCode = newPin.join('');
      if (fullCode.length === 8) {
        const success = verifyAdminPin(fullCode);
        if (!success) {
          setError(true);
        }
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = pin.join('');
    const success = verifyAdminPin(fullCode);
    if (!success) {
      setError(true);
    }
  };

  return (
    <AnimatePresence>
      {isAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAdminModalOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            className="relative w-full max-w-md bg-[#0B1728] border border-[rgba(90,150,220,0.3)] rounded-2xl shadow-[0_0_50px_rgba(22,119,255,0.25)] p-6 z-10 overflow-hidden"
          >
            {/* Top Scanning beam element */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#22D3EE] to-transparent animate-scan-line opacity-80" />

            <button
              onClick={() => setIsAdminModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#64748B] hover:text-[#F8FAFC] hover:bg-[#101F34] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center text-center mb-6">
              <div className="relative p-4 rounded-2xl bg-[#071322] border border-[#3B9CFF]/30 text-[#3B9CFF] shadow-[0_0_20px_rgba(22,119,255,0.3)] mb-4">
                <Lock className="w-8 h-8" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22D3EE] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#22D3EE]"></span>
                </span>
              </div>

              <h2 className="text-xl font-bold tracking-tight text-[#F8FAFC] uppercase">
                SECURE ADMIN ACCESS
              </h2>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#3B9CFF] mt-1">
                AUTHORIZED PERSONNEL ONLY
              </p>
              <p className="text-xs text-[#94A3B8] mt-2 max-w-xs">
                Administrative modules require 8-digit security clearance authorization code.
              </p>
            </div>

            <form onSubmit={handleVerify} className="space-y-6">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] text-center mb-3">
                  ENTER 8-DIGIT AUTHORIZATION CODE
                </label>
                <div className="grid grid-cols-8 gap-1.5 sm:gap-2">
                  {pin.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={el => (inputRefs.current[idx] = el)}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleChange(idx, e.target.value)}
                      onKeyDown={e => handleKeyDown(idx, e)}
                      className={`w-full h-11 text-center font-mono text-lg font-bold bg-[#071322] border rounded-lg text-[#F8FAFC] outline-none transition-all ${
                        error 
                          ? 'border-[#FF4D5F] shadow-[0_0_10px_rgba(255,77,95,0.4)]' 
                          : digit 
                          ? 'border-[#3B9CFF] shadow-[0_0_10px_rgba(59,156,255,0.3)]' 
                          : 'border-[rgba(90,150,220,0.2)] focus:border-[#3B9CFF]'
                      }`}
                    />
                  ))}
                </div>

                {error && (
                  <p className="text-xs text-[#FF4D5F] font-semibold text-center mt-2 flex items-center justify-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Invalid 8-digit PIN code. Please try again.
                  </p>
                )}

                <p className="text-[11px] text-[#64748B] text-center mt-3 font-mono">
                  Default Demo Authorization Code: <span className="text-[#22D3EE] font-bold">88888888</span>
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-[#1677FF] hover:bg-[#3B9CFF] text-white shadow-[0_0_20px_rgba(22,119,255,0.4)] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
                <span>VERIFY ACCESS CLEARANCE</span>
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-[rgba(90,150,220,0.12)] text-center">
              <span className="text-[10px] text-[#64748B] uppercase tracking-wider font-mono">
                WILDTRACK SECURITY PROTOCOL v3.4.2
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
