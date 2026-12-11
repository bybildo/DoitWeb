import { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import AddCard from "./AddCard";
import type { CardInBuilder } from "@app-types/types";

type Props = {
    canHaveAudio?: boolean;
    hasError?: boolean;
    index: number;
    cardsLength: number;
    card: CardInBuilder;
    updateCard: (id: string, key: keyof CardInBuilder, value: string) => void;
    deleteCard: (idToDelete: string) => void;
    setCardImage: (id: string, field: "term" | "definition", file: File | string | null) => void;
    setCardAudio: (id: string, field: "term" | "definition", file: File | null) => void;
    moveCard: (id: string, newIndex: number) => void;
    setTermRef: (id: string, el: HTMLTextAreaElement | null) => void;
    setDefRef: (id: string, el: HTMLTextAreaElement | null) => void;
    syncHeights: (id: string) => void;
    focusNext: (index: number, direction: "up" | "down" | "left" | "right" | "next" | "addNext") => void;
    onTermBlur: (id: string) => Promise<void>;
};

function SortableAddCard(props: Props) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: props.card.id,
    });

    const dragStyle: React.CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 10 : undefined,
    };

    return (
        <AddCard
            {...props}
            setNodeRef={setNodeRef}
            dragStyle={dragStyle}
            dragHandleProps={{ attributes, listeners }}
        />
    );
}

export default memo(SortableAddCard);