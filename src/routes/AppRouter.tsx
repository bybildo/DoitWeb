import { Navigate, Route, Routes } from "react-router-dom";

import MenuLayout from "@layout/MenuLayout";
import HomeCapLayout from "@layout/HomeCapLayout";
import AddLessonCapLayout from "@layout/AddLassonCapLayout";
import HomePage from "@pages/HomePage";
import AchievementPage from "@pages/AchievementPage";
import FolderPage from "@pages/FolderPage";
import MyLessonsPage from "@pages/MyLessonsPage";
import AddLessonPage from "@pages/AddLessonPage";
import InformationLayout from "@layout/InformationLayout";
import LessonPage from "@pages/LessonPage";
import TeachingMethodsRouter from "./TeachingMethodsRouter";
import { TeachingMethodsProvider } from "@contexts/TeachingMethodsContext";
import MenuSetingPage from "@pages/Settings/MenuSetingPage";
import ProfilePage from "@pages/ProfilePage";
import FSRS from "@pages/TeachingMetods/FSRS";
import { FSRSTeachingMethodsProvider } from "@contexts/FSRSTeachingMethodContext";
import CollectionPage from "@pages/CollectionPage";
import AchievementLayout from "@layout/AchievementLayout";

export default function AppRouter() {
    return (
        <Routes>
            <Route path="/" element={<InformationLayout />} >
                <Route path="/" element={<MenuLayout />}>
                    <Route path="/" element={<AchievementLayout />}>
                        <Route element={<HomeCapLayout />}>
                            <Route index element={<HomePage />} />
                            <Route path="MyLessons" element={<MyLessonsPage />} />
                            <Route path="Folders" element={<FolderPage />} />
                            <Route path="Achievement" element={<AchievementPage />} />
                            <Route path="Settings" element={<MenuSetingPage />} />
                            <Route path="Profile" element={<ProfilePage type="me" />} />
                            <Route path="Profile/:userId" element={<ProfilePage type="other" />} />
                        </Route>
                        <Route element={<AddLessonCapLayout />}>
                            <Route path="AddLesson" element={<AddLessonPage />} />
                            <Route path="EditLesson/:id" element={<AddLessonPage type="lesson" />} />
                            <Route path="Drafts/:id" element={<AddLessonPage type="draft" />} />
                        </Route>
                        <Route path="lessons">
                            <Route path=":id" element={<LessonPage />} />
                            <Route path=":id/FSRS" element={<FSRSTeachingMethodsProvider><FSRS /></FSRSTeachingMethodsProvider>} />
                            <Route path=":id/*" element={<TeachingMethodsProvider><TeachingMethodsRouter /></TeachingMethodsProvider>} />
                        </Route>
                        <Route path="collections">
                            <Route path=":id" element={<CollectionPage />} />
                            <Route path=":id/FSRS" element={<FSRSTeachingMethodsProvider contentType="collection"><FSRS /></FSRSTeachingMethodsProvider>} />
                            <Route path=":id/*" element={<TeachingMethodsProvider contentType="collection"><TeachingMethodsRouter /></TeachingMethodsProvider>} />
                        </Route>
                    </Route>
                </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}