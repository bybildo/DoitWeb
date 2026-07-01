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
