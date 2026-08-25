export function FlipDefinitionIcon({ className = "" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
            <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.7" strokeDasharray="2.5 2" />
            <path d="M9 9.5h6M9 12h6M9 14.5h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="18.5" cy="5.5" r="3.2" fill="currentColor" />
            <path d="M17.3 5.5h2.4" stroke="white" strokeWidth="0.9" strokeLinecap="round" />
        </svg>
    );
}