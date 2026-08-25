export function FlipMixedIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <path
                d="M14.5 3.5H19a1.5 1.5 0 0 1 1.5 1.5v11.5"
                stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
            />
            <path
                d="M9.5 20.5H5A1.5 1.5 0 0 1 3.5 19V7.5"
                stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
            />
            <rect x="6.5" y="6.5" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.7" />
            <path d="M9.7 10.3h4.6M9.7 12.3h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M17.5 3.5l2 2-2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M6.5 20.5l-2-2 2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}