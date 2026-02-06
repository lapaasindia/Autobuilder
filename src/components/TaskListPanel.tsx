import { TaskList } from "../types/questionnaire";

interface TaskListPanelProps {
    taskList: TaskList;
    onTaskClick?: (taskId: string, subtaskId?: string) => void;
}

const TaskListPanel = ({ taskList, onTaskClick }: TaskListPanelProps) => {
    const getStatusIcon = (status: string) => {
        switch (status) {
            case "complete":
                return (
                    <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                );
            case "in_progress":
                return (
                    <div className="w-5 h-5 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                );
            case "failed":
                return (
                    <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                );
            default:
                return <div className="w-5 h-5 rounded-full border-2 border-gray-500" />;
        }
    };

    const completedTasks = taskList.tasks.filter(t => t.status === "complete").length;
    const totalTasks = taskList.tasks.length;
    const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    return (
        <div className="h-full flex flex-col bg-[#0f0f0f]">
            {/* Header */}
            <div className="px-6 py-6 border-b border-white/5 bg-white/[0.02]">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-white tracking-tight">Build Plan</h3>
                    <span className="text-xs font-bold text-gray-500 bg-white/5 px-2 py-1 rounded-md">
                        {completedTasks}/{totalTasks} DONE
                    </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden shadow-inner">
                    <div
                        className={`h-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all duration-1000 ease-out shadow-[0_0_12px_rgba(139,92,246,0.3)]`}
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>

            {/* Task List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {taskList.tasks.map((task, taskIndex) => (
                    <div key={task.id} className="space-y-2">
                        {/* Task Header */}
                        <div
                            className={`flex items-center gap-4 p-4 rounded-2xl transition-all cursor-pointer border ${task.status === "in_progress"
                                ? "bg-violet-500/10 border-violet-500/30 shadow-lg shadow-violet-500/5"
                                : "bg-white/5 border-transparent hover:border-white/10 hover:bg-white/[0.08]"
                                }`}
                            onClick={() => onTaskClick?.(task.id)}
                        >
                            <div className="flex-shrink-0">
                                {getStatusIcon(task.status)}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className={`font-bold text-sm truncate ${task.status === "complete" ? "text-gray-400 line-through" : "text-white"
                                    }`}>
                                    {taskIndex + 1}. {task.title}
                                </div>
                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">
                                    {task.subtasks.filter(s => s.status === "complete").length}/{task.subtasks.length} SUBTASKS
                                </div>
                            </div>

                            <svg
                                className={`w-4 h-4 text-gray-600 transition-transform ${task.status === "in_progress" ? "rotate-90" : ""
                                    }`}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>

                        {/* Subtasks - Show if in progress or complete */}
                        {(task.status === "in_progress" || task.status === "complete") && (
                            <div className="ml-8 space-y-1.5">
                                {task.subtasks.map((subtask) => (
                                    <div
                                        key={subtask.id}
                                        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${subtask.status === "in_progress"
                                            ? "bg-blue-500/10"
                                            : "hover:bg-[#1a1a1a]"
                                            }`}
                                        onClick={() => onTaskClick?.(task.id, subtask.id)}
                                    >
                                        {getStatusIcon(subtask.status)}
                                        <span className={`text-sm ${subtask.status === "complete" ? "text-gray-500 line-through" : "text-gray-300"
                                            }`}>
                                            {subtask.title}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Footer - Current Action */}
            {taskList.currentTask && (
                <div className="px-6 py-4 border-t border-white/5 bg-white/[0.01]">
                    <div className="flex items-center gap-3">
                        <div className="relative flex-shrink-0">
                            <div className="w-2.5 h-2.5 rounded-full bg-violet-500 animate-ping absolute inset-0" />
                            <div className="w-2.5 h-2.5 rounded-full bg-violet-500 relative" />
                        </div>
                        <span className="text-xs font-medium text-gray-500">
                            CURRENTLY <span className="text-white font-bold ml-1">{taskList.currentTask}</span>
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TaskListPanel;
