import type { AddLessonCreationType, CardInBuilder } from "@app-types/types";
import type { LessonValidationErrors } from "@domain/validators/AddLessonValidation.type";
import { PrivacyType, type AddLessonDraftRequest, type AddLessonRequest, type CardRequest, type LessonDraftResponse } from "@api/dtos";
import { validateLesson } from "@domain/validators/AddLessonValidator";
import { useAddCardsBuilder } from "@hooks/useAddCardsBuilder";
import { createContext, useContext, useEffect, useState } from "react";
import { useGlobalBuild } from "./GlobalContext";
import { useCreateLesson, useCreateLessonDraft, useDeleteLessonsDraft, useLessonsDraftLoader } from "@hooks/LessonsQueryHooks";
import { MAX_TAG_TEXT_LENGTH, MAX_TAGS_LENGTH, MIN_TAG_TEXT_LENGTH } from "@constants/length";
import { useNavigate, useParams } from "react-router-dom";
import { t } from "i18next";
// Чомусь topic null
// сереалізувати картки

export function AddLessonProvider({ children }: any) {
    const { id } = useParams();
    const navigate = useNavigate();

    const [type, setType] = useState<AddLessonCreationType>("new");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [privacy, setPrivacy] = useState(PrivacyType.Private);
    const { cards, updateCard, deleteCard, addCard, addCards, swapCards } = useAddCardsBuilder();
    const [tags, setTags] = useState<string[]>([]);
    const [topic, setTopic] = useState("");
    const [termLanguageCode, setTermLanguageCode] = useState("en");
    const [definitionLanguageCode, setDefinitionLanguageCode] = useState("en");
    const [errors, setErrors] = useState<LessonValidationErrors>();
    const { addError } = useGlobalBuild();
    const { data: draft, isError: isDraftError, isPending: isDraftPending } = useLessonsDraftLoader(id!, !!id && type === "draft");
    const { mutateAsync: createLesson, isPending: createLessonIsPending } = useCreateLesson(addError);
    const { mutateAsync: createLessonDraft, isPending: createLessonDraftIsPending } = useCreateLessonDraft(addError);
    const { mutateAsync: deleteLessonDraft, isPending: deleteLessonDraftIsPending } = useDeleteLessonsDraft(id!, addError);

    const saveLesson = async (): Promise<boolean> => {
        if (createLessonIsPending) return false;

        const normlizedCards = cardNormlize(cards);
        const lessonValidationResult = validateLesson(title, description, normlizedCards);

        if (!lessonValidationResult.ok) {
            setErrors(lessonValidationResult.errors);
            return false;
        }

        setErrors(undefined);

        const AddLessonRequestData: AddLessonRequest = {
            title: title,
            description: description,
            topic: topic,
            fromLanguage: termLanguageCode,
            toLanguage: definitionLanguageCode,
            cards: cardsAdapter(normlizedCards),
            privacy: privacy,
            tags: tags
        };

        await createLesson(AddLessonRequestData);
        return true;
    };

    const saveDraft = async (): Promise<void> => {
        if (createLessonDraftIsPending) return;

        const normlizedCards = cardNormlize(cards);

        const AddLessonDraftRequestData: AddLessonDraftRequest = {
            title: title,
            description: description,
            topic: topic,
            fromLanguage: termLanguageCode,
            toLanguage: definitionLanguageCode,
            cards: cardsAdapter(normlizedCards),
            privacy: privacy,
            tags: tags
        };

        await createLessonDraft(AddLessonDraftRequestData);
        return;
    }

    const deleteDraft = async (): Promise<void> => {
        if (type !== "draft" || !id) return;
        if (deleteLessonDraftIsPending) return;
        await deleteLessonDraft();
    }

    function cardNormlize(card: CardInBuilder[]): CardInBuilder[] {
        if (card.length === 1 && card[0].term?.trim() === '' && card[0].definition?.trim() === '') return [];
        return card.filter(card => card.position !== 'End');
    }

    function cardsAdapter(cards: CardInBuilder[]): CardRequest[] {
        return cards.map(card => ({
            term: card.term, definition: card.definition
        }) as CardRequest);
    }

    function removeTag(tag: string) {
        setTags(prevTags => prevTags.filter(t => t !== tag));
    }

    function addTag(tag: string) {
        if (tags.length >= MAX_TAGS_LENGTH) return;
        if (tag.length >= MAX_TAG_TEXT_LENGTH) return;
        if (tag.length < MIN_TAG_TEXT_LENGTH) return;
        if (tags.includes(tag)) return;

        setTags(prevTags => [...prevTags, tag]);
    }

    function loadDraft() {
        if (isDraftPending) return;

        if (isDraftError || !draft) {
            addError(t("Global.Errors.DraftNotFound"));
            navigate("/");
            return;
        }

        draft.title && setTitle(draft.title);
        draft.description && setDescription(draft.description);
        draft.topic && setTopic(draft.topic);
        draft.fromLanguage && setTermLanguageCode(draft.fromLanguage);
        draft.toLanguage && setDefinitionLanguageCode(draft.toLanguage);
        draft.privacy && setPrivacy(draft.privacy);
        draft.tags && setTags(draft.tags);
        draft.cards && addCards(draft.cards.map(card => ({ term: card.term ?? "", definition: card.definition ?? "" })));
    }

    useEffect(() => {
        errors?.allErrors?.map(msg => addError(msg));
    }, [errors?.allErrors]);

    useEffect(() => {
        loadDraft();
    }, [draft, isDraftError, isDraftPending]);

    return (
        <AddLessonContext.Provider value={{
            type, setType, title, setTitle, description, saveLesson, setDescription, cards, privacy, setPrivacy, addCards,
            updateCard, deleteCard, addCard, errors, setErrors, swapCards, tags, addTag, removeTag, topic, setTopic, termLanguageCode,
            setTermLanguageCode, definitionLanguageCode, setDefinitionLanguageCode, saveDraft, deleteDraft
        }}>
            {children}
        </AddLessonContext.Provider>
    );
}
const AddLessonContext = createContext<AddLessonContextType | null>(null);

type AddLessonContextType = {
    type: "new" | "draft";
    setType: (v: "new" | "draft") => void;

    title: string;
    setTitle: (v: string) => void;

    description: string;
    setDescription: (v: string) => void;

    privacy: PrivacyType;
    setPrivacy: (v: PrivacyType) => void;

    cards: CardInBuilder[];
    updateCard: any;
    deleteCard: any;
    swapCards: any;
    addCard: any;
    addCards: (cards: { term: string, definition: string }[]) => void;

    tags: string[];
    addTag: (tag: string) => void;
    removeTag: (tag: string) => void;

    topic: string;
    setTopic: (v: string) => void;

    termLanguageCode: string;
    setTermLanguageCode: (v: string) => void;

    definitionLanguageCode: string;
    setDefinitionLanguageCode: (v: string) => void;

    errors: LessonValidationErrors | undefined;
    setErrors: React.Dispatch<React.SetStateAction<LessonValidationErrors | undefined>>;

    saveLesson: () => Promise<boolean>;
    saveDraft: () => Promise<void>;
    deleteDraft: () => Promise<void>;
};

export const useAddLessonBuild = () => {
    const ctx = useContext(AddLessonContext);

    if (!ctx) {
        throw new Error("useAddLessonBuild must be used within AddLessonProvider");
    }

    return ctx;
};