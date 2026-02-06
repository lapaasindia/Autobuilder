import { useState, useEffect } from "react";
import { useChatStore } from "../stores/chatStore";

const QuestionnaireModal = () => {
    const {
        buildPhase,
        aiQuestions,
        currentQuestionIndex,
        questionRound,
        answerQuestion,
        skipQuestions,
        isGenerating,
    } = useChatStore();

    const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

    useEffect(() => {
        // Reset selection when question changes
        setSelectedOptions([]);
    }, [currentQuestionIndex]);

    // Only show during questionnaire phase or analyzing
    if (buildPhase !== "questionnaire" && buildPhase !== "analyzing" && buildPhase !== "analyzing_responses") {
        return null;
    }

    // Show loading while AI generates questions
    if (buildPhase === "analyzing" || buildPhase === "analyzing_responses" || isGenerating) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
                <div className="relative bg-[#1a1a1a] rounded-[32px] p-10 border border-white/5 shadow-2xl overflow-hidden min-w-[320px]">
                    {/* Background glow for loader */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-violet-600/20 blur-[64px]" />

                    <div className="flex flex-col items-center gap-6 relative z-10">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-white/5 rounded-full" />
                            <div className="w-16 h-16 border-4 border-t-violet-500 border-r-fuchsia-500 border-b-transparent border-l-transparent rounded-full animate-spin absolute inset-0" />
                        </div>
                        <div className="text-center">
                            <h3 className="text-white font-bold text-lg tracking-tight">
                                {buildPhase === "analyzing_responses" ? "Reviewing Answers" : (questionRound > 1 ? "Deepening Context" : "Analyzing Intent")}
                            </h3>
                            <p className="text-gray-500 text-sm mt-1.5 font-medium">
                                {buildPhase === "analyzing_responses" ? "Checking if we need more details..." : (questionRound > 1 ? "Generating follow-up questions" : "Generating relevant questions")}
                            </p>
                            <button
                                onClick={skipQuestions}
                                className="mt-8 px-5 py-2.5 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border border-white/5 shadow-lg active:scale-95"
                            >
                                Skip & Proceed to Branding
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const currentQuestion = aiQuestions[currentQuestionIndex];

    if (!currentQuestion) {
        return null;
    }

    const progress = ((currentQuestionIndex + 1) / aiQuestions.length) * 100;


    const handleOptionSelect = (optionId: string) => {
        if (currentQuestion.type === "multi" || currentQuestion.allowMultiple) {
            setSelectedOptions(prev =>
                prev.includes(optionId)
                    ? prev.filter(id => id !== optionId)
                    : [...prev, optionId]
            );
        } else {
            // Single select - immediately move to next
            answerQuestion(currentQuestion.id, [optionId]);
        }
    };

    const handleConfirm = () => {
        if (selectedOptions.length > 0) {
            answerQuestion(currentQuestion.id, selectedOptions);
        }
    };

    const isMulti = currentQuestion.type === "multi" || currentQuestion.allowMultiple;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

            {/* Modal */}
            <div className="relative w-full max-w-xl mx-4 bg-[#1a1a1a] rounded-2xl shadow-2xl border border-[#333] overflow-hidden animate-fade-in">
                {/* Header */}
                <div className="px-10 py-8 border-b border-white/5 bg-white/5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                                <span className="text-violet-400 text-lg">💡</span>
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-white leading-tight">
                                    {questionRound > 1 ? "Follow-up Questions" : "Initial Analysis"}
                                </h2>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs text-gray-500 font-medium">
                                        Question {currentQuestionIndex + 1} of {aiQuestions.length}
                                    </span>
                                    {questionRound > 1 && (
                                        <>
                                            <span className="w-1 h-1 rounded-full bg-gray-600" />
                                            <span className="px-2 py-0.5 bg-violet-500/10 text-violet-400 text-[10px] uppercase font-bold tracking-wider rounded-md">
                                                Round {questionRound}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-all duration-700 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Question Content */}
                <div className="px-10 py-10">
                    <h3 className="text-2xl font-bold text-white mb-2 tracking-tight leading-snug">
                        {currentQuestion.question || currentQuestion.title}
                    </h3>
                    {isMulti && (
                        <p className="text-sm text-gray-400 mb-6">Select all that apply</p>
                    )}

                    {/* Options */}
                    <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                        {currentQuestion.options?.map((option) => {
                            const isSelected = selectedOptions.includes(option.id);
                            return (
                                <button
                                    key={option.id}
                                    onClick={() => handleOptionSelect(option.id)}
                                    className={`w-full flex items-start gap-5 p-5 rounded-2xl border transition-all text-left group ${isMulti && isSelected
                                        ? "border-violet-500/50 bg-violet-500/10"
                                        : "border-white/5 bg-white/5 hover:border-violet-500/30 hover:bg-violet-500/5"
                                        }`}
                                >
                                    {/* Indicator (Radio or Checkbox style) */}
                                    <div className={`w-6 h-6 mt-0.5 rounded-${isMulti ? "md" : "full"} border-2 flex items-center justify-center flex-shrink-0 transition-all ${isMulti && isSelected
                                        ? "border-violet-500 bg-violet-500"
                                        : "border-white/[0.15] group-hover:border-violet-500/50"
                                        }`}>
                                        {isMulti && isSelected && (
                                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                        {!isMulti && (
                                            <div className="w-3 h-3 rounded-full bg-transparent group-hover:bg-violet-500 transition-all scale-50 opacity-0 group-hover:scale-100 group-hover:opacity-100" />
                                        )}
                                    </div>

                                    <div className="flex-1">
                                        <div className={`text-lg font-semibold transition-colors ${isMulti && isSelected ? "text-violet-200" : "text-white group-hover:text-violet-300"
                                            }`}>
                                            {option.label}
                                        </div>
                                        {option.description && (
                                            <div className="text-base text-gray-500 mt-1 leading-relaxed group-hover:text-gray-400 transition-colors">
                                                {option.description}
                                            </div>
                                        )}
                                    </div>

                                    {/* Arrow on hover (only for single select) */}
                                    {!isMulti && (
                                        <svg
                                            className="w-5 h-5 text-white/20 group-hover:text-violet-400 group-hover:translate-x-1 transition-all mt-1"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                                        </svg>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-10 py-6 pb-12 border-t border-white/5 bg-white/[0.01]">
                    <button
                        onClick={skipQuestions}
                        className="px-5 py-2 text-white/60 hover:text-white hover:bg-white/5 rounded-xl transition-all text-[10px] font-bold uppercase tracking-widest ml-1 mb-2"
                    >
                        Skip to build plan
                    </button>

                    {isMulti ? (
                        <button
                            onClick={handleConfirm}
                            disabled={selectedOptions.length === 0}
                            className={`px-8 py-3 rounded-xl text-sm font-bold transition-all ${selectedOptions.length > 0
                                ? "bg-violet-600 hover:bg-violet-500 text-white shadow-lg hover:shadow-violet-600/25 active:scale-95"
                                : "bg-white/5 text-white/20 cursor-not-allowed"
                                }`}
                        >
                            Confirm Selection
                        </button>
                    ) : (
                        <div className="text-[10px] text-white/60 font-bold uppercase tracking-widest mr-1 mb-2">
                            Click an option to proceed
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default QuestionnaireModal;
