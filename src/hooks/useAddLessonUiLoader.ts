import { getTagsBySearchAsync } from "@api/tagApi";
import { getLanguagesCodeAsync, getTopicsBySearchAsync } from "@api/topicApi";
import type { AddLessonCreationType } from "@app-types/types";
import { MAX_TAG_TEXT_LENGTH, MIN_TAG_TEXT_LENGTH } from "@constants/length";
import { useEffect, useState } from "react";

type props =
    {
        type: AddLessonCreationType,
        tags: string[],

        topic: string,
        setTopic: (v: string) => void

        termLanguageCode: string,
        setTermLanguageCode: (v: string) => void

        definitionLanguageCode: string,
        setDefinitionLanguageCode: (v: string) => void
    }

export function useAddLessonUiLoader({ type, tags, topic, setTopic, termLanguageCode, setTermLanguageCode, definitionLanguageCode, setDefinitionLanguageCode }: props) {
    const [tagSearch, setTagSearch] = useState("");
    const [tagSearchElements, setTagSearchElements] = useState<string[]>([]);

    const [topicSearch, setTopicSearch] = useState("");
    const [topicSearchElements, setTopicSearchElements] = useState<string[]>([]);

    const [languageCodes, setLanguageCodes] = useState<string[]>([]);

    const [termLanguageCodeSearch, setTermLanguageCodeSearch] = useState("");
    const [definitionLanguageCodeSearch, setDefinitionLanguageCodeSearch] = useState("");

    useEffect(() => {
        if (tagSearch.length === 0) setTagSearchElements([]);

        const loadTags = async () => {
            let result = await getTagsBySearchAsync(tagSearch, 8);

            result = result.filter(resultTag => !tags.some(tag => tag.toLowerCase() === resultTag.toLowerCase()));

            if (tagSearch.length >= MIN_TAG_TEXT_LENGTH &&
                tagSearch.length < MAX_TAG_TEXT_LENGTH &&
                !tags.some(tag => tag.toLowerCase() === tagSearch.toLowerCase()) &&
                !result.some(tag => tag.toLowerCase() === tagSearch.toLowerCase()))
                result.unshift(tagSearch);

            setTagSearchElements(result.slice(0, 4));
        };

        loadTags();
    }, [tagSearch]);

    useEffect(() => {
        const validateTopic = async () => {
            if (!topic) {
                if (type === "new") {
                    const defaultTopics = await getTopicsBySearchAsync("", 1);
                    if (defaultTopics.length > 0) setTopic(defaultTopics[0]);
                }
                return;
            }

            const searchResult = await getTopicsBySearchAsync(topic, 10);
            const isValid = searchResult.some(t => t.toLowerCase() === topic.toLowerCase());

            if (!isValid) {
                const defaultTopics = await getTopicsBySearchAsync("", 1);
                if (defaultTopics.length > 0) {
                    setTopic(defaultTopics[0]);
                }
            }
        };

        validateTopic();
    }, [topic, type]);

    useEffect(() => {
        if (topicSearch.length === 0) setTopicSearchElements([]);
        if (type != "new") return;

        const loadTopic = async () => {
            let result = await getTopicsBySearchAsync(topicSearch, 10);
            setTopicSearchElements(result.slice(0, 4));
        };

        loadTopic();
    }, [topicSearch, type]);

    useEffect(() => {
        if (topic !== "Language") {
            setLanguageCodes([]);
            return;
        }

        const loadLanguages = async () => {
            var languages = await getLanguagesCodeAsync();
            setLanguageCodes(languages);
        };

        loadLanguages();
    }, [topic]);

    useEffect(() => {
        if (topic === "Language" && languageCodes.length > 0) {
            const defaultLang = languageCodes.includes("en") ? "en" : languageCodes[0];

            if (!termLanguageCode || !languageCodes.includes(termLanguageCode)) {
                setTermLanguageCode(defaultLang);
            }

            if (!definitionLanguageCode || !languageCodes.includes(definitionLanguageCode)) {
                setDefinitionLanguageCode(defaultLang);
            }
        }
    }, [topic, languageCodes, termLanguageCode, definitionLanguageCode]);

    return {
        tagSearch,
        setTagSearch,
        tagSearchElements,
        topicSearch,
        setTopicSearch,
        topicSearchElements,
        languageCodes,
        termLanguageCodeSearch,
        setTermLanguageCodeSearch,
        definitionLanguageCodeSearch,
        setDefinitionLanguageCodeSearch,
    };
}