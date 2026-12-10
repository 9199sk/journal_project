import { BookOpen } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';

export const AuthLayout = () => {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded border border-navy-800 bg-navy-900 text-amber-200">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="font-serif text-lg font-bold text-navy-900">
            [PLACEHOLDER] Journal Portal
          </span>
        </Link>
        <div className="rounded-md border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
