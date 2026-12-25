/** All symbols as inline SVG — no icon package (A2). They inherit color from the text. */
import type { ReactNode, SVGProps } from 'react';

function icon(children: ReactNode) {
  return function Icon(props: SVGProps<SVGSVGElement>) {
    return (
      <svg
        width="1.25em" height="1.25em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}
        strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable={false} {...props}
      >
        {children}
      </svg>
    );
  };
}

export const IconSettings = icon(<><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2.4" /><circle cx="9" cy="17" r="2.4" /></>);
export const IconSpeaker = icon(<><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" /><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11" /></>);
export const IconMute = icon(<><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" /><path d="m16 9.5 5 5M21 9.5l-5 5" /></>);
export const IconFullscreen = icon(<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />);
export const IconClose = icon(<path d="M6 6l12 12M18 6 6 18" />);
export const IconCheck = icon(<path d="m5 12.5 4.5 4.5L19 7.5" />);
export const IconPlus = icon(<path d="M12 5v14M5 12h14" />);
export const IconEdit = icon(<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3" />);
export const IconCopy = icon(<><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>);
export const IconTrash = icon(<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5" />);
export const IconLock = icon(<><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>);
export const IconUnlock = icon(<><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 7.6-1.7" /></>);
export const IconDownload = icon(<path d="M12 4v11M7.5 11 12 15.5 16.5 11M4 20h16" />);
export const IconUpload = icon(<path d="M12 16V5M7.5 9 12 4.5 16.5 9M4 20h16" />);
export const IconBack = icon(<path d="M19 12H5M11 6l-6 6 6 6" />);
export const IconBackspace = icon(<><path d="M9 6h11v12H9l-6-6z" /><path d="m12.5 9.5 5 5M17.5 9.5l-5 5" /></>);
export const IconUp = icon(<path d="m6 15 6-6 6 6" />);
export const IconDown = icon(<path d="m6 9 6 6 6-6" />);
