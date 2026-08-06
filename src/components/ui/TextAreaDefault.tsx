import {
  useRef,
  useLayoutEffect,
  useCallback,
  forwardRef,
  useImperativeHandle,
  type ComponentType,
  type SVGProps,
  type ReactNode,
} from "react";

type Props = {
  className?: string;
  countClassName?: string;
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  onPaste?: (e: React.ClipboardEvent<HTMLTextAreaElement>) => void;

  minRows?: number;
  leading?: string;
  paddingV?: string;
  isSynced?: boolean;

  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  type?: "shadow" | "outline";
  children?: ReactNode;
};

const TextAreaDefault = forwardRef<HTMLTextAreaElement, Props>(
  (
    {
      className,
      countClassName = "mb-[0.7cqw]",
      placeholder,
      value = "",
      onChange = () => { },
      onKeyDown = () => { },
      onBlur = () => { },
      onPaste = () => { },
      minRows = 1,
      leading = "3cqw",
      paddingV = "0.7vw",
      isSynced = false,

      icon: Icon,
      type = "shadow",
      children,
    },
    ref
  ) => {
    const localRef = useRef<HTMLTextAreaElement>(null);

    useImperativeHandle(ref, () => localRef.current as HTMLTextAreaElement);

    const adjustHeight = useCallback(() => {
      if (isSynced) return;

      const textarea = localRef.current;

      if (textarea) {
        textarea.style.height = "0px";
        textarea.style.height = `${textarea.scrollHeight}px`;
      }
    }, [isSynced]);

    useLayoutEffect(() => {
      adjustHeight();
    }, [value, adjustHeight]);

    useLayoutEffect(() => {
      window.addEventListener("resize", adjustHeight);

      return () => {
        window.removeEventListener("resize", adjustHeight);
      };
    }, [adjustHeight]);

    return (
      <div
        className={`
          relative rounded-[0.7vw] bg-primary text-text font-default gap-[0.4vw]
          transition-[box-shadow] duration-200
          flex flex-row items-start
          ${type === "shadow"
            ? "shadow-default hover:shadow-default/20 focus-within:shadow-default/25"
            : ""
          }
          ${type === "outline"
            ? "outline-[0.2cqw] outline-hint/30"
            : ""
          }
          ${className}
        `}
      >
        {Icon && (
          <Icon className="w-[1.5vw] h-[1vw] mt-[0.4vw] text-hint/90 shrink-0" />
        )}

        <textarea
          ref={localRef}
          placeholder={placeholder}
          value={value}
          rows={minRows}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          onPaste={onPaste}
          style={{
            minHeight: `calc(${leading} * ${minRows} + ${paddingV} * 2)`,
            lineHeight: leading,
            paddingTop: paddingV,
            paddingBottom: paddingV,
          }}
          className="
            w-full
            placeholder:select-none
            bg-transparent
            outline-none
            resize-none
            overflow-hidden
            text-default
            caret-text/40
            placeholder:text-hint/90
          "
        />

        <div className={`flex justify-end items-bottom mt-auto ${countClassName}`}>
          {children}
        </div>
      </div>
    );
  }
);

TextAreaDefault.displayName = "TextAreaDefault";

export default TextAreaDefault;