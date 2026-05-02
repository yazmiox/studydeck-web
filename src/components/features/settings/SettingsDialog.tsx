import { Download, Info, Moon, Sun, Upload } from "lucide-react";
import { APP_CONFIG } from "../../../constants";
import { useAppContext } from "../../../context/AppContext";
import { useConfirm } from "../../../hooks/useConfirm";
import { Button } from "../../ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../../ui/dialog";
import { generateId } from "../../../lib/utils";

interface SettingsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
    const { state, dispatch } = useAppContext();
    const { confirm, ConfirmDialog } = useConfirm();

    const handleExport = async () => {
        const dataStr = JSON.stringify(state, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${APP_CONFIG.name} - Full Backup.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = async (e) => {
                const jsonData = e.target?.result as string;
                if (jsonData) {
                    try {
                        const parsed = JSON.parse(jsonData);

                        // Case 1: Full Backup (contains 'courses' array)
                        if (parsed.courses && Array.isArray(parsed.courses)) {
                            if (await confirm("This will overwrite your current data with the full backup. Proceed?", "Import Full Backup")) {
                                dispatch({ type: 'LOAD_STATE', payload: parsed });
                            }
                        }
                        // Case 2: Single Course (contains 'name' and 'lectures' array)
                        else if (parsed.name && Array.isArray(parsed.lectures)) {
                            if (await confirm(`Found course "${parsed.name}". Add it to your current courses?`, "Import Course")) {
                                const newCourse = {
                                    ...parsed,
                                    id: generateId() // Assign new unique ID to avoid duplicates
                                };
                                dispatch({ type: 'ADD_COURSE', payload: newCourse });
                            }
                        }
                        else {
                            await confirm(`Invalid file format. This doesn't seem to be a ${APP_CONFIG.name} backup or a course export.`, "Invalid File");
                        }
                    } catch (err) {
                        await confirm("Failed to parse JSON file. It might be corrupted.", "Import Error");
                    }
                }
            };
            reader.readAsText(file);
        };
        input.click();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Settings</DialogTitle>
                </DialogHeader>
                <div className="space-y-6 pt-4">
                    <div className="space-y-4">
                        <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Appearance</h4>
                        <div className="flex items-center justify-between">
                            <span className="text-sm">Dark Mode</span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => dispatch({ type: 'SET_DARK_MODE', payload: !state.isDarkMode })}
                            >
                                {state.isDarkMode ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
                                {state.isDarkMode ? 'Light' : 'Dark'}
                            </Button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Data</h4>
                        <div className="flex flex-col gap-2">
                            <Button variant="outline" className="justify-start" onClick={handleExport}>
                                <Upload className="w-4 h-4 mr-2" /> Export All Data
                            </Button>
                            <Button variant="outline" className="justify-start" onClick={handleImport}>
                                <Download className="w-4 h-4 mr-2" /> Import Data
                            </Button>
                            <p className="text-xs text-muted-foreground mt-1">Importing will overwrite your current progress.</p>
                        </div>
                    </div>

                    <div className="pt-2 border-t">
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                            <Info className="w-4 h-4" />
                            <span>{APP_CONFIG.name} v{APP_CONFIG.version} (Web)</span>
                        </div>
                    </div>
                </div>
            </DialogContent>
            {ConfirmDialog}
        </Dialog>
    );
}
