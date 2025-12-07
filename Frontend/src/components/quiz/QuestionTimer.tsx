import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface QuestionTimerProps {
    timeLimit: number; // seconds
    initialTimeRemaining?: number;
    onTimeUp: () => void;
    onTick?: (timeRemaining: number) => void;
    className?: string;
}

export function QuestionTimer({
    timeLimit,
    initialTimeRemaining,
    onTimeUp,
    onTick,
    className,
}: QuestionTimerProps) {
    const [timeRemaining, setTimeRemaining] = useState(initialTimeRemaining ?? timeLimit);
    const [isWarning, setIsWarning] = useState(false);

    useEffect(() => {
        setTimeRemaining(initialTimeRemaining ?? timeLimit);
        setIsWarning(false);
    }, [timeLimit, initialTimeRemaining]);

    useEffect(() => {
        if (timeRemaining <= 0) {
            onTimeUp();
            return;
        }

        const interval = setInterval(() => {
            setTimeRemaining((prev) => {
                const next = prev - 1;

                // Warning at 10 seconds
                if (next <= 10 && next > 0) {
                    setIsWarning(true);
                }

                // Notify parent
                if (onTick) {
                    onTick(next);
                }

                return next;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [timeRemaining, onTimeUp, onTick]);

    const percentage = (timeRemaining / timeLimit) * 100;
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;

    return (
        <div className={cn("space-y-2", className)}>
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Time Remaining</span>
                <span
                    className={cn(
                        "text-lg font-bold tabular-nums",
                        isWarning && "text-red-600 animate-pulse"
                    )}
                >
                    {minutes}:{seconds.toString().padStart(2, "0")}
                </span>
            </div>

            {/* Progress bar */}
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                    className={cn(
                        "h-full transition-all duration-1000 ease-linear",
                        isWarning ? "bg-red-500" : "bg-blue-500"
                    )}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {isWarning && (
                <p className="text-xs text-red-600 font-medium animate-pulse">
                    ⚠️ Hurry up! Time is running out!
                </p>
            )}
        </div>
    );
}
