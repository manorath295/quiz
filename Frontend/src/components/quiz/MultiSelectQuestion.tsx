import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface MultiSelectQuestionProps {
    questionText: string;
    options: Array<{ id: string; text: string; isCorrect?: boolean }>;
    selectedIds: string[];
    onToggle: (optionId: string) => void;
    disabled?: boolean;
    showFeedback?: boolean;
}

export function MultiSelectQuestion({
    questionText,
    options,
    selectedIds,
    onToggle,
    disabled = false,
    showFeedback = false,
}: MultiSelectQuestionProps) {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-medium">{questionText}</h3>
            <p className="text-sm text-slate-600">Select all that apply</p>

            <div className="space-y-3">
                {options.map((option) => {
                    const isSelected = selectedIds.includes(option.id);
                    const isCorrectOption = option.isCorrect;

                    return (
                        <div
                            key={option.id}
                            className={cn(
                                "flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer",
                                isSelected && !showFeedback && "border-blue-500 bg-blue-50",
                                showFeedback && isCorrectOption && "border-green-500 bg-green-50",
                                showFeedback && isSelected && !isCorrectOption && "border-red-500 bg-red-50",
                                !isSelected && !showFeedback && "border-gray-300 hover:border-gray-400",
                                disabled && "opacity-50 cursor-not-allowed"
                            )}
                            onClick={() => !disabled && onToggle(option.id)}
                        >
                            <Checkbox
                                id={option.id}
                                checked={isSelected}
                                onCheckedChange={() => !disabled && onToggle(option.id)}
                                disabled={disabled}
                                className="h-5 w-5"
                            />
                            <Label
                                htmlFor={option.id}
                                className="flex-1 cursor-pointer text-base"
                            >
                                {option.text}
                            </Label>
                            {showFeedback && isCorrectOption && (
                                <span className="text-green-600 font-semibold">✓</span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
