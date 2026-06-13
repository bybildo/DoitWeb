import type addLessonRequest from "@domain/dtos/requests/addLessonRequest";
import Lesson from "@domain/models/Lesson";
import LessonOnList from "@domain/models/LessonOnList";

export class AddLessonManager {
    async saveLesson(lessonRequest: addLessonRequest): Promise<void> {
        await localStorage.setItem("lesson_" + lessonRequest.title, JSON.stringify(lessonRequest));
    }
    
    async loadLesson(): Promise<Lesson[]> {
        const keys = await Object.keys(localStorage).filter(key => key.startsWith('lesson_'))
        return keys.map(key => JSON.parse(localStorage.getItem(key) || ''));
    }

    async loadLessonsList(): Promise<LessonOnList[]> {
        const Lessons : LessonOnList[] = [];
        Lessons.push(new LessonOnList("1", "Lesson", "My first lesson", "Language", 10, 50, new Date()));
        Lessons.push(new LessonOnList("1", "Lesson", "My first lesson", "Language", 10, 50, new Date()));
        Lessons.push(new LessonOnList("1", "Lesson", "My first lesson", "Language", 10, 50, new Date()));
        Lessons.push(new LessonOnList("1", "Lesson", "My first lesson", "Language", 10, 50, new Date()));

        return Lessons;
    }
}