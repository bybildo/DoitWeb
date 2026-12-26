import type { AddLessonCreationType, CardInBuilder, ParsedLessonImport, UpdateLessonImageRequest } from "@app-types/types";
import type { LessonValidationErrors } from "@domain/validators/AddLessonValidation.type";
import { CardSideType, PrivacyType, type AddLessonDraftRequest, type AddLessonRequest, type CardRequest, type CardResponse, type TranslatePhraseRequest, type TranslatePhrasesListRequest, type UpdateLessonRequest, type UploadImageRequest, type UploadImageResponse, type UsersAcessesResponse } from "@api/dtos";
import { validateLesson } from "@domain/validators/AddLessonValidator";
import { useAddCardsBuilder } from "@hooks/useAddCardsBuilder";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useGlobalBuild } from "./GlobalContext";
import { useCreateLesson, useCreateLessonDraft, useDeleteLesson, useDeleteLessonsDraft, useLessonsDraftLoader, useLessonsLoader, usePrivacySettingsLoader, useUpdateCardsAudio, useUpdateLesson, useUpdateLessonImage, useUploadCardsImages } from "@hooks/LessonsQueryHooks";
import { MAX_TAG_TEXT_LENGTH, MAX_TAGS_LENGTH, MIN_TAG_TEXT_LENGTH } from "@constants/length";
import { useNavigate, useParams } from "react-router-dom";
import { t } from "i18next";
import type { LessonMeshCoverHandle } from "@components/CSSMeshGradients";
import { translatePhrase, translatePhrases } from "@api/translatorApi";

export function AddLessonProvider({ children }: any) {
    const { id } = useParams();
    const navigate = useNavigate();

    const [isOprationEnd, setOperationIsEnd] = useState(false);
    const [type, setType] = useState<AddLessonCreationType>("new");

    const [imageState, setImageState] = useState<"generating" | "uploaded">("generating");
    const [uploadedImage, setUploadedImage] = useState<File | string | null>(null);
    const imageGeneratorRef = useRef<LessonMeshCoverHandle>(null);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [privacy, setPrivacy] = useState(PrivacyType.Private);
    const [generatedToken, setGeneratedToken] = useState<string | null>(null);

    const [password, setPassword] = useState("");
    const [userNames, setUserNames] = useState<UsersAcessesResponse[]>([]);

    const {
        cards, updateCard, deleteCard, addCard, addCards, swapCards, clearAllTerms, clearAllDefinitions,
        removeEmptyCards, removeAllCards, removeDuplicates, sortAlphabetically, setCardImage, moveCard, setCardAudio
    } = useAddCardsBuilder();

    const [tags, setTags] = useState<string[]>([]);
    const [topic, setTopic] = useState("");
    const [termLanguageCode, setTermLanguageCode] = useState("en");
    const [definitionLanguageCode, setDefinitionLanguageCode] = useState("en");
    const [errors, setErrors] = useState<LessonValidationErrors>();
    const { addError } = useGlobalBuild();
    const { data: draft, isError: isDraftError, isPending: isDraftPending } = useLessonsDraftLoader(id!, !!id && type === "draft");
    const { data: editedLesson, isError: isEditError, isPending: isEditPending } = useLessonsLoader(id!, !!id && type === "lesson");
    const { data: privacySettings, isError: isPrivacyError, isPending: isPrivacySettingsPending } = usePrivacySettingsLoader(id!, !!id && type === "lesson");
    const { mutateAsync: createLesson, isPending: createLessonIsPending } = useCreateLesson(addError);
    const { mutateAsync: updateImageLesson } = useUpdateLessonImage(addError);
    const { mutateAsync: updateLesson, isPending: updateLessonIsPending } = useUpdateLesson(id!, addError);
    const { mutateAsync: deleteLesson, isPending: deleteLessonIsPending } = useDeleteLesson(id!, addError);
    const { mutateAsync: createLessonDraft, isPending: createLessonDraftIsPending } = useCreateLessonDraft(id!, addError);
    const { mutateAsync: deleteLessonDraft, isPending: deleteLessonDraftIsPending } = useDeleteLessonsDraft(id!, addError);
    const { mutateAsync: uploadCardsImages, isPending: uploadCardsImagesIsPending } = useUploadCardsImages(addError);
    const { mutateAsync: updateCardsAudio } = useUpdateCardsAudio(addError);

    const prepareLessonData = async () => {
        let normalizedCards = cardNormlize(cards);
        const lessonValidationResult = validateLesson(title, description, normalizedCards, privacy, password);

        if (!lessonValidationResult.ok) {
            setErrors(lessonValidationResult.errors);
            return null;
        }

        if (!uploadedImage && imageState === "uploaded") {
            setImageState("generating");
        }

        setErrors(undefined);

        const updatedCards = await CardImageUpload();
        normalizedCards = cardNormlize(updatedCards!);

        const baseRequestData = {
            title: title,
            description: description,
            topic: topic,
            fromLanguage: termLanguageCode,
            toLanguage: definitionLanguageCode,
            cards: cardsAdapter(normalizedCards),
            privacy: privacy,
            tags: tags,
            ...(imageState === "uploaded" && typeof uploadedImage === "string" && { imageUrl: uploadedImage, }),
            password: password,
            accessUsers: userNames?.map(user => user.userId!),
        };

        return { baseRequestData, normalizedCards };
    };

    const handleLessonCoverImage = async (lessonId: string) => {
        const image = await getImageAsync();
        if (image) {
            updateImageLesson({ lessonId, imageFile: image } as UpdateLessonImageRequest)
                .catch((e) => {
                    console.error("Background image download failed:", e);
                });
        }
    };

    const saveLesson = async (): Promise<{ success: boolean; id: string }> => {
        if (createLessonIsPending || createLessonDraftIsPending || uploadCardsImagesIsPending || isOprationEnd)
            return { success: false, id: "" };

        const preparedData = await prepareLessonData();
        if (!preparedData) return { success: false, id: "" };

        const addLessonRequestData: AddLessonRequest = {
            ...preparedData.baseRequestData,
            ...(id && type === "draft" && { fromDraftId: id }),
            ...(generatedToken && { generationToken: generatedToken }),
        };

        const lessonId = await createLesson(addLessonRequestData);

        setOperationIsEnd(true);

        if (lessonId) {
            await Promise.all([
                handleLessonCoverImage(lessonId),
                handleCardsAudioUpload(lessonId, preparedData.normalizedCards),
            ]);
        }

        return { success: !!lessonId, id: lessonId || "" };
    };

    const updateLessonFunc = async (): Promise<{ success: boolean; id: string }> => {
        if (updateLessonIsPending || uploadCardsImagesIsPending || isOprationEnd)
            return { success: false, id: "" };

        const preparedData = await prepareLessonData();
        if (!preparedData) return { success: false, id: "" };

        const updateLessonRequestData: UpdateLessonRequest = {
            ...preparedData.baseRequestData,
            fromLessonId: id!,
        };

        await updateLesson(updateLessonRequestData);

        setOperationIsEnd(true);

        await Promise.all([
            handleLessonCoverImage(id!),
            handleCardsAudioUpload(id!, preparedData.normalizedCards),
        ]);

        return { success: true, id: id! };
    };

    const deleteLessonFunc = async (): Promise<boolean> => {
        if (updateLessonIsPending || deleteLessonIsPending || isOprationEnd)
            return false;

        await deleteLesson(id!);
        setOperationIsEnd(true);
        return true;
    }

    const saveDraft = async (): Promise<boolean> => {
        if (createLessonDraftIsPending || createLessonIsPending || uploadCardsImagesIsPending) return false;
        if (isOprationEnd) return false;

        if (title === "") {
            addError(t("AddLesson.Errors.TitleBlank"));
            return false;
        }

        const updatedCards = await CardImageUpload();
        const normlizedCards = cardNormlize(updatedCards!);

        const AddLessonDraftRequestData: AddLessonDraftRequest = {
            ...(id && { id }),
            title: title,
            description: description,
            topic: topic,
            fromLanguage: termLanguageCode,
            toLanguage: definitionLanguageCode,
            cards: cardsAdapter(normlizedCards),
            privacy: privacy,
            tags: tags
        };

        console.log(AddLessonDraftRequestData);
        await createLessonDraft(AddLessonDraftRequestData);
        setOperationIsEnd(true);
        return true;
    }

    async function CardImageUpload() {
        const uploadRequests: UploadImageRequest[] = [];

        cards.forEach((card, index) => {
            if (card.termImage instanceof File) {
                uploadRequests.push({
                    key: `${card.id}-term`,
                    name: `${index}-term`,
                    file: card.termImage,
                });
            }

            if (card.definitionImage instanceof File) {
                uploadRequests.push({
                    key: `${card.id}-def`,
                    name: `${index}-def`,
                    file: card.definitionImage,
                });
            }
        });

        if (uploadRequests.length === 0) {
            return cards;
        }

        const response = await uploadCardsImages(uploadRequests);

        let updatedCards = [...cards];

        response.forEach((res) => {
            const separatorIndex = res.key.lastIndexOf('-');

            const cardId = res.key.slice(0, separatorIndex);
            const imageType = res.key.slice(separatorIndex + 1);

            if (!cardId || !imageType) {
                return;
            }

            if (imageType === 'term') {
                updateCard(cardId, 'termImage', res.url);

                updatedCards = updatedCards.map((card) =>
                    card.id === cardId
                        ? { ...card, termImage: res.url }
                        : card
                );
            }

            if (imageType === 'def') {
                updateCard(cardId, 'definitionImage', res.url);

                updatedCards = updatedCards.map((card) =>
                    card.id === cardId
                        ? { ...card, definitionImage: res.url }
                        : card
                );
            }
        });

        return updatedCards;
    }

    function onSwapCards() {
        swapCards();

        const def = definitionLanguageCode;
        setDefinitionLanguageCode(termLanguageCode);
        setTermLanguageCode(def);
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
            term: card.term,
            definition: card.definition,
            termImageUrl: typeof card.termImage === "string" ? card.termImage : null,
            definitionImageUrl: typeof card.definitionImage === "string" ? card.definitionImage : null,
            skipTermAudio: !!card.isCustomTermAudio || card.termAudio instanceof File,
            skipDefinitionAudio: !!card.isCustomDefinitionAudio || card.definitionAudio instanceof File,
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
        draft.cards && addCards(draft.cards.map(card => ({
            id: 0,
            term: card.term ?? "",
            definition: card.definition ?? "",
            termImageUrl: card.termImageUrl ?? null,
            definitionImageUrl: card.definitionImageUrl ?? null,
            definitionWordCount: 0,
            termWordCount: 0,
            isCustomTermAudio: false,
            isCustomDefinitionAudio: false
        })));
    }

    function loadLesson() {
        if (isEditPending) return;

        if (isEditError || !editedLesson) {
            addError(t("Global.Errors.LessonNotFound"));
            navigate("/");
            return;
        }

        if (editedLesson.authorName !== "You") {
            addError(t("Global.Errors.PermissionDenied"));
            navigate("/");
            return;
        }

        editedLesson.title && setTitle(editedLesson.title);
        editedLesson.description && setDescription(editedLesson.description);
        editedLesson.topic && setTopic(editedLesson.topic);
        editedLesson.fromLanguage && setTermLanguageCode(editedLesson.fromLanguage);
        editedLesson.toLanguage && setDefinitionLanguageCode(editedLesson.toLanguage);
        editedLesson.privacy && setPrivacy(editedLesson.privacy);
        editedLesson.tags && setTags(editedLesson.tags);
        editedLesson.cards && addCards(editedLesson.cards.map(card => ({
            id: card.card.id,
            term: card.card.term ?? "",
            definition: card.card.definition ?? "",
            termImageUrl: card.card.termImageUrl ?? null,
            definitionImageUrl: card.card.definitionImageUrl ?? null,
            termAudioUrl: card.card.termAudioUrl ?? null,
            definitionAudioUrl: card.card.definitionAudioUrl ?? null,
            definitionWordCount: 0,
            termWordCount: 0,
            isCustomTermAudio: card.card.isCustomTermAudio,
            isCustomDefinitionAudio: card.card.isCustomDefinitionAudio
        })), true);
        setUploadedImage(editedLesson.lessonImageUrl ?? null);
        setImageState(editedLesson.lessonImageUrl ? "uploaded" : "generating");
    }

    function loadPrivacySettings() {
        if (isPrivacySettingsPending) return;

        if (isPrivacyError || !privacySettings) {
            return;
        }

        setPassword(privacySettings.password ?? "");
        privacySettings.userAccess && setUserNames(privacySettings.userAccess ?? []);
    }

    function handleSetImageState(e: React.MouseEvent) {
        e.preventDefault();
        if (imageState === "uploaded") setImageState("generating");
        else setImageState("uploaded");
    };

    const handleCardsAudioUpload = async (lessonId: string, normalizedCards: CardInBuilder[]) => {
        const indexes: number[] = [];
        const sides: CardSideType[] = [];
        const files: File[] = [];

        normalizedCards.forEach((card, index) => {
            if (card.termAudio instanceof File) {
                indexes.push(index);
                sides.push(CardSideType.Term);
                files.push(card.termAudio);
            }
            if (card.definitionAudio instanceof File) {
                indexes.push(index);
                sides.push(CardSideType.Definition);
                files.push(card.definitionAudio);
            }
        });

        if (files.length === 0) return;

        await updateCardsAudio({
            lessonId,
            indexes: indexes,
            sides: sides,
            files: files,
        });
    };

    async function getImageAsync(): Promise<File | string | null> {
        if (imageState === "uploaded") {
            return uploadedImage;
        }

        if (!imageGeneratorRef.current) {
            return null;
        }

        return await imageGeneratorRef.current.exportToWebp();
    }

    async function translate(cardId: string) {
        if (topic !== "Language") return;

        const card = cards.find(c => c.id === cardId);
        if (!card || card.definition) return;

        if (!card.term) {
            updateCard(cardId, "hint", "");
            return;
        }

        if (termLanguageCode == definitionLanguageCode) {
            updateCard(cardId, "hint", card.term);
        }

        const request: TranslatePhraseRequest = {
            phrase: card.term,
            fromLanguage: termLanguageCode,
            toLanguage: definitionLanguageCode
        }

        const translatedDefinition = await translatePhrase(request);

        updateCard(cardId, "hint", translatedDefinition);
    }

    async function translateAll(type: "definition" | "hint" = "definition") {
        if (topic !== "Language") return;

        const cardsToTranslate = cards.filter(c =>
            c.term && c.term.trim() !== "" && (!c.definition || c.definition.trim() === "")
        );

        if (cardsToTranslate.length === 0) return;

        if (termLanguageCode === definitionLanguageCode) {
            cardsToTranslate.forEach(card => {
                if (type === "hint") {
                    updateCard(card.id, "hint", card.term ?? "");
                }
                else
                    updateCard(card.id, "definition", card.term ?? "");
            });
            return;
        }

        const phrasesToTranslate = cardsToTranslate.map(c => c.term).filter((term): term is string => !!term);;

        const request: TranslatePhrasesListRequest = {
            phrases: phrasesToTranslate,
            fromLanguage: termLanguageCode,
            toLanguage: definitionLanguageCode
        };

        try {
            const translatedDefinitions = await translatePhrases(request);

            cardsToTranslate.forEach((card, index) => {
                const translatedText = translatedDefinitions[index];
                if (translatedText) {
                    if (type === "hint") {
                        updateCard(card.id, "hint", translatedText);
                    }
                    else
                        updateCard(card.id, "definition", translatedText);
                }
            });

        } catch (error) {
            console.error("Mass translation error:", error);
        }
    }

    function clearLessonFields() {
        setTitle("");
        setDescription("");
        setPrivacy(PrivacyType.Private);

        setTags([]);
        setTopic("");

        setTermLanguageCode("en");
        setDefinitionLanguageCode("en");

        setErrors(undefined);

        setImageState("generating");
        setUploadedImage(null);

        removeAllCards();

        setOperationIsEnd(false);
    }

    function expandedImport(json: ParsedLessonImport) {
        if (json.title) setTitle(json.title.trim());
        if (json.description) setDescription(json.description.trim());
        if (json.topic) setTopic(json.topic.trim());

        if (json.fromLanguage) setTermLanguageCode(json.fromLanguage);
        if (json.toLanguage) setDefinitionLanguageCode(json.toLanguage);

        if (json.lessonImageUrl) {
            setUploadedImage(json.lessonImageUrl);
            setImageState("uploaded");
        }

        if (json.tags && Array.isArray(json.tags)) {
            const validTags = json.tags
                .filter(tag => typeof tag === "string")
                .map(tag => {
                    const trimmed = tag.trim();
                    if (!trimmed) return ""; // Захист від порожніх рядків
                    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
                })
                .filter(tag =>
                    tag.length >= MIN_TAG_TEXT_LENGTH &&
                    tag.length <= MAX_TAG_TEXT_LENGTH
                );

            setTags(prevTags => {
                const combinedTags = Array.from(new Set([...prevTags, ...validTags]));
                return combinedTags.slice(0, MAX_TAGS_LENGTH);
            });
        }

        if (json.cards && Array.isArray(json.cards) && json.cards.length > 0) {
            addCards(json.cards);
        }
    }

    useEffect(() => {
        if (type === "new") {
            clearLessonFields();
        }
    }, [type]);

    useEffect(() => {
        errors?.allErrors?.map(msg => addError(msg));
    }, [errors?.allErrors]);

    useEffect(() => {
        loadDraft();
    }, [draft, isDraftError, isDraftPending]);

    useEffect(() => {
        loadLesson();
    }, [editedLesson, isEditError, isEditPending]);

    useEffect(() => {
        loadPrivacySettings();
    }, [privacySettings, isPrivacyError, isPrivacySettingsPending]);

    useEffect(() => {
        translateAll("hint");
    }, [termLanguageCode, definitionLanguageCode]);

    useEffect(() => {
        if (topic !== "Language") {
            cards.forEach(card => {
                updateCard(card.id, "hint", "");
            })
        }
    }, [topic]);

    return (
        <AddLessonContext.Provider value={{
            type, setType, title, setTitle, description, saveLesson, setDescription, cards, updateCard, deleteCard, addCard, addCards, clearAllTerms, clearAllDefinitions,
            removeEmptyCards, removeAllCards, removeDuplicates, sortAlphabetically, privacy, setPrivacy, errors, setErrors, swapCards: onSwapCards, tags, addTag, removeTag,
            topic, setTopic, termLanguageCode, setTermLanguageCode, definitionLanguageCode, setDefinitionLanguageCode, saveDraft, deleteDraft, imageState, handleSetImageState,
            imageGeneratorRef, setUploadedImage, uploadedImage, translatePhrase: translate, translateAll, setCardImage, uploadCardsImagesIsPending,
            updateLesson: updateLessonFunc, deleteLesson: deleteLessonFunc, moveCard, expandedImport, password, setPassword, userNames, setUserNames, setCardAudio, setGeneratedToken
        }}>
            {children}
        </AddLessonContext.Provider>
    );
}
const AddLessonContext = createContext<AddLessonContextType | null>(null);

type AddLessonContextType = {
    type: AddLessonCreationType;
    setType: (v: AddLessonCreationType) => void;

    imageState: "uploaded" | "generating";
    handleSetImageState: (e: React.MouseEvent) => void;
    uploadedImage: File | string | null;
    setUploadedImage: (v: File | string | null) => void;
    imageGeneratorRef: any;
    uploadCardsImagesIsPending: boolean;
    setCardAudio: (id: string, field: 'term' | 'definition', file: File | null) => void;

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
    addCards: (cards: CardResponse[]) => void;
    setCardImage: (id: string, field: 'term' | 'definition', file: File | string | null) => void;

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

    password: string;
    setPassword: (v: string) => void;

    userNames: UsersAcessesResponse[];
    setUserNames: (v: UsersAcessesResponse[]) => void;

    translatePhrase: (cardId: string) => Promise<void>;
    translateAll: (type?: "definition" | "hint") => Promise<void>;
    clearAllTerms: () => void;
    clearAllDefinitions: () => void;
    removeEmptyCards: () => void;
    removeAllCards: () => void;
    removeDuplicates: () => void;
    sortAlphabetically: () => void;
    moveCard: (id: string, newIndex: number) => void;

    expandedImport: (json: ParsedLessonImport) => void;

    saveLesson: () => Promise<{ success: boolean; id: string }>;
    updateLesson: () => Promise<{ success: boolean; id: string }>;
    deleteLesson: () => Promise<boolean>;
    saveDraft: () => Promise<boolean>;
    deleteDraft: () => Promise<void>;

    setGeneratedToken: (token: string) => void;
};

export const useAddLessonBuild = () => {
    const ctx = useContext(AddLessonContext);

    if (!ctx) {
        throw new Error("useAddLessonBuild must be used within AddLessonProvider");
    }

    return ctx;
};