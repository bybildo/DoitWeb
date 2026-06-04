import { useState, type ReactNode } from "react";
import { useFloating, autoUpdate, offset, flip, shift, useHover, useFocus, useDismiss, useRole, useInteractions, FloatingPortal, safePolygon, useTransitionStyles, } from "@floating-ui/react";

type Props = {
    className?: string;
    text?: string;
    children: ReactNode;
    position?: "top" | "bottom" | "left" | "right";
    delay?: number;
    offsetVw?: number;
};

export default function TooltipDefault({ className, text, children, position = "right", delay = 400, offsetVw = 0.5, }: Props) {
    const [isOpen, setIsOpen] = useState(false);

    const { x, y, refs, strategy, context } = useFloating({
        open: isOpen,
        onOpenChange: setIsOpen,
        placement: position,
        whileElementsMounted: autoUpdate,
        middleware: [
            offset(() => (window.innerWidth * offsetVw) / 100),
            flip(),
            shift(),
        ],
    });

    const { isMounted, styles: transitionStyles } = useTransitionStyles(context, {
        initial: {
            opacity: 0,
            transform: "scale(0.95)",
        },
        open: {
            opacity: 1,
            transform: "scale(1)",
        },
        close: {
            opacity: 0,
            transform: "scale(0.95)",
        },
        duration: 200,
    });

    const hover = useHover(context, {
        delay: { open: delay, close: 100 },
        handleClose: safePolygon(),
    });
    const focus = useFocus(context);
    const dismiss = useDismiss(context);
    const role = useRole(context, { role: "tooltip" });

    const { getReferenceProps, getFloatingProps } = useInteractions([
        hover,
        focus,
        dismiss,
        role,
    ]);

    return (
        <>
            <div ref={refs.setReference} {...getReferenceProps()} className={`w-full flex justify-center ${className}`}>
                {children}
            </div>

            {isMounted && (
                <FloatingPortal>
                    <div
                        ref={refs.setFloating}
                        style={{
                            position: strategy,
                            top: y ?? 0,
                            left: x ?? 0,
                            width: "max-content",
                            zIndex: 100,
                            ...transitionStyles
                        }}
                        {...getFloatingProps()}>
                        <div
                            className={`
                                rounded-[0.5vw] bg-primary-900/90 text-white/90 px-[0.8vw] py-[0.4vw]
                                text-[clamp(0.7vw,0.9rem,1.5vw)] font-default font-normal tracking-wide
                                backdrop-blur-[1vw] shadow-default border-[0.1vh] border-white/10`}>
                            {text}
                        </div>
                    </div>
                </FloatingPortal>
            )}
        </>
    );
}