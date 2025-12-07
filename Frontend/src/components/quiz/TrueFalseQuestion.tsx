import { cn } from "@/lib/utils";

interface TrueFalseQuestionProps {
    questionText: string;
    selectedValue: boolean | null;
    onSelect: (value: boolean) => void;
    disabled?: boolean;
    showFeedback?: boolean;
    correctAnswer?: boolean;
}

export function TrueFalseQuestion({
    questionText,
    selectedValue,
    onSelect,
    disabled = false,
    showFeedback = false,
    correctAnswer,
}: TrueFalseQuestionProps) {
    const isCorrect = selectedValue === correctAnswer;

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-medium">{questionText}</h3>

            <div className="grid grid-cols-2 gap-4">
                {/* True Button */}
                <button
                    onClick={() => onSelect(true)}
                    disabled={disabled}
                    className={cn(
                        "p-6 rounded-lg border-2 transition-all text-center font-semibold text-lg",
                        selectedValue === true && !showFeedback && "border-blue-500 bg-blue-50",
                        showFeedback && correctAnswer === true && "border-green-500 bg-green-50",
                        showFeedback && selectedValue === true && correctAnswer !== true && "border-red-500 bg-red-50",
                        !selectedValue && !showFeedback && "border-gray-300 hover:border-gray-400",
                        disabled && "opacity-50 cursor-not-allowed"
                    )}
                >
                    ✓ True
                </button>

                {/* False Button */}
                <button
                    onClick={() => onSelect(false)}
                    disabled={disabled}
                    className={cn(
                        "p-6 rounded-lg border-2 transition-all text-center font-semibold text-lg",
                        selectedValue === false && !showFeedback && "border-blue-500 bg-blue-50",
                        showFeedback && correctAnswer === false && "border-green-500 bg-green-50",
                        showFeedback && selectedValue === false && correctAnswer !== false && "border-red-500 bg-red-50",
                        selectedValue === null && !showFeedback && "border-gray-300 hover:border-gray-400",
                        disabled && "opacity-50 cursor-not-allowed"
                    )}
                >
                    ✗ False
                </button>
            </div>

            {showFeedback && (
                <p className={cn(
                    "text-sm font-medium",
                    isCorrect ? "text-green-600" : "text-red-600"
                )}>
                    {isCorrect ? "✓ Correct!" : "✗ Incorrect"}
                </p>
            )}
        </div>
    );
}
