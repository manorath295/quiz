import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnswerFeedbackProps {
    isCorrect: boolean;
    showFeedback: boolean;
    children: React.ReactNode;
    className?: string;
}

export function AnswerFeedback({
    isCorrect,
    showFeedback,
    children,
    className,
}: AnswerFeedbackProps) {
    return (
        <motion.div
            animate={
                showFeedback
                    ? isCorrect
                        ? {
                            backgroundColor: ["#ffffff", "#dcfce7", "#dcfce7"],
                            borderColor: ["#e2e8f0", "#22c55e", "#22c55e"],
                            scale: [1, 1.02, 1],
                        }
                        : {
                            backgroundColor: ["#ffffff", "#fee2e2", "#fee2e2"],
                            borderColor: ["#e2e8f0", "#ef4444", "#ef4444"],
                            x: [0, -10, 10, -10, 10, 0],
                        }
                    : {}
            }
            transition={{
                duration: 0.5,
                ease: "easeOut",
            }}
            className={cn(
                "relative border rounded-lg p-4 cursor-pointer transition-all",
                showFeedback && isCorrect && "bg-green-50 border-green-500",
                showFeedback && !isCorrect && "bg-red-50 border-red-500",
                !showFeedback && "hover:bg-slate-50 hover:border-slate-300",
                className
            )}
        >
            {children}

            {showFeedback && (
                <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                    className={cn(
                        "absolute top-2 right-2 rounded-full p-1",
                        isCorrect ? "bg-green-500" : "bg-red-500"
                    )}
                >
                    {isCorrect ? (
                        <Check className="w-4 h-4 text-white" />
                    ) : (
                        <X className="w-4 h-4 text-white" />
                    )}
                </motion.div>
            )}
        </motion.div>
    );
}
