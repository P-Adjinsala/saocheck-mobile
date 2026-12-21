/* Icônes au trait (24 × 24), couleur héritée du texte. */

type IconProps = { size?: number; stroke?: number; className?: string; filled?: boolean };

function make(paths: string) {
  return function Icon({ size = 20, stroke = 2, className, filled = false }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
        dangerouslySetInnerHTML={{ __html: paths }}
      />
    );
  };
}

export const BackIcon = make('<path d="m15 18-6-6 6-6"/>');
export const ChevronIcon = make('<path d="m9 18 6-6-6-6"/>');
export const ChevronDownIcon = make('<path d="m6 9 6 6 6-6"/>');
export const ArrowRightIcon = make('<path d="M5 12h14M13 6l6 6-6 6"/>');
export const ArrowUpRightIcon = make('<path d="M7 17 17 7M8 7h9v9"/>');
export const SearchIcon = make('<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/>');
export const SearchCheckIcon = make('<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.5-4.5"/><path d="m8 11 2.2 2.2L14.5 9"/>');
export const ShareIcon = make('<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="m16 6-4-4-4 4M12 2v13"/>');
export const CloseIcon = make('<path d="M18 6 6 18M6 6l12 12"/>');
export const CheckIcon = make('<path d="m5 12.5 4.5 4.5L19 7.5"/>');
export const ImageIcon = make('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/>');
export const BellIcon = make('<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>');
export const LockIcon = make('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
export const LinkIcon = make('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>');
export const SendIcon = make('<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>');
export const PlusIcon = make('<path d="M12 5v14M5 12h14"/>');
export const CameraIcon = make('<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>');
export const BookmarkIcon = make('<path d="M6 3h12v18l-6-4-6 4z"/>');
export const EyeIcon = make('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
export const EyeOffIcon = make('<path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>');
export const SlidersIcon = make('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>');
export const AwardIcon = make('<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>');
export const HomeIcon = make('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>');
export const ListIcon = make('<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>');
export const LearnIcon = make('<path d="M2 9.5 12 4.5l10 5-10 5z"/><path d="M6 11.5v5c0 1.4 2.7 3 6 3s6-1.6 6-3v-5"/>');
export const UserIcon = make('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>');
export const ChatIcon = make('<path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4.1A8 8 0 1 1 20 11.5z"/>');
export const CopyIcon = make('<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>');
export const DownloadIcon = make('<path d="M12 3v12m0 0-5-5m5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>');
export const NodesIcon = make('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>');
export const AlertIcon = make('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>');
export const SparkIcon = make('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>');
export const FileIcon = make('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>');
export const LogoutIcon = make('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>');
export const InfoIcon = make('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>');
export const MailIcon = make('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>');
export const PencilIcon = make('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>');
export const ShieldIcon = make('<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/>');

/* Icônes des thématiques (Accueil, Par thème). */
export const THEME_ICONS: Record<string, string> = {
  "politique-gouvernance": "M3 21h18M5 21V10m4 11V10m6 11V10m4 11V10M3 10l9-6 9 6",
  sante: "M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10zM12 9v5m-2.5-2.5h5",
  economie: "M4 19V9m5 10V5m5 14v-7m5 7V8M3 21h18",
  education: "M2 9.5 12 4.5l10 5-10 5zM6 11.5v5c0 1.4 2.7 3 6 3s6-1.6 6-3v-5",
  securite: "M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z",
  "environnement-climat": "M5 21c0-9 6-15 15-16-1 9-7 15-15 16zM5 21l7-7",
  societe: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 11a2.5 2.5 0 1 0 0-5M18 14c2 .6 3 2.6 3 5",
  "droits-humains": "M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z",
  conflits: "M12 3v6m0 0 4 4-4 4-4-4zM5 21h14",
  elections: "M4 11h16v9H4zM9 11V5h6v6M9 15h6",
  genre: "M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 14v7M9 18h6",
};

export function ThemeIcon({ theme, size = 24, className }: { theme: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={THEME_ICONS[theme] ?? THEME_ICONS.societe} />
    </svg>
  );
}
