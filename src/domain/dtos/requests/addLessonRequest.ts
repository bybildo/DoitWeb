import type { CardInBuilder } from "@app-types/CardInBuilder";

export default class addLessonRequest {
    public readonly title: string = "";
    public readonly description: string = "";
    public readonly topic: string = "";
    public readonly languageFrom: string = "";
    public readonly languageTo: string = "";
    public readonly cards: CardInBuilder[] = [];

    constructor(title: string, description: string, topic: string, languageFrom: string, languageTo: string, cards: CardInBuilder[]) {
        this.title = title;
        this.description = description;
        this.topic = topic;
        this.languageFrom = languageFrom;
        this.languageTo = languageTo;
        this.cards = cards;
    };
}