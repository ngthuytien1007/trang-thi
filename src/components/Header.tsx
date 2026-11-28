import React from 'react';
import { ArrowLeftRight, BookOpen, FileEdit, RefreshCw } from 'lucide-react';
import { CourseId } from '../types';

interface HeaderProps {
  courseId: CourseId | null;
  labels: Record<string, string>;
  isEditorOpen: boolean;
  isSyncing: boolean;
  onSyncNow: () => void;
  onToggleEditor: () => void;
  onSwitchCourse: () => void;
  onGoHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  courseId,
  labels,
  isEditorOpen,
  isSyncing,
  onSyncNow,
  onToggleEditor,
  onSwitchCourse,
  onGoHome,
}) => {
  return (
    <header className="border-b border-[#E6E2DA] bg-[#F8F7F4] sticky top-0 z-20">
      <div className="max-w-xl mx-auto px-6 h-14 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-[#1C1B19] hover:text-[#B83B33] transition-colors text-left"
        >
          <BookOpen className="w-5 h-5 text-[#B83B33]" strokeWidth={1.5} />
          <span className="font-semibold text-[15px] tracking-tight">
            {labels.appTitle}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSyncNow}
            disabled={isSyncing}
            title="Đồng bộ bài học từ Google Sheets"
            className="btn-tactile bg-white p-2 rounded-md text-[#1C1B19] hover:border-[#B83B33] disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#6E6A63] ${isSyncing ? 'animate-spin text-[#B83B33]' : ''}`}
              strokeWidth={1.5}
            />
          </button>

          <button
            type="button"
            onClick={onToggleEditor}
            className={`btn-tactile px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 ${
              isEditorOpen
                ? 'bg-[#B83B33] text-white border-[#962D26]'
                : 'bg-white text-[#1C1B19] hover:border-[#B83B33]'
            }`}
          >
            <FileEdit
              className={`w-3.5 h-3.5 ${isEditorOpen ? 'text-white' : 'text-[#6E6A63]'}`}
              strokeWidth={1.5}
            />
            <span>{labels.editorBtn}</span>
          </button>

          {courseId && !isEditorOpen && (
            <button
              type="button"
              onClick={onSwitchCourse}
              className="btn-tactile bg-white px-3 py-1.5 rounded-md text-xs font-medium text-[#1C1B19] hover:border-[#B83B33] flex items-center gap-1.5"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#6E6A63]" strokeWidth={1.5} />
              <span>{labels.switchCourse}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
