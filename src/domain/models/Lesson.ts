import type { CardInBuilder } from "@app-types/CardInBuilder";
import { v4 as guid } from "uuid";


export default class Lesson {
    public readonly id: string = guid();
    public title: string = "";
    public description: string = "";
    public cards: CardInBuilder[] = [];

    constructor(title: string, description: string, cards: CardInBuilder[]);
    constructor(id: string, title: string, description: string, cards: CardInBuilder[]);

    constructor(
        arg1: string,
        arg2: string,
        arg3: string | CardInBuilder[],
        arg4?: CardInBuilder[]
    ) {
        if (Array.isArray(arg3)) {
            this.id = guid();
            this.title = arg1;
            this.description = arg2;
            this.cards = arg3;
        } else {
            this.id = arg1;
            this.title = arg2;
            this.description = arg3;
            this.cards = arg4 ?? [];
        }
    }
}