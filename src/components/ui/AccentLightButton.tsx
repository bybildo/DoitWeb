import type { ReactNode } from "react";

type Props = {
  className?: string;
  onClick?: () => void;
  children?: ReactNode;
};

export default function AccentLightButton({className, onClick, children} : Props) {
    return(
        <button className={`overflow-hidden bg-accent rounded-[0.7vw] flex items-center justify-center 
        text-primary font-default select-none transition-[transform,opacity] duration-100 ${className}`} onClick={onClick}>
            {children}
        </button>
    )
}