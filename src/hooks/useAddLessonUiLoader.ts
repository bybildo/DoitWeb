import { getTagsBySearchAsync } from "@api/tagApi";
import { getLanguagesCodeAsync, getTopicsBySearchAsync } from "@api/topicApi";
import type { AddLessonCreationType } from "@app-types/types";
import { MAX_TAG_TEXT_LENGTH, MIN_TAG_TEXT_LENGTH } from "@constants/length";
import { useEffect, useState } from "react";

export function useAddLessonUiLoader(type: AddLessonCreationType, tags: string[], topic: string, setTopic: (v: string) => void) {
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
        if (tagSearch.length === 0) setTagSearchElements([]);
        if (type != "new") return;

        const loadTopic = async () => {
            let result = await getTopicsBySearchAsync(topicSearch, 10);
            setTopicSearchElements(result.slice(0, 4));

            if (topic == "")
                setTopic(result[0]);
        };

        loadTopic();
    }, [topicSearch, type]);

    useEffect(() => {
        if (topic != "Language") return;

        const loadLanguages = async () => {
            var languages = await getLanguagesCodeAsync();
            setLanguageCodes(languages);
        };

        loadLanguages();
    }, [topic]);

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