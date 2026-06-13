export default class LessonOnList {
    public readonly id: string = "";
    public readonly title: string = "";
    public readonly description: string = "";
    public readonly topic: string = "";
    public readonly cardsLength: number = 0;
    public readonly progress: number = 0;
    public readonly openedAt: string = "";

    constructor(id: string, title: string, description: string, topic: string, cardsLength: number, progress: number, openedAt: Date) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.topic = topic;
        this.cardsLength = cardsLength;
        this.progress = progress;
        if (progress < 0) progress = 0;
        else if (progress > 100) progress = 100;
        this.openedAt = calculateOpenedAt(openedAt);
    };
}

function calculateOpenedAt(date: Date): string {
    const rtf = new Intl.RelativeTimeFormat("en", {
        numeric: "auto",
    });

    const diffMs = date.getTime() - Date.now();

    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;
    const month = 30 * day;
    const year = 365 * day;

    if (Math.abs(diffMs) < hour) {
        return rtf.format(Math.round(diffMs / minute), "minute");
    }

    if (Math.abs(diffMs) < day) {
        return rtf.format(Math.round(diffMs / hour), "hour");
    }

    if (Math.abs(diffMs) < month) {
        return rtf.format(Math.round(diffMs / day), "day");
    }

    if (Math.abs(diffMs) < year) {
        return rtf.format(Math.round(diffMs / month), "month");
    }

    return rtf.format(Math.round(diffMs / year), "year");
}