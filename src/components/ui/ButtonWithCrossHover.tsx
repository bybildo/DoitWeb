import SimpleButton from "./SimpleButton";
import CloseIcon from "@components/icons/close";

type Props = {
    className?: string;
    text: string;
    type?: "shadow" | "outline";
    onClick?: () => void;
};

export default function ButtonWithCrossHover({ className = "", text, type = "outline", onClick }: Props) {
    return (
        <div className="relative inline-flex group" onClick={onClick}>
            <SimpleButton className={`hover:text-accent/30 transition-colors duration-100 ${className}`} type={type}>
                {text}
            </SimpleButton>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-visible">
                <CloseIcon
                    className="h-[70%] w-auto text-accent origin-center
                     scale-90 opacity-0 group-hover:opacity-100 group-hover:scale-100 transition-all duration-150"
                />
            </div>
        </div>
    )
}