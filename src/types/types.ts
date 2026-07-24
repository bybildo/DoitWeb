// @ts-nocheck

import type { CardResponse } from "@api/dtos"

export type CardInBuilder = {
    id: string;
    term?: string;
    definition?: string;
    position?: "Begin" | "Middle" | "End";
}

export type ErrorItem = {
    id: string;
    message: string;
};

export type TextWithRoute = {
    text: string;
    route: string;
}

export type OptionalCard = {
    card: CardResponse, 
    isCorrect: boolean 
}

export enum LearningMemorizationType {
  Quick = "Quick",
  Standard = "Standard",
  Deep = "Deep"
}