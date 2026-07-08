/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export enum TeachingMethodsType {
  FlashCards = "FlashCards",
  Choosing = "Choosing",
  Writing = "Writing",
  Audition = "Audition",
  Mixed = "Mixed",
  Fsrs = "Fsrs",
}

export enum PrivacyType {
  Public = "Public",
  Private = "Private",
}

export enum CardProgressStatusType {
  New = "New",
  Learning = "Learning",
  Learned = "Learned",
}

export interface AddLessonRequest {
  /**
   * @minLength 1
   * @maxLength 200
   */
  title: string;
  /** @maxLength 500 */
  description?: string | null;
  /** @minLength 1 */
  topic: string;
  fromLanguage?: string | null;
  toLanguage?: string | null;
  /** @maxItems 300 */
  cards: CardRequest[];
}

export interface AddTopicRequest {
  /** @minLength 1 */
  name: string;
}

export interface CardProgressResponse {
  status?: CardProgressStatusType;
  /** @format int32 */
  percentage?: number;
  /** @format date-time */
  nextRepetitionAt?: string | null;
}

export interface CardRequest {
  /**
   * @minLength 1
   * @maxLength 300
   */
  term: string;
  /**
   * @minLength 1
   * @maxLength 300
   */
  definition: string;
}

export interface CardResponse {
  /** @format int64 */
  id?: number;
  term?: string | null;
  definition?: string | null;
}

export interface CardWithProgressResponse {
  /** @format int32 */
  index?: number;
  card?: CardResponse;
  progress?: CardProgressResponse;
}

export interface LessonResponse {
  /** @format uuid */
  id: string;
  /** @format uuid */
  authorId: string;
  title: string | null;
  description: string | null;
  authorName: string | null;
  authorAvatar: string | null;
  privacy: PrivacyType;
  teachingMethods: TeachingMethodsType[] | null;
  /** @format date-time */
  createdAt: string;
  /** @format date-time */
  lastRepetitionAt: string | null;
  cards: CardWithProgressResponse[] | null;
  /** @format int32 */
  progress: number;
  tags: string[] | null;
}

export interface LessonsShortListResponse {
  /** @format uuid */
  id?: string;
  title?: string | null;
  description?: string | null;
  topic?: string | null;
  /** @format int32 */
  cardsCount?: number;
}

export interface LoginUserRequest {
  googleToken?: string | null;
}

export interface ShortUserInfoResponse {
  id?: string | null;
  name?: string | null;
  pictureUrl?: string | null;
}

export interface UpdateCardStatisticsRequest {
    cardId: number;
    methodType: TeachingMethodsType;
    isCorrect: boolean;
    timeSpent?: number;
    mistakesCount?: number;
};