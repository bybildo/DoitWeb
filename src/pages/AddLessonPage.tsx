import AddCardsList from "@components/AddCardsList";
import ArrowShortIcon from "@components/icons/arrowShort";
import ArrowSwapIcon from "@components/icons/arrowSwap";
import ImportIcon from "@components/icons/import";
import PlanetIcon from "@components/icons/planet";
import TagIcon from "@components/icons/tag";

import DropdownDefault from "@components/ui/DropdownDefault";
import SimpleButton from "@components/ui/SimpleButton";
import TextAreaDefault from "@components/ui/TextAreaDefault";
import TextInputDefault from "@components/ui/TextInputDefault";
import TooltipDefault from "@components/ui/TooltipDefault";
import { MAX_TITLE_LENGTH, MAX_DESCRIPTION_LENGTH } from "@constants/length";

import { useTranslation } from "react-i18next"
import { useAddLessonBuild } from "@contexts/AddLessonContext";
import { getAddLessonError } from "@utils/ErrorHelper";

export default function AddLessonPage({ className = "" }) {
    const { t } = useTranslation();
    const { title, setTitle, description, errors, setErrors, setDescription, cards, updateCard, swapCards, deleteCard, addCard } = useAddLessonBuild();

    const sectionStyle = "flex flex-col rounded-[1.6cqw] bg-primary shadow-default py-[2.5cqw] px-[3.5cqw]";

    return (
        <div className={`@container flex flex-col items-center py-[1vw] ${className}`}>
            <div className="@container w-[clamp(30vw,55rem,90vw)]">
                <div className="flex flex-col gap-[3cqw] text-text">
                    <div className={`gap-[0.2cqw] ${sectionStyle}`}>
                        <div className="flex flex-row justify-between items-center">
                            <p className="select-none font-default font-semibold text-addLesson-header">{t("AddLesson.Title")}</p>
                            <SimpleButton className={`rounded-[0.8cqw]! px-[1.5cqw]! h-[4.5cqw] text-addLesson-title! gap-[1cqw]`}>
                                <PlanetIcon className="w-[2cqw] h-[2cqw]" />
                                <p className="text-addLesson-small font-semibold" >{t("AddLesson.Privacy.Private")}</p>
                                <ArrowShortIcon className="w-auto h-[3.7cqw] rotate-270" />
                            </SimpleButton>
                        </div>
                        <p className="select-none text-hint font-default font-normal text-addLesson-default">{t("AddLesson.TitlePlaceholder")}</p>
                    </div>

                    <div className={`gap-[2.5cqw] ${sectionStyle}`}>
                        <div className="flex flex-col gap-[0.7cqw]">
                            <p className="select-none text-text font-default font-semibold text-addLesson-title">{t("AddLesson.LessonSettings.Title")}</p>
                            <div className="flex flex-row gap-[1.7cqw]">
                                <TextInputDefault className={`rounded-[0.8cqw]! w-full p-[1.2cqw] h-[4.5cqw] text-addLesson-default! 
                                ${errors?.titleError ? "outline-error/50!" : ""}`}
                                    type="outline" placeholder={t("AddLesson.LessonSettings.TitlePlaceholder")}
                                    value={title}
                                    onChange={(line) => {
                                        setTitle(line);
                                        setErrors(prev => prev ? { ...prev, titleError: undefined }: undefined);
                                    }}>
                                    <p className={`select-none font-default text-addLesson-small 
                                        ${title.length > MAX_TITLE_LENGTH ? 'text-error animate-shake font-medium' : 'text-hint'}`}>
                                        {title.length}/{MAX_TITLE_LENGTH}
                                    </p>
                                </TextInputDefault>
                                <SimpleButton className={`rounded-[0.8cqw]! px-[1.2cqw]! h-auto gap-[0.8cqw]!`} type="outline">
                                    <TagIcon className="w-auto h-[2.4cqw]" />
                                    <p className="text-addLesson-small font-semibold whitespace-nowrap">{t("AddLesson.LessonSettings.Tags")}</p>
                                </SimpleButton>
                            </div>
                            <div className={`${errors?.titleError ? "max-h-[10cqw]" : "max-h-0"} transition-[max-height] duration-300`}>
                                <p className="select-none text-error font-medium text-addLesson-default leading-[1.5cqw]">{getAddLessonError(errors?.titleError ?? "")}</p>
                            </div>
                        </div>
                        <div className="flex flex-col gap-[0.7cqw]">
                            <p className="select-none text-text font-default font-semibold text-addLesson-title">{t("AddLesson.LessonSettings.Description")}</p>
                            <TextAreaDefault className={`rounded-[0.8cqw]! text-addLesson-default! px-[1.2cqw] ${errors?.descriptionError ? "outline-error/50!" : ""}`}
                                placeholder={t("AddLesson.LessonSettings.DescriptionPlaceholder")}
                                value={description} leading="2.4cqw" minRows={3} paddingV="1.2cqw" type="outline"
                                onChange={(line) => {
                                    setDescription(line);
                                    setErrors(prev => prev ? { ...prev, descriptionError: undefined }: undefined);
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
                            <DropdownDefault className="w-[25cqw]! h-[4.5cqw]! text-addLesson-default!" type="outline"
                                buttonClassName="rounded-[0.8cqw]! px-[1.2cqw]!"
                                maxVisibleItems={3} items={["Topic", "Topic2", "Topic3", "Topic4"]} >
                                {/* <EarthIcon className="h-[3cqw] w-auto mr-[1cqw] text-accent" /> */}
                            </DropdownDefault>
                            <div className="flex flex-row gap-[1.7cqw]">
                                <DropdownDefault className="w-auto! h-[4.5cqw]! text-addLesson-default!" type="outline"
                                    buttonClassName="rounded-[0.8cqw]! px-[1.2cqw]! gap-[1cqw]!"
                                    maxVisibleItems={3} items={["English", "Topic2Topic2Topic2Topic2", "Topic3", "Topic4"]} >
                                    <p className="text-hint mr-[0.5cqw]">{t("AddLesson.LessonSettings.From")}:</p>
                                </DropdownDefault>
                                <DropdownDefault className="w-auto! h-[4.5cqw]! text-addLesson-default!" type="outline"
                                    buttonClassName="rounded-[0.8cqw]! px-[1.2cqw]! gap-[1cqw]!"
                                    maxVisibleItems={3} items={["Ukrainian", "Topic2", "Topic3", "Topic4"]} >
                                    <p className="text-hint mr-[0.5cqw]">{t("AddLesson.LessonSettings.To")}:</p>
                                </DropdownDefault>
                            </div>
                        </div>
                    </div>

                    <div className={`flex flex-col gap-[3cqw]`}>
                        <div className="flex flex-row justify-between items-center">
                            <div className="flex flex-row items-center gap-[2cqw]">
                                <p className="select-none text-hint text-addLesson-default" >{cards.length - 1} {t("AddLesson.CardManagement.Cards")}</p>
                                <SimpleButton className={`rounded-[0.8cqw]! px-[1.2cqw]! h-[4.5cqw] gap-[0.8cqw]!`} type="outline">
                                    <ImportIcon className="w-auto h-[2.8cqw]" />
                                    <p className="text-addLesson-small font-semibold whitespace-nowrap" >{t("AddLesson.CardManagement.Import")}</p>
                                </SimpleButton>
                            </div>
                            <SimpleButton className={`rounded-[0.8cqw]! px-[1.2cqw]! h-[4.5cqw] gap-[0.8cqw]!`} type="outline"
                                onClick={swapCards}>
                                <ArrowSwapIcon className="w-auto h-[1.7cqw]" />
                                <p className="text-addLesson-small font-semibold whitespace-nowrap" >{t("AddLesson.CardManagement.Swap")}</p>
                            </SimpleButton>
                        </div>
                    </div>

                    <AddCardsList cards={cards} updateCard={updateCard} deleteCard={deleteCard} addCard={addCard} />
                </div>
            </div>
        </div>
    )
}