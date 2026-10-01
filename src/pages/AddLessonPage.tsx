import AddCardsList from "@components/AddCardsList";
import ArrowSwapIcon from "@components/icons/arrowSwap";
import ImportIcon from "@components/icons/import";
import TagIcon from "@components/icons/tag";

import SelectWithDropdown from "@components/SelectWithDropdown";
import SimpleButton from "@components/ui/SimpleButton";
import TextAreaDefault from "@components/ui/TextAreaDefault";
import TextInputDefault from "@components/ui/TextInputDefault";
import TooltipDefault from "@components/ui/TooltipDefault";
import { MAX_TITLE_LENGTH, MAX_DESCRIPTION_LENGTH, MAX_TAGS_LENGTH } from "@constants/length";

import { useTranslation } from "react-i18next"
import { useAddLessonBuild } from "@contexts/AddLessonContext";
import { getAddLessonError } from "@utils/errorHelper";
import SetPrivacyDropdown from "@components/SetPrivacyDropdown";
import ButtonWithCrossHover from "@components/ui/ButtonWithCrossHover";
import ButtonWithDropdown from "@components/ButtonWithDropdown";
import { useAddLessonUiLoader } from "@hooks/useAddLessonUiLoader";
import { useEffect, useState } from "react";
import type { AddLessonCreationType, ParsedLessonImport } from "@app-types/types";
import { LessonMeshCover } from "@components/CSSMeshGradients";
import PhotoUpload from "@components/PhotoUpload";
import CardsToolbar from "@components/CardsToolbar";
import Spinner from "@components/ui/Spinner";
import Import from "@components/imports/Import";

type Props = {
    className?: string,
    type?: AddLessonCreationType,
};

export default function AddLessonPage({ className = "", type = "new" }: Props) {
    const { t } = useTranslation();
    const { title, setTitle, description, errors, setErrors, privacy, setPrivacy, setDescription, cards, swapCards,
        tags, addTag, removeTag, topic, setTopic, termLanguageCode, setTermLanguageCode, definitionLanguageCode,
        setDefinitionLanguageCode, addCards, setType, imageState, handleSetImageState, imageGeneratorRef, setUploadedImage,
        uploadedImage, translateAll, uploadCardsImagesIsPending, expandedImport, password, setPassword, userNames, setUserNames } = useAddLessonBuild();

    const { tagSearch, setTagSearch, tagSearchElements, topicSearch, setTopicSearch,
        topicSearchElements, languageCodes, termLanguageCodeSearch, setTermLanguageCodeSearch, definitionLanguageCodeSearch,
        setDefinitionLanguageCodeSearch } = useAddLessonUiLoader({
            type, tags, topic, setTopic, termLanguageCode, setTermLanguageCode, definitionLanguageCode, setDefinitionLanguageCode
        });

    const sectionStyle = "flex flex-col rounded-[1.6cqw] bg-primary shadow-default py-[2.5cqw] px-[3.5cqw]";

    const [isImportOpen, setIsImportOpen] = useState(false);
    const [isCardToolbarOpen, setIsCardToolbarOpen] = useState(false);

    useEffect(() => {
        setType(type);
    }, [type]);

    return (
        <div className={`@container relative flex flex-col items-center py-[1vw] ${className}`}>
            {uploadCardsImagesIsPending &&
                <div className="absolute flex flex-row gap-[0.3vw] align-center items-center justify-end right-[1.9vw] top-[-0.5vw]">
                    <Spinner className="w-auto h-[0.8cqw] text-accent" />
                    <p className="text-[0.8vw] text-accent font-semibold">{t("AddLesson.Loading.UploadImage")}</p>
                </div>
            }
            <div className="@container w-[clamp(30vw,55rem,90vw)]">
                <div className="flex flex-col gap-[3cqw] text-text">
                    <div className="flex flex-row gap-[1.5cqw]">
                        <div className={`gap-[0.2cqw] w-full ${sectionStyle}`}>
                            <div className="flex flex-row justify-between items-center">
                                <p className="select-none font-default font-semibold text-addLesson-header">{t("AddLesson.Title")}</p>
                                <SetPrivacyDropdown value={privacy} onChange={setPrivacy} password={password} setPassword={setPassword} userNames={userNames} 
                                setUserNames={setUserNames}/>
                            </div>
                            <p className="select-none text-hint font-default font-normal text-addLesson-default">{t("AddLesson.TitlePlaceholder")}</p>
                        </div>
                        <div className={`relative w-[24cqw] ${sectionStyle} p-[0.5cqw]!`} onContextMenu={handleSetImageState}>
                            {imageState === "generating" ?
                                <LessonMeshCover ref={imageGeneratorRef} /> :
                                <PhotoUpload className="h-full overflow-hidden" exportFile={uploadedImage}
                                    setFile={setUploadedImage} onRemove={() => setUploadedImage(null)} />}
                        </div>
                    </div>

                    <div className={`gap-[2.5cqw] ${sectionStyle}`}>
                        <div className="flex flex-col gap-[1cqw]">
                            <div className="flex flex-col gap-[0.7cqw]">
                                <p className="select-none text-text font-default font-semibold text-addLesson-title">{t("AddLesson.LessonSettings.Title")}</p>
                                <div className="flex flex-row gap-[1.7cqw]">
                                    <TextInputDefault className={`rounded-[0.8cqw]! w-full p-[1.2cqw] h-[4.5cqw] text-addLesson-default! 
                                ${errors?.titleError ? "outline-error/50!" : ""}`}
                                        type="outline" placeholder={t("AddLesson.LessonSettings.TitlePlaceholder")}
                                        value={title}
                                        onChange={(line) => {
                                            setTitle(line);
                                            setErrors(prev => prev ? { ...prev, titleError: undefined } : undefined);
                                        }}>
                                        <p className={`select-none font-default text-addLesson-small 
                                        ${title.length > MAX_TITLE_LENGTH ? 'text-error animate-shake font-medium' : 'text-hint'}`}>
                                            {title.length}/{MAX_TITLE_LENGTH}
                                        </p>
                                    </TextInputDefault>
                                    {tags.length < MAX_TAGS_LENGTH &&
                                        <ButtonWithDropdown
                                            button={
                                                <SimpleButton className="rounded-[0.8cqw]! px-[1.2cqw]! h-[4.5cqw] gap-[0.8cqw]!" type="outline">
                                                    <TagIcon className="w-auto h-[2.4cqw]" />
                                                    <p className="text-addLesson-small font-semibold whitespace-nowrap">
                                                        {t("AddLesson.LessonSettings.Tags")}
                                                    </p>
                                                </SimpleButton>
                                            }
                                            searchTopic={tagSearch} setSearchTopic={setTagSearch} sortedItems={tagSearchElements}
                                            selected="" handleSelect={(tag) => { addTag(tag); setTimeout(() => setTagSearch(""), 100); }}
                                            maxVisibleItems={5} dropdownClassName="!left-auto !right-0 !min-w-[18cqw] !max-w-[30cqw]"
                                        />
                                    }
                                </div>
                                <div>
                                    <div className={`${errors?.titleError ? "max-h-[10cqw]" : "max-h-0"} transition-[max-height] duration-300`}>
                                        <p className="select-none text-error font-medium text-addLesson-default leading-[1.5cqw]">{getAddLessonError(errors?.titleError ?? "")}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-row gap-[1cqw] flex-wrap">
                                {tags.map((tag, index) => (
                                    <ButtonWithCrossHover key={index} className="rounded-[0.8cqw] text-addLesson-default font-medium px-[1.2cqw]!
                                     py-[0.2cqw]!" text={tag} type="outline" onClick={() => removeTag(tag)} />
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-col gap-[0.7cqw]">
                            <p className="select-none text-text font-default font-semibold text-addLesson-title">{t("AddLesson.LessonSettings.Description")}</p>
                            <TextAreaDefault className={`rounded-[0.8cqw]! text-addLesson-default! px-[1.2cqw] ${errors?.descriptionError ? "outline-error/50!" : ""}`}
                                placeholder={t("AddLesson.LessonSettings.DescriptionPlaceholder")}
                                value={description} leading="2.4cqw" minRows={3} paddingV="1.2cqw" type="outline"
                                onChange={(line) => {
                                    setDescription(line);
                                    setErrors(prev => prev ? { ...prev, descriptionError: undefined } : undefined);
                                }}>
                                <p className={`select-none font-default text-addLesson-small
                                    ${description.length > MAX_DESCRIPTION_LENGTH ? 'text-error animate-shake font-medium' : 'text-hint'}`}>
                                    {description.length}/{MAX_DESCRIPTION_LENGTH}
                                </p>
                            </TextAreaDefault>
                            <div className={`${errors?.descriptionError ? "max-h-[10cqw]" : "max-h-0"} leading-[1.5cqw] transition-[max-height] duration-200`}>
                                <p className="select-none text-error font-medium text-addLesson-default">{getAddLessonError(errors?.descriptionError ?? "")}</p>
                            </div>
                        </div>
                        <div className="flex flex-row justify-between items-center">
                            <SelectWithDropdown className="w-[25cqw]! h-[4.5cqw]! text-addLesson-default!" type="outline"
                                buttonClassName="rounded-[0.8cqw]! px-[1.2cqw]!"
                                searchString={topicSearch} setSearchString={setTopicSearch}
                                maxVisibleItems={3} items={topicSearchElements} selected={topic} onSelect={setTopic}>
                            </SelectWithDropdown>
                            {topic == "Language" &&
                                <div className="flex flex-row gap-[1.7cqw]">
                                    <SelectWithDropdown className="w-auto! h-[4.5cqw]! text-addLesson-default!" type="outline"
                                        buttonClassName="rounded-[0.8cqw]! px-[1.2cqw]! gap-[1cqw]!"
                                        searchString={termLanguageCodeSearch} setSearchString={setTermLanguageCodeSearch}
                                        maxVisibleItems={3} items={languageCodes} selected={termLanguageCode} onSelect={setTermLanguageCode}
                                        translatePath="LanguageCode" >
                                        <p className="text-hint mr-[0.5cqw]">{t("AddLesson.LessonSettings.From")}:</p>
                                    </SelectWithDropdown>
                                    <SelectWithDropdown className="w-auto! h-[4.5cqw]! text-addLesson-default!" type="outline"
                                        buttonClassName="rounded-[0.8cqw]! px-[1.2cqw]! gap-[1cqw]!"
                                        dropdownClassName="!left-auto !right-0"
                                        searchString={definitionLanguageCodeSearch} setSearchString={setDefinitionLanguageCodeSearch}
                                        maxVisibleItems={3} items={languageCodes} selected={definitionLanguageCode}
                                        onSelect={setDefinitionLanguageCode} translatePath="LanguageCode">
                                        <p className="text-hint mr-[0.5cqw]">{t("AddLesson.LessonSettings.To")}:</p>
                                    </SelectWithDropdown>
                                </div>}
                        </div>
                    </div>

                    <div className={`flex flex-col gap-[3cqw]`}>
                        <div className="flex flex-row justify-between items-center">
                            <div className="flex flex-row items-center gap-[2cqw]">
                                <div className="relative inline-block">
                                    <p className="select-none text-hint text-addLesson-default cursor-pointer hover:text-text transition-colors"
                                        onClick={() => setIsCardToolbarOpen(true)}>
                                        {cards.length - 1} {t("AddLesson.CardManagement.Cards")}
                                    </p>
                                    {isCardToolbarOpen && (
                                        <CardsToolbar onClose={() => setIsCardToolbarOpen(false)} />
                                    )}
                                </div>
                                <SimpleButton className={`rounded-[0.8cqw]! px-[1.2cqw]! h-[4.5cqw] gap-[0.8cqw]!`} type="outline"
                                    onClick={() => setIsImportOpen(true)}>
                                    <ImportIcon className="w-auto h-[2.8cqw]" />
                                    <p className="text-addLesson-small font-semibold whitespace-nowrap" >{t("AddLesson.CardManagement.Import")}</p>
                                </SimpleButton>
                                {isImportOpen && <Import onClose={() => setIsImportOpen(false)} onImport={(cards) => { addCards(cards); setIsImportOpen(false); }}
                                    onExpandedImport={(json: ParsedLessonImport) => { expandedImport(json); setIsImportOpen(false); }} />}
                            </div>
                            <div className="flex flex-row gap-[1.5cqw]">
                                {topic == "Language" &&
                                    <SimpleButton className={`rounded-[0.8cqw]! px-[1.2cqw]! h-[4.5cqw] gap-[0.8cqw]!`} type="outline"
                                        onClick={translateAll}>
                                        <p className="text-addLesson-small font-semibold whitespace-nowrap" >Auto</p>
                                    </SimpleButton>}
                                <SimpleButton className={`rounded-[0.8cqw]! px-[1.2cqw]! h-[4.5cqw] gap-[0.8cqw]!`} type="outline"
                                    onClick={swapCards}>
                                    <ArrowSwapIcon className="w-auto h-[1.7cqw]" />
                                    <p className="text-addLesson-small font-semibold whitespace-nowrap" >{t("AddLesson.CardManagement.Swap")}</p>
                                </SimpleButton>
                            </div>
                        </div>
                    </div>

                    <AddCardsList />
                </div>
            </div>
        </div>
    )
}