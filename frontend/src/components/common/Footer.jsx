import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TEMP_JOURNAL_META } from '../../data/tempJournalData.js';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <BookOpen className="h-5 w-5 text-amber-200" aria-hidden="true" />
              <h2 className="font-serif text-lg font-bold text-white">
                {TEMP_JOURNAL_META.journalName}
              </h2>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
              [PLACEHOLDER] Dedicated to peer-reviewed scholarly research. Verified ISSN, indexing,
              and publisher details are managed by the Journal Administrator.
            </p>
            <div className="mt-4 space-y-1 text-xs text-slate-400">
              <p>
                ISSN: {TEMP_JOURNAL_META.issn} &bull; Publisher: {TEMP_JOURNAL_META.publisherName}
              </p>
              <p>Editorial Office: {TEMP_JOURNAL_META.editorialEmail}</p>
            </div>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-amber-200">
              Journal &amp; Policies
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-white">About the Journal</Link></li>
              <li><Link to="/aims-and-scope" className="hover:text-white">Aims and Scope</Link></li>
              <li><Link to="/editorial-board" className="hover:text-white">Editorial Board</Link></li>
              <li><Link to="/publication-ethics" className="hover:text-white">Publication Ethics</Link></li>
              <li><Link to="/peer-review-policy" className="hover:text-white">Peer Review Policy</Link></li>
              <li><Link to="/copyright-policy" className="hover:text-white">Copyright Policy</Link></li>
              <li><Link to="/open-access-policy" className="hover:text-white">Open Access Policy</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-amber-200">
              Publications &amp; Portals
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/current-issue" className="hover:text-white">Current Issue</Link></li>
              <li><Link to="/archives" className="hover:text-white">Archives</Link></li>
              <li><Link to="/author-guidelines" className="hover:text-white">Author Guidelines</Link></li>
              <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link to="/demo/author" className="hover:text-white">Portals (Demo Mode)</Link></li>
              <li><Link to="/admin/login" className="hover:text-white">Admin Login</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-navy-800 pt-6 text-xs text-slate-400 sm:flex sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {TEMP_JOURNAL_META.publisherName}. All rights reserved.
          </p>
          <p className="mt-2 sm:mt-0">
            Academic Journal Publishing Platform (Version 1 MVP)
          </p>
        </div>
      </div>
    </footer>
  );
};
