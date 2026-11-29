import React from 'react';
import { BookOpen, LayoutGrid, Award, LogOut, ShieldCheck, User } from 'lucide-react';
import { UserAccount } from '../types';

export type ActivePage = 'courses' | 'classroom' | 'grades';

interface NavbarProps {
  user: UserAccount;
  activePage: ActivePage;
  labels: Record<string, string>;
  onNavigate: (page: ActivePage) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  activePage,
  labels,
  onNavigate,
  onLogout,
}) => {
  return (
    <header className="border-b border-[#E6E2DA] bg-[#F8F7F4] sticky top-0 z-30">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('courses')}
          className="flex items-center gap-2.5 text-[#1C1B19] hover:text-[#B83B33] transition-colors text-left"
        >
          <BookOpen className="w-5 h-5 text-[#B83B33] shrink-0" strokeWidth={1.5} />
          <span className="font-semibold text-[15px] tracking-tight">
            {labels.appTitle}
          </span>
        </button>

        {/* Navigation Links */}
        <nav className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
              activePage === 'courses' || activePage === 'classroom'
                ? 'bg-[#B83B33] text-white'
                : 'text-[#6E6A63] hover:text-[#1C1B19] hover:bg-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{labels.navCourses}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('grades')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
              activePage === 'grades'
                ? 'bg-[#B83B33] text-white'
                : 'text-[#6E6A63] hover:text-[#1C1B19] hover:bg-white'
            }`}
          >
            <Award className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>{labels.navGrades}</span>
          </button>
        </nav>

        {/* User Badge & Logout */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#6E6A63] bg-white border border-[#E6E2DA] px-2.5 py-1 rounded-md">
            {user.role === 'admin' ? (
              <ShieldCheck className="w-3.5 h-3.5 text-[#B83B33]" strokeWidth={1.5} />
            ) : (
              <User className="w-3.5 h-3.5 text-[#6E6A63]" strokeWidth={1.5} />
            )}
            <span className="font-medium text-[#1C1B19]">{user.fullName}</span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title={labels.logoutBtn}
            className="btn-tactile bg-white px-2.5 py-1.5 rounded-md text-xs font-medium text-[#1C1B19] hover:border-[#B83B33] flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5 text-[#6E6A63]" strokeWidth={1.5} />
            <span className="hidden md:inline">{labels.logoutBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
