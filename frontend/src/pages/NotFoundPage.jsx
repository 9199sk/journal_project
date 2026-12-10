import { Link } from 'react-router-dom';

export const NotFoundPage = () => {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">404 Error</p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-navy-900">Page Not Found</h1>
      <p className="mt-3 text-sm text-slate-600">
        The requested page could not be located in the journal directory.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-md bg-navy-900 px-4 py-2 text-sm font-medium text-white hover:bg-navy-800"
      >
        Back to Journal Home
      </Link>
    </div>
  );
};
