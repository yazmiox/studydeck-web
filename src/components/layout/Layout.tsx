import { useState } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { TooltipProvider } from "../ui/tooltip";
import { cn } from "@/lib/utils";

interface LayoutProps {
    children: React.ReactNode;
    selectedCourseId: string | null;
    onSelectCourse: (id: string | null) => void;
    onAddCourse: () => void;
    onEditCourse: (id: string) => void;
    onOpenSearch: () => void;
    onOpenSettings: () => void;
}

export function Layout({ 
    children, 
    selectedCourseId, 
    onSelectCourse, 
    onAddCourse,
    onEditCourse,
    onOpenSearch,
    onOpenSettings
}: LayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <TooltipProvider>
            <div className="flex h-screen w-full overflow-hidden bg-background text-foreground relative">
                {/* Mobile Sidebar Overlay */}
                {isSidebarOpen && (
                    <div 
                        className="fixed inset-0 bg-black/50 z-40 md:hidden"
                        onClick={() => setIsSidebarOpen(false)}
                    />
                )}

                {/* Sidebar Container */}
                <div className={cn(
                    "fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:z-auto",
                    isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                )}>
                    <Sidebar 
                        selectedCourseId={selectedCourseId}
                        onSelectCourse={(id) => {
                            onSelectCourse(id);
                            setIsSidebarOpen(false);
                        }}
                        onAddCourse={onAddCourse}
                        onEditCourse={onEditCourse}
                    />
                </div>

                <div className="flex flex-col flex-1 min-w-0">
                    <Header 
                        onOpenSearch={onOpenSearch}
                        onOpenSettings={onOpenSettings}
                        onMenuToggle={() => setIsSidebarOpen(true)}
                    />
                    <main className="flex-1 overflow-auto bg-card relative">
                        {children}
                    </main>
                </div>
            </div>
        </TooltipProvider>
    );
}
