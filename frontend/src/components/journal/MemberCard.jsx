import { Mail, User } from 'lucide-react';

export const MemberCard = ({ member, compact = false }) => {
  const avatarSrc = member.image || '/demo-avatars/scholar-1.svg';

  return (
    <div
      className={`rounded-md border border-navy-800 bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 text-white shadow-sm ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
        <div
          className={`shrink-0 overflow-hidden rounded-full border-2 border-white/25 bg-navy-800 ${
            compact ? 'h-16 w-16' : 'h-20 w-20'
          }`}
        >
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={`${member.name} portrait`}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-200">
              <User className="h-7 w-7" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <span className="inline-block rounded border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-200">
            {member.designation}
          </span>

          <h3
            className={`mt-2 font-serif font-bold leading-snug text-white ${
              compact ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
            }`}
          >
            {member.name}
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-slate-200">{member.affiliation}</p>

          {member.biography && (
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{member.biography}</p>
          )}

          {member.email && (
            <div className="mt-2.5">
              <a
                href={`mailto:${member.email}`}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-200 hover:text-white hover:underline"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="break-all">{member.email}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
