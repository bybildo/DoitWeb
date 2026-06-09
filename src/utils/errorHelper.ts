import { t } from "i18next";

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

export function getAddLessonError(code: string) {  
  if (!code) return "";
  return t(`AddLesson.Errors.${code}`);
}