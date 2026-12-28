import type { ReactNode } from 'react';

const I = ({ children, size = 24, fill = 'none' }: { children: ReactNode; size?: number; fill?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const HomeIcon = () => <I><path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" /></I>;
export const LabIcon = () => <I><path d="M9 3h6M10 3v6l-5.2 8.8A2.1 2.1 0 0 0 6.600 21h10.800a2.100 2.100 0 0 0 1.800-3.200L14 9V3M7.500 15h9" /></I>;
export const ScanIcon = () => <I><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8.500v7M12 8.500v7M16 8.500v7" /></I>;
export const MeIcon = () => <I><circle cx="12" cy="8" r="4" /><path d="M4.500 20.500c1-4 4-6 7.500-6s6.500 2 7.500 6" /></I>;
export const SearchIcon = () => <I><circle cx="11" cy="11" r="6.500" /><path d="M16 16l4.500 4.500" /></I>;
export const BackIcon = () => <I><path d="M15 5l-7 7 7 7" /></I>;
export const ChevronIcon = () => <I size={20}><path d="M6 9l6 6 6-6" /></I>;
export const HeartIcon = ({ on }: { on: boolean }) => <I fill={on ? 'currentColor' : 'none'}><path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z" /></I>;
export const FilterIcon = () => <I size={20}><path d="M4 7h16M7 12h10M10 17h4" /></I>;
export const CameraIcon = () => <I><path d="M4 8h3l1.500-2.500h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13" r="3.500" /></I>;
export const PhotoIcon = () => <I><rect x="3.500" y="4.500" width="17" height="15" rx="1.500" /><path d="M4 16l5-5 4.500 4.500L16 13l4.500 4" /><circle cx="15.500" cy="9" r="1.300" /></I>;
export const LabelIcon = () => <I><rect x="5" y="3.500" width="14" height="17" rx="1.500" /><path d="M8.500 8h7M8.500 12h7M8.500 16h4" /></I>;
export const KeysIcon = () => <I><rect x="3" y="6" width="18" height="12" rx="1.500" /><path d="M7 10h.01M11 10h.01M15 10h2M7 14h10" /></I>;
export const CloseIcon = () => <I><path d="M6 6l12 12M18 6L6 18" /></I>;
export const LinkIcon = () => <I size={16}><path d="M9 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3M13 5h6v6M19 5l-9 9" /></I>;

/** A salad bowl inside a scanner frame. */
export const LogoMark = ({ size = 34 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
    <path d="M3 11V6a3 3 0 0 1 3-3h5M29 3h5a3 3 0 0 1 3 3v5M37 29v5a3 3 0 0 1-3 3h-5M11 37H6a3 3 0 0 1-3-3v-5" fill="none" stroke="#24262B" strokeWidth="3" strokeLinecap="round" />
    <path d="M9.2 21.5c-2-2.6-.8-5.9 2-6.4-.2-3 2.4-5 5-4.1 1.300-2.600 5.200-3 6.900-.6 2.600-1 5.300.9 5.300 3.700 3.100.3 4.400 4.300 2.400 7.400z" fill="#38B062" />
    <path d="M20.5 21.5c-.8-4.600 1.600-8.600 6.400-9.700 1.500 4 .6 7.600-2.200 9.700z" fill="#22804A" />
    <path d="M12 21.5c-.6-3 .4-5.700 2.600-7.600" fill="none" stroke="#22804A" strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="16.9" cy="18.6" r="4.3" fill="#E85D4A" />
    <path d="M14.7 17.6c.3-1.100 1-1.700 2-1.800" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="27.2" cy="19.6" r="3.3" fill="#E6F3CF" stroke="#6DB457" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M7.5 21h25c0 5.700-3.200 9.600-7.700 11.200v1.300h-9.600v-1.300C10.700 30.600 7.500 26.700 7.500 21z" fill="#F2B705" />
    <path d="M26.700 21h5.800c0 5.700-3.200 9.600-7.700 11.200v1.300h-4.300c3.800-3 6-7.200 6.200-12.500z" fill="#D79A00" />
  </svg>
);
