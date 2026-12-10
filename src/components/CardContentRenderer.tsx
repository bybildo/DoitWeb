import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import "katex/dist/katex.min.css";
import "highlight.js/styles/github.css";

type Props = {
    text: string;
    className?: string;
};

export default function CardContentRenderer({ text, className = "" }: Props) {
    if (!text.trim()) {
        return <span className="text-hint/50 italic text-addLesson-default">—</span>;
    }

    return (
        <div className={`prose prose-sm max-w-none text-addLesson-default leading-[2.4cqw] break-words
            [&_p]:m-0 [&_pre]:my-[0.4cqw] [&_pre]:p-[0.8cqw] [&_pre]:rounded-[0.6cqw] [&_code]:text-[0.9em] ${className}`}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm, remarkMath, remarkBreaks]}
                rehypePlugins={[rehypeKatex, rehypeHighlight]}
            >
                {text}
            </ReactMarkdown>
        </div>
    );
}