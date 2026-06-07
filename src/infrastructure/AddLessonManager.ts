import type Lesson from "@domain/Lesson";

export class AddLessonManager {
    async save(lesson: Lesson): Promise<void> {
        await localStorage.setItem("lesson_" + lesson.id, JSON.stringify(lesson));
    }
}