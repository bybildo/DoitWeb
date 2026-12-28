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
  FSRS = "FSRS",
  FlashCards = "FlashCards",
  Choosing = "Choosing",
  Writing = "Writing",
  AuditionChoosing = "AuditionChoosing",
  AuditionWriting = "AuditionWriting",
  Matching = "Matching",
  TrueOrFalse = "TrueOrFalse",
  Memory = "Memory",
  RestoreOrder = "RestoreOrder",
  CompleteSentence = "CompleteSentence",
}

export enum StatisticsPeriodType {
  Week = "Week",
  Month = "Month",
  AllTime = "AllTime",
}

export enum PrivacyType {
  Public = "Public",
  Private = "Private",
  ByLink = "ByLink",
  ByPassword = "ByPassword",
  ByUsername = "ByUsername",
}

export enum NotificationType {
  CustomMessage = "CustomMessage",
}

export enum LessonSortType {
  Newest = "Newest",
  Popular = "Popular",
  Oldest = "Oldest",
}

export enum FlameStatus {
  None = "None",
  Spark = "Spark",
  Flame = "Flame",
  MaxFlame = "MaxFlame",
  Frozen = "Frozen",
}

export enum CardSideType {
  Term = "Term",
  Definition = "Definition",
}

export enum CardProgressStatusType {
  New = "New",
  Learning = "Learning",
  Review = "Review",
  Relearning = "Relearning",
}

export enum AddableCollectionSourceType {
  MyCollectionsToMove = "MyCollectionsToMove",
  InteractedCollections = "InteractedCollections",
}

export enum AchievementCodeType {
  FirstLessonCreated = "FirstLessonCreated",
  ReviewCardsCount = "ReviewCardsCount",
  NetworkExplorer = "NetworkExplorer",
  FirstQuizletImport = "FirstQuizletImport",
  AudioObsessed = "AudioObsessed",
  TrophyTapper = "TrophyTapper",
  NightOwl = "NightOwl",
  NumberOfLesson = "NumberOfLesson",
  WelcomeBack = "WelcomeBack",
  LessonExporter = "LessonExporter",
  LessonCreationError = "LessonCreationError",
  OverchargedEnergy = "OverchargedEnergy",
  MaxFlameStreak = "MaxFlameStreak",
  OverdueReview = "OverdueReview",
  DuplicateLessonTitle = "DuplicateLessonTitle",
  OnlyTitleEdit = "OnlyTitleEdit",
  EarlyBirdDeadline = "EarlyBirdDeadline",
  Polyglot = "Polyglot",
  AccuracyStreak = "AccuracyStreak",
  LessonGenerated = "LessonGenerated",
}

export enum AchievementCategoryType {
  Creation = "Creation",
  Fsrs = "Fsrs",
  Discipline = "Discipline",
  Secret = "Secret",
}

export interface AddCollectionRequest {
  /** @maxLength 200 */
  title?: string | null;
  /** @maxLength 500 */
  description?: string | null;
  /** @format uuid */
  parentId?: string | null;
}

export interface AddLessonDraftRequest {
  /** @format uuid */
  id?: string | null;
  /**
   * @minLength 1
   * @maxLength 200
   */
  title: string;
  /** @maxLength 500 */
  description?: string | null;
  topic?: string | null;
  fromLanguage?: string | null;
  toLanguage?: string | null;
  /** @maxItems 300 */
  cards?: CardRequest[] | null;
  privacy?: PrivacyType;
  /** @maxItems 5 */
  tags?: string[] | null;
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
  privacy?: PrivacyType;
  fromLanguage?: string | null;
  toLanguage?: string | null;
  /** @maxItems 300 */
  cards: CardRequest[];
  /** @maxItems 5 */
  tags?: string[] | null;
  /** @format uri */
  imageUrl?: string | null;
  /** @maxLength 16 */
  password?: string | null;
  accessUsers?: string[] | null;
  /** @format uuid */
  fromDraftId?: string | null;
  generationToken?: string | null;
}

export interface AddTopicRequest {
  /** @minLength 1 */
  name: string;
}

export interface AddableLessonShortListResponse {
  /** @format uuid */
  id: string;
  /** @minLength 1 */
  title: string;
  /** @format int32 */
  cardsCount: number;
  isAdded: boolean;
  imageUrl?: string | null;
}

export interface AiGeneratedLessonResponse {
  cards?: CardResponse[] | null;
  creationToken?: string | null;
}

export interface AiLessonGeneratorRequest {
  /** @maxLength 100 */
  topic?: string | null;
  /**
   * @minLength 1
   * @maxLength 2000
   */
  userPrompt: string;
  /** @format int32 */
  cardsCount?: number;
  /** @maxLength 2 */
  fromLanguage?: string | null;
  /** @maxLength 2 */
  toLanguage?: string | null;
  pictureUrl?: string | null;
}

export interface CalendarFlameStatusResponse {
  /** @format date */
  date: string;
  flameStatus: FlameStatus;
}

export interface CardForSearchResponse {
  card: CardResponse;
  hasStatistic?: boolean;
  /** @format date-time */
  due?: string;
  /** @format uuid */
  lessonId?: string | null;
  /** @format int32 */
  deadlineProgressPercent?: number | null;
}

export interface CardFsrsTeachingResponse {
  card: CardResponse;
  teachingMethod: TeachingMethodsType;
  status: CardProgressStatusType;
}

export interface CardProgressResponse {
  status: CardProgressStatusType;
  /** @format double */
  stability: number;
  /** @format double */
  difficulty: number;
  /** @format date-time */
  nextRepetitionAt: string;
  /** @format int32 */
  deadlineProgressPercent?: number | null;
}

export interface CardRequest {
  /** @maxLength 300 */
  term?: string | null;
  /** @maxLength 300 */
  definition?: string | null;
  /** @format uri */
  termImageUrl?: string | null;
  /** @format uri */
  definitionImageUrl?: string | null;
  skipTermAudio?: boolean;
  skipDefinitionAudio?: boolean;
}

export interface CardResponse {
  /** @format int64 */
  id: number;
  term?: string | null;
  definition?: string | null;
  termImageUrl?: string | null;
  termAudioUrl?: string | null;
  definitionImageUrl?: string | null;
  definitionAudioUrl?: string | null;
  isCustomTermAudio: boolean;
  isCustomDefinitionAudio: boolean;
  /** @format int32 */
  termWordCount: number;
  /** @format int32 */
  definitionWordCount: number;
}

export interface CardWithProgressResponse {
  /** @format int32 */
  index: number;
  card: CardResponse;
  progress: CardProgressResponse;
}

export interface CardsProgressDistributionDto {
  /** @format int32 */
  newCount: number;
  /** @format int32 */
  learningCount: number;
  /** @format int32 */
  learnedCount: number;
}

export interface CollectionResponse {
  /** @format uuid */
  id: string;
  /** @minLength 1 */
  title: string;
  description: string | null;
  fsrsProgressPercent: FsrsProgressPercentDto;
  /** @format int32 */
  lessonCount: number;
  /** @format int32 */
  collectionCount: number;
  /** @format int32 */
  cardCount: number;
  privacyType: PrivacyType;
  isFavorite: boolean;
  /** @format uuid */
  authorId: string;
  /** @minLength 1 */
  authorName: string;
  /** @minLength 1 */
  authorUrl: string;
  isAuthor: boolean;
  /** @format date-time */
  createdAt: string;
  /** @format date-time */
  updatedAt: string;
  /** @format date-time */
  lastOpenedAt: string | null;
  teachingMethods: TeachingMethodsType[];
  titleGuidResponse: TitleGuidResponse;
  imageUrl: string | null;
  /** @format uuid */
  parentCollectionId: string | null;
  child: ShortCollectionResponse[] | null;
  lessons: LessonsShortListResponse[] | null;
  /** @format date-time */
  fsrsRecommendedTime?: string | null;
}

export interface CopyLessonRequest {
  /** @format uuid */
  lessonId?: string;
}

export interface DailyCardsBarDto {
  /** @format date */
  date: string;
  /** @format int32 */
  newCardsCount: number;
  /** @format int32 */
  reviewedCardsCount: number;
}

export interface DailyEnergyPointDto {
  /** @format date */
  date: string;
  /** @format double */
  energySpent: number;
  /** @format double */
  dailyEnergyGoal: number;
}

export interface DailyRetentionPointDto {
  /** @format date */
  date: string;
  /** @format double */
  retentionRate: number;
  /** @format int32 */
  totalAnswersCount: number;
}

export interface DailyStudyTimePointDto {
  /** @format date */
  date: string;
  /** @format int32 */
  studyTimeSeconds: number;
}

export interface DeadlineProgressPercentDto {
  /** @format date */
  deadline: string;
  /** @format int32 */
  progressPercent: number;
}

export interface DraftCard {
  term?: string | null;
  termImageUrl?: string | null;
  definition?: string | null;
  definitionImageUrl?: string | null;
}

export interface EntryUserInfoResponse {
  /** @format uuid */
  id: string;
  /** @minLength 1 */
  name: string;
  pictureUrl?: string | null;
  /** @format double */
  maxEnergy?: number | null;
  /** @format double */
  currentEnergy?: number | null;
  /** @format int32 */
  streak?: number | null;
  flameStatus?: FlameStatus;
  wasYesterdayFrozen?: boolean;
  /** @format int32 */
  messageCount?: number;
}

export interface FlameProfileResponse {
  currentStatusType: FlameStatus;
  /** @format int32 */
  currentStreakCount: number;
  /** @format int32 */
  sparkCount: number;
  /** @format int32 */
  flameCount: number;
  /** @format int32 */
  maxFlameCount: number;
  calendarStatuses?: CalendarFlameStatusResponse[] | null;
}

export interface FlameToolbarResponse {
  /** @format double */
  sparkMinEnergy: number;
  /** @format double */
  flameMinEnergy: number;
  /** @format double */
  maxFlameMinEnergy: number;
  weekStatuses: FlameStatus[];
  /** @format int32 */
  currentFreezes: number;
  /** @format int32 */
  maxFreezes: number;
  /** @format int32 */
  daysToFreeze: number;
}

export interface FlameTotalsDto {
  /** @format int32 */
  sparkCount: number;
  /** @format int32 */
  flameCount: number;
  /** @format int32 */
  maxFlameCount: number;
  /** @format int32 */
  frozenCount: number;
}

export interface FsrsProgressPercentDto {
  /** @format int32 */
  fsrsReview: number;
  /** @format int32 */
  fsrsLearning: number;
  /** @format int32 */
  fsrsRelearning: number;
}

export interface FsrsSessionResponse {
  queue: CardFsrsTeachingResponse[];
  allCards: CardResponse[];
}

export interface FutureDueForecastDto {
  /** @format int32 */
  tomorrowCount: number;
  /** @format int32 */
  nextWeekCount: number;
  /** @format int32 */
  nextMonthCount: number;
}

export interface GetFsrsCardsRequest {
  /** @format uuid */
  contentId: string;
}

export interface GetMyNotificationRequest {
  /** @format int32 */
  skip?: number;
  /** @format int32 */
  take?: number;
  unreadOnly?: boolean;
}

export interface GetUserShortListRequest {
  /** @format uuid */
  userId: string;
  sortType?: LessonSortType;
  /** @format int32 */
  limit?: number;
}

export interface GoogleTokenRequest {
  /** @minLength 1 */
  googleToken: string;
}

export interface HourlyActivityDto {
  /** @format int32 */
  hour: number;
  /** @format int32 */
  cardsCount: number;
}

export interface LessonDraftResponse {
  /** @format uuid */
  id: string;
  title: string | null;
  description: string | null;
  topic: string | null;
  fromLanguage: string | null;
  toLanguage: string | null;
  cards: DraftCard[] | null;
  privacy: PrivacyType;
  tags: string[] | null;
}

export interface LessonResponse {
  /** @format uuid */
  id: string;
  /** @format uuid */
  authorId: string;
  /** @minLength 1 */
  topic: string;
  /** @minLength 1 */
  title: string;
  /** @minLength 1 */
  description: string;
  /** @minLength 1 */
  authorName: string;
  /** @minLength 1 */
  authorAvatar: string;
  privacy: PrivacyType;
  teachingMethods: TeachingMethodsType[];
  /** @format date-time */
  createdAt: string;
  tags: string[];
  cards: CardWithProgressResponse[];
  isFavorite: boolean;
  isAuthor: boolean;
  titleGuidResponse?: TitleGuidResponse;
  fromLanguage: string | null;
  toLanguage: string | null;
  lessonImageUrl: string | null;
  /** @format date-time */
  lastRepetitionAt: string | null;
  /** @format date-time */
  fsrsRecommendedTime?: string | null;
  fsrsProgressPercent?: FsrsProgressPercentDto;
  deadlineProgressPercent?: DeadlineProgressPercentDto;
  /** @format date */
  deadlineDate?: string | null;
  isEnergyIgnore?: boolean;
}

export interface LessonsShortListResponse {
  /** @format uuid */
  id: string;
  /** @minLength 1 */
  title: string;
  /** @minLength 1 */
  imageUrl: string;
  /** @minLength 1 */
  topic: string;
  /** @format int32 */
  cardsCount: number;
  /** @format date-time */
  updatedAt: string;
  /** @format date-time */
  openedAt?: string | null;
  /** @format int32 */
  fsrsDueCount: number;
  /** @format int32 */
  fsrsNewCount: number;
  isHavePictures: boolean;
  fsrsProgressPercent?: FsrsProgressPercentDto;
  deadlineProgressPercent?: DeadlineProgressPercentDto;
  /** @format date */
  deadlineDate?: string | null;
}

export interface MostActiveDayDto {
  /** @format date */
  date: string;
  /** @format int32 */
  cardsCount: number;
  /** @format double */
  energySpent: number;
  /** @format int32 */
  studyTimeSeconds: number;
}

export interface MyUserInfoResponse {
  /** @minLength 1 */
  name: string;
  /** @minLength 1 */
  username: string;
  /** @minLength 1 */
  email: string;
  /** @minLength 1 */
  imageUrl: string;
}

export interface NotificationResponse {
  /** @format int64 */
  id?: number;
  type?: NotificationType;
  payload?: any;
  isRead?: boolean;
  /** @format date-time */
  createdAt?: string;
}

export interface PaginationRequest {
  /** @format int32 */
  skip?: number;
  /** @format int32 */
  take?: number;
}

export interface PrivacySettingsResponse {
  password?: string | null;
  userAccess?: UsersAcessesResponse[] | null;
}

export interface ProfileUserInfoResponse {
  /** @format uuid */
  id: string;
  /** @minLength 1 */
  name: string;
  /** @minLength 1 */
  username: string;
  /** @minLength 1 */
  imageUrl: string;
}

export interface QuizletExportRequest {
  /** @minLength 1 */
  quizletPath: string;
}

export interface SearchAddableCollectionsRequest {
  /** @format int32 */
  skip?: number;
  /** @format int32 */
  take?: number;
  sortType?: LessonSortType;
  text?: string | null;
  interactedOnly?: boolean;
  /** @format uuid */
  targetCollectionId: string;
  sourceType: AddableCollectionSourceType;
}

export interface SearchAddableLessonRequest {
  /** @format int32 */
  skip?: number;
  /** @format int32 */
  take?: number;
  sortType?: LessonSortType;
  text?: string | null;
  interactedOnly?: boolean;
  /** @format uuid */
  targetCollectionId: string;
}

export interface SearchRequest {
  /** @format int32 */
  skip?: number;
  /** @format int32 */
  take?: number;
  sortType?: LessonSortType;
  text?: string | null;
  interactedOnly?: boolean;
}

export interface SearchShortCollectionResponse {
  /** @format uuid */
  id: string;
  /** @minLength 1 */
  title: string;
  /** @format int32 */
  lessonCount: number;
  /** @format int32 */
  collectionCount: number;
  isAdded: boolean;
  imageUrl?: string | null;
}

export interface SearchTagsRequest {
  text?: string | null;
  /** @format int32 */
  limit?: number;
}

export interface SearchTopicRequest {
  text?: string | null;
  /** @format int32 */
  limit?: number;
}

export interface SearchWithLessonOrCollectionRequest {
  /** @format int32 */
  skip?: number;
  /** @format int32 */
  take?: number;
  sortType?: LessonSortType;
  text?: string | null;
  interactedOnly?: boolean;
  /** @format uuid */
  lessonOrCollectionId?: string | null;
  /** @format uuid */
  subscribeCollectionId?: string | null;
  /** @format uuid */
  moveCollectionId?: string | null;
}

export interface SetPrivacyCollectionRequest {
  /** @format uuid */
  collectionId: string;
  privacyType: PrivacyType;
  /**
   * @minLength 1
   * @maxLength 16
   */
  password?: string | null;
  usersIds?: string[] | null;
}

export interface ShortCollectionResponse {
  /** @format uuid */
  id: string;
  /** @minLength 1 */
  title: string;
  imageUrl?: string | null;
  /** @format int32 */
  lessonCount: number;
  /** @format int32 */
  collectionCount: number;
  /** @format int32 */
  cardCount: number;
  /** @format date-time */
  updatedAt: string;
  /** @format date-time */
  openedAt?: string | null;
  /** @format int32 */
  fsrsDueCount: number;
  /** @format int32 */
  fsrsNewCount: number;
  isSubscribe: boolean;
  isAuthor?: boolean;
  privacyType?: PrivacyType;
  fsrsProgressPercent?: FsrsProgressPercentDto;
}

export interface ShortUserInfoResponse {
  /** @minLength 1 */
  id: string;
  /** @minLength 1 */
  name: string;
  /** @minLength 1 */
  pictureUrl: string;
  username?: string | null;
}

export interface StatisticsActivityResponse {
  cardsHistory: DailyCardsBarDto[];
  energyHistory: DailyEnergyPointDto[];
  studyTimeHistory: DailyStudyTimePointDto[];
  retentionHistory: DailyRetentionPointDto[];
  isMonthlyGrouped: boolean;
}

export interface StatisticsOverviewResponse {
  /** @format int32 */
  viewedLessonsCount: number;
  /** @format int32 */
  createdLessonsCount: number;
  /** @format int32 */
  interactedCardsCount: number;
  /** @format int32 */
  learnedCardsCount: number;
  /** @format int32 */
  totalFsrsSessionsCount: number;
  /** @format double */
  totalEnergySpent: number;
  /** @format int32 */
  longestStreak: number;
  /** @format int32 */
  activeDaysCount: number;
  cardsProgress: CardsProgressDistributionDto;
  futureDue: FutureDueForecastDto;
  flameTotals: FlameTotalsDto;
  /** @format double */
  retentionRate: number;
  weekdayActivity: WeekdayActivityDto[];
  hourlyActivity: HourlyActivityDto[];
  mostActiveDay?: MostActiveDayDto;
  topLessons: TopLessonStatisticDto[];
}

export interface TagResponse {
  /** @minLength 1 */
  text: string;
}

export interface TagSearchResponse {
  /** @format int64 */
  id: number;
  /** @minLength 1 */
  text: string;
  /** @format int32 */
  usesTotal: number;
}

export interface TitleGuidResponse {
  /** @minLength 1 */
  title: string;
  /** @format uuid */
  guid: string;
}

export interface TopLessonStatisticDto {
  /** @format uuid */
  lessonPublicId: string;
  /** @minLength 1 */
  title: string;
  /** @format double */
  totalEnergySpent: number;
  /** @format int32 */
  totalSessionsCount: number;
}

export interface TopicResponse {
  /** @minLength 1 */
  text: string;
}

export interface TopicSearchResponse {
  /** @format int32 */
  id: number;
  /** @minLength 1 */
  text: string;
  /** @format int32 */
  usesTotal: number;
}

export interface TranslatePhraseRequest {
  /** @minLength 1 */
  phrase: string;
  /**
   * @minLength 1
   * @maxLength 2
   */
  fromLanguage: string;
  /**
   * @minLength 1
   * @maxLength 2
   */
  toLanguage: string;
}

export interface TranslatePhrasesListRequest {
  phrases: string[];
  /**
   * @minLength 1
   * @maxLength 2
   */
  fromLanguage: string;
  /**
   * @minLength 1
   * @maxLength 2
   */
  toLanguage: string;
}

export interface UnclockAchievementRequest {
  code: AchievementCodeType;
}

export interface UpdateCardStatisticsRequest {
  /** @format int64 */
  cardId: number;
  isCorrect: boolean;
  /** @format double */
  durationMs: number;
  teachingMethod: TeachingMethodsType;
  /** @format int32 */
  mistakesCount?: number | null;
  userAnswer?: string | null;
  cardSide?: CardSideType;
}

export interface UpdateCollectionInformationRequest {
  /** @format uuid */
  collectionId: string;
  title?: string | null;
  description?: string | null;
  privacy?: PrivacyType;
  /**
   * @minLength 1
   * @maxLength 16
   */
  password?: string | null;
  usersIds?: string[] | null;
}

export interface UpdateCollectionItemRequest {
  /** @format uuid */
  collectionId?: string;
  lessonIds?: string[] | null;
  collectionIds?: string[] | null;
}

export interface UpdateFavoriteRequest {
  /** @format uuid */
  materialId: string;
  isFavorite: boolean;
}

export interface UpdateLessonPasswordRequest {
  /**
   * @minLength 1
   * @maxLength 16
   */
  password: string;
}

export interface UpdateLessonRequest {
  /**
   * @minLength 1
   * @maxLength 200
   */
  title: string;
  /** @maxLength 500 */
  description?: string | null;
  /** @minLength 1 */
  topic: string;
  privacy?: PrivacyType;
  fromLanguage?: string | null;
  toLanguage?: string | null;
  /** @maxItems 300 */
  cards: CardRequest[];
  /** @maxItems 5 */
  tags?: string[] | null;
  /** @format uri */
  imageUrl?: string | null;
  /** @maxLength 16 */
  password?: string | null;
  accessUsers?: string[] | null;
  /** @format uuid */
  fromLessonId: string;
}

export interface UpdateNameRequest {
  /**
   * @minLength 2
   * @maxLength 50
   */
  name: string;
}

export interface UpdateUserAccessRequest {
  userIds?: string[] | null;
}

export interface UpdateUserLessonSettingsRequest {
  /** @format uuid */
  lessonId: string;
  /** @format date */
  deadline?: string | null;
  isEnergyIgnore?: boolean | null;
}

export interface UpdateUserSettingsRequest {
  /** @format double */
  dailyEnergy?: number | null;
  isEnergyIgnoredAlways?: boolean | null;
  isEnergyIgnoredToday?: boolean | null;
  isShowNextSessionTime?: boolean | null;
}

export interface UpdateUsernameRequest {
  /**
   * @minLength 2
   * @maxLength 50
   */
  username: string;
}

export interface UploadImageRequest {
  /** @minLength 1 */
  key: string;
  /** @minLength 1 */
  name: string;
  /** @format binary */
  file: File;
}

export interface UploadImageResponse {
  /** @minLength 1 */
  key: string;
  /** @minLength 1 */
  url: string;
}

export interface UserAchievementResponse {
  code: AchievementCodeType;
  category: AchievementCategoryType;
  isSecret: boolean;
  isUnlocked: boolean;
  /** @format int32 */
  currentProgress: number;
  /** @format int32 */
  unlockedLevel: number;
  /** @format int32 */
  maxLevel: number;
  /** @format int32 */
  nextThreshold: number;
  thresholds: number[];
  /** @format date-time */
  lastUnlockedAt: string;
}

export interface UserSettingsResponse {
  /** @format double */
  dailyEnergy: number;
  /** @format double */
  currentEnergy: number;
  isEnergyIgnoredAlways: boolean;
  isEnergyIgnoredToday: boolean;
  isShowNextSessionTime: boolean;
}

export interface UsersAcessesResponse {
  /** @minLength 1 */
  userId: string;
  /** @minLength 1 */
  name: string;
  /** @minLength 1 */
  username: string;
  /** @minLength 1 */
  pictureUrl: string;
  /** @format date-time */
  addedAt?: string | null;
}

export interface WeekdayActivityDto {
  /** @format int32 */
  dayOfWeek: number;
  /** @format int32 */
  cardsCount: number;
  /** @format double */
  energySpent: number;
}
