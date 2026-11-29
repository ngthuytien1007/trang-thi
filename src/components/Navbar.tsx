import React from 'react';
import {
  BookOpen,
  LayoutGrid,
  Award,
  LogOut,
  ShieldCheck,
  User,
  PenSquare,
  Users,
  BarChart3,
} from 'lucide-react';
import { UserAccount } from '../types';

export type ActivePage =
  | 'courses'
  | 'classroom'
  | 'grades'
  | 'admin-editor'
  | 'admin-students'
  | 'admin-reports';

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
  const isAdmin = user.role === 'admin';

  return (
    <header className="border-b border-[#E6E2DA] bg-[#F8F7F4] sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-[56px] py-2 flex flex-wrap items-center justify-between gap-2.5">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onNavigate('courses')}
          className="flex items-center gap-2 text-[#1C1B19] hover:text-[#B83B33] transition-colors text-left"
        >
          <BookOpen className="w-5 h-5 text-[#B83B33] shrink-0" strokeWidth={1.5} />
          <span className="font-semibold text-[15px] tracking-tight">
            {labels.appTitle}
          </span>
        </button>

        {/* Navigation Links */}
        <nav className="flex flex-wrap items-center gap-1.5">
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

          {/* 3 Trang tách riêng dành cho Giáo viên / Admin */}
          {isAdmin && (
            <>
              <span className="hidden sm:inline-block h-4 w-[1px] bg-[#DCD7CD] mx-1" />

              <button
                type="button"
                onClick={() => onNavigate('admin-editor')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  activePage === 'admin-editor'
                    ? 'bg-[#1C1B19] text-white'
                    : 'text-[#1C1B19] bg-white border border-[#E6E2DA] hover:border-[#B83B33]'
                }`}
              >
                <PenSquare className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{labels.navAdminEditor}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('admin-students')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  activePage === 'admin-students'
                    ? 'bg-[#1C1B19] text-white'
                    : 'text-[#1C1B19] bg-white border border-[#E6E2DA] hover:border-[#B83B33]'
                }`}
              >
                <Users className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{labels.navAdminStudents}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('admin-reports')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                  activePage === 'admin-reports'
                    ? 'bg-[#1C1B19] text-white'
                    : 'text-[#1C1B19] bg-white border border-[#E6E2DA] hover:border-[#B83B33]'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{labels.navAdminReports}</span>
              </button>
            </>
          )}
        </nav>

        {/* User Badge & Logout */}
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-[#6E6A63] bg-white border border-[#E6E2DA] px-2.5 py-1 rounded-md">
            {isAdmin ? (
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
            <span>{labels.logoutBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
