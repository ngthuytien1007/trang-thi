import React, { useState } from 'react';
import { X, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { CourseId } from '../types';

interface SubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseId: CourseId;
  lessonId: string;
  score: number;
  total: number;
  labels: Record<string, string>;
}

const VALID_CLASS_CODE = 'LOP5NGUOI';

export const SubmitModal: React.FC<SubmitModalProps> = ({
  isOpen,
  onClose,
  courseId,
  lessonId,
  score,
  total,
  labels,
}) => {
  const [studentName, setStudentName] = useState(
    () => localStorage.getItem('mvp_student_name') || ''
  );
  const [secretCode, setSecretCode] = useState(
    () => localStorage.getItem('mvp_class_code') || ''
  );
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = studentName.trim();
    const cleanCode = secretCode.trim().toUpperCase();

    if (!cleanName || !cleanCode) {
      setStatus('error');
      setErrorMsg(labels.submitErrorEmpty);
      return;
    }

    if (cleanCode !== VALID_CLASS_CODE) {
      setStatus('error');
      setErrorMsg(labels.submitErrorWrongCode);
      return;
    }

    localStorage.setItem('mvp_student_name', cleanName);
    localStorage.setItem('mvp_class_code', cleanCode);

    const envUrl = import.meta.env.VITE_SHEET_API_URL?.trim();
    const apiUrl = envUrl ? envUrl : '/api/submit';
    setStatus('submitting');
    setErrorMsg('');

    const payload = {
      action: 'submitScore',
      secretCode: cleanCode,
      studentName: cleanName,
      course: courseId,
      lessonId,
      score: `${score}/${total}`,
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Network error');
      }

      setStatus('success');
    } catch {
      setStatus('error');
      setErrorMsg(labels.submitErrorNetwork);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1C1B19]/40 flex items-center justify-center p-4">
      <div className="bg-white border border-[#E6E2DA] rounded-lg w-full max-w-md p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[#1C1B19]">
              {labels.submitModalTitle}
            </h3>
            <p className="text-xs text-[#6E6A63] mt-1">
              {labels.submitModalDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#6E6A63] hover:text-[#1C1B19] p-1"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="bg-[#F8F7F4] border border-[#E6E2DA] rounded-md px-3.5 py-2.5 flex items-center justify-between text-xs">
          <span className="text-[#6E6A63]">
            {courseId} • {lessonId}
          </span>
          <span className="font-semibold text-[#B83B33]">
            {score}/{total}
          </span>
        </div>

        {status === 'success' ? (
          <div className="space-y-4 py-2">
            <div className="p-3.5 rounded-md bg-[#2A6F5E]/10 border border-[#2A6F5E]/30 text-[#2A6F5E] text-sm flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={1.5} />
              <span>{labels.submitSuccess}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile w-full bg-[#F8F7F4] py-2.5 rounded-md text-sm font-medium text-[#1C1B19]"
            >
              {labels.closeBtn}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1C1B19] mb-1.5">
                {labels.studentNameLabel}
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder={labels.studentNamePlaceholder}
                className="w-full px-3.5 py-2.5 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-sm text-[#1C1B19] focus:outline-none focus:border-[#B83B33]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1C1B19] mb-1.5">
                {labels.classCodeLabel}
              </label>
              <input
                type="text"
                value={secretCode}
                onChange={(e) => setSecretCode(e.target.value)}
                placeholder={labels.classCodePlaceholder}
                className="w-full px-3.5 py-2.5 bg-[#F8F7F4] border border-[#DCD7CD] rounded-md text-sm text-[#1C1B19] uppercase focus:outline-none focus:border-[#B83B33]"
              />
            </div>

            {status === 'error' && (
              <div className="p-3 rounded-md bg-[#C93B3B]/10 border border-[#C93B3B]/30 text-[#C93B3B] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="btn-tactile w-full bg-[#B83B33] text-white border-[#962D26] py-2.5 px-4 rounded-md text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Send className="w-4 h-4" strokeWidth={1.5} />
              <span>
                {status === 'submitting' ? labels.submittingBtn : labels.submitBtn}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
