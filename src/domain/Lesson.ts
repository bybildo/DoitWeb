import type { CardInBuilder } from "@app-types/CardInBuilder";
import { v4 as guid } from "uuid";


export default class Lesson {
    public readonly id: string = guid();
    public title: string = "";
    public description: string = "";
    public cards: CardInBuilder[] = [];

    constructor(title: string, description: string, cards: CardInBuilder[]) {
        this.title = title;
        this.description = description;
        this.cards = cards;
    }
}