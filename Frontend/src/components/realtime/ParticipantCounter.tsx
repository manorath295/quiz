import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface ParticipantCounterProps {
    sessionId: string;
    socket: any; // Socket.IO client instance
    className?: string;
}

export function ParticipantCounter({
    sessionId,
    socket,
    className,
}: ParticipantCounterProps) {
    const [count, setCount] = useState(0);
    const [recentChange, setRecentChange] = useState<"increase" | "decrease" | null>(null);

    useEffect(() => {
        if (!socket) return;

        // Listen for participant events
        const handleParticipantJoined = (data: { sessionId: string; count: number }) => {
            if (data.sessionId === sessionId) {
                setCount(data.count);
                setRecentChange("increase");
                setTimeout(() => setRecentChange(null), 1000);
            }
        };

        const handleParticipantLeft = (data: { sessionId: string; count: number }) => {
            if (data.sessionId === sessionId) {
                setCount(data.count);
                setRecentChange("decrease");
                setTimeout(() => setRecentChange(null), 1000);
            }
        };

        socket.on("participant_joined", handleParticipantJoined);
        socket.on("participant_left", handleParticipantLeft);

        return () => {
            socket.off("participant_joined", handleParticipantJoined);
            socket.off("participant_left", handleParticipantLeft);
        };
    }, [socket, sessionId]);

    return (
        <motion.div
            className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg border bg-white shadow-sm",
                recentChange === "increase" && "border-green-500",
                recentChange === "decrease" && "border-red-500",
                className
            )}
            animate={
                recentChange
                    ? { scale: [1, 1.1, 1], borderColor: recentChange === "increase" ? "#22c55e" : "#ef4444" }
                    : {}
            }
            transition={{ duration: 0.3 }}
        >
            <Users className="w-5 h-5 text-slate-600" />
            <div className="flex items-baseline gap-1">
                <AnimatePresence mode="popLayout">
                    <motion.span
                        key={count}
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 20, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className="text-2xl font-bold text-slate-900"
                    >
                        {count}
                    </motion.span>
                </AnimatePresence>
                <span className="text-sm text-slate-600">
                    {count === 1 ? "participant" : "participants"}
                </span>
            </div>
        </motion.div>
    );
}
