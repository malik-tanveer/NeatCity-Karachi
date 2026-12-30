import { useState } from 'react';

export function DeveloperAvatar({
  name,
  initials,
  src,
  large = false,
}: {
  name: string;
  initials: string;
  src?: string;
  large?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const dimensions = large ? 'h-36 w-36 rounded-[2rem] text-3xl' : 'h-14 w-14 rounded-2xl text-lg';

  return (
    <div
      className={`group relative shrink-0 ${dimensions} transition duration-300 [transform-style:preserve-3d] hover:-translate-y-1 hover:rotate-y-6 hover:shadow-[0_18px_36px_rgba(6,182,212,0.2)]`}
      aria-label={`${name} profile photo`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={`${name} GitHub profile`}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full rounded-[inherit] object-cover ring-1 ring-cyan-200/30"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center rounded-[inherit] bg-gradient-to-br from-cyan-300 to-sky-700 font-display font-extrabold text-white shadow-inner">
          {initials}
        </div>
      )}
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/25" />
    </div>
  );
}
