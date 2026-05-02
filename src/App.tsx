import { useState } from "react";
import { CourseDetail } from "./components/features/courses/CourseDetail";
import { CourseDialog } from "./components/features/courses/CourseDialog";
import { Dashboard } from "./components/features/dashboard/Dashboard";
import { ExamDialog } from "./components/features/exams/ExamDialog";
import { SearchCommand } from "./components/features/search/SearchCommand";
import { SettingsDialog } from "./components/features/settings/SettingsDialog";
import { Layout } from "./components/layout/Layout";
import { useAppContext } from "./context/AppContext";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { type Course } from "./types";
import { generateId } from "./lib/utils";

export function App() {
    const { state, dispatch } = useAppContext();
    const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

    // Dialog states
    const [isCourseDialogOpen, setIsCourseDialogOpen] = useState(false);
    const [courseDialogData, setCourseDialogData] = useState<Course | null>(null);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isExamDialogOpen, setIsExamDialogOpen] = useState(false);
    const [examDialogData, setExamDialogData] = useState<any>(null);

    // Keyboard shortcuts
    useKeyboardShortcuts({
        'ctrl+k': () => setIsSearchOpen(true),
        'ctrl+n': () => {
            setCourseDialogData(null);
            setIsCourseDialogOpen(true);
        },
    });

    const selectedCourse = state.courses.find(c => c.id === selectedCourseId);

    const handleOpenAddCourse = () => {
        setCourseDialogData(null);
        setIsCourseDialogOpen(true);
    };

    const handleOpenEditCourse = (courseId: string) => {
        const course = state.courses.find(c => c.id === courseId);
        if (course) {
            setCourseDialogData(course);
            setIsCourseDialogOpen(true);
        }
    };

    const handleSaveCourse = (name: string, code: string) => {
        if (courseDialogData) {
            dispatch({
                type: 'UPDATE_COURSE',
                payload: {
                    courseId: courseDialogData.id,
                    updates: { name, code }
                }
            });
        } else {
            const newCourse: Course = {
                id: generateId(),
                name,
                code,
                lectures: [],
                exams: [],
                order: state.courses.length,
                createdAt: new Date().toISOString()
            };
            dispatch({ type: 'ADD_COURSE', payload: newCourse });
            setSelectedCourseId(newCourse.id);
        }
    };

    return (
        <Layout
            selectedCourseId={selectedCourseId}
            onSelectCourse={setSelectedCourseId}
            onAddCourse={handleOpenAddCourse}
            onEditCourse={handleOpenEditCourse}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
        >
            {selectedCourse ? (
                <CourseDetail course={selectedCourse} />
            ) : (
                <Dashboard
                    onAddCourse={handleOpenAddCourse}
                    onAddExam={() => {
                        setExamDialogData(null);
                        setIsExamDialogOpen(true);
                    }}
                    onEditExam={(exam) => {
                        setExamDialogData(exam);
                        setIsExamDialogOpen(true);
                    }}
                />
            )}

            <CourseDialog
                open={isCourseDialogOpen}
                onOpenChange={setIsCourseDialogOpen}
                onSave={handleSaveCourse}
                initialData={courseDialogData}
            />

            <ExamDialog
                open={isExamDialogOpen}
                onOpenChange={setIsExamDialogOpen}
                initialData={examDialogData}
            />

            <SearchCommand
                open={isSearchOpen}
                onOpenChange={setIsSearchOpen}
                onSelectCourse={setSelectedCourseId}
            />

            <SettingsDialog
                open={isSettingsOpen}
                onOpenChange={setIsSettingsOpen}
            />
        </Layout>
    );
}
