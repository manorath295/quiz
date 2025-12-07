import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface ConfettiProps {
    trigger: boolean;
    onComplete?: () => void;
}

export function Confetti({ trigger, onComplete }: ConfettiProps) {
    const [pieces, setPieces] = useState<Array<{ id: number; x: number; color: string; delay: number }>>([]);

    useEffect(() => {
        if (trigger) {
            // Generate 50 confetti pieces
            const newPieces = Array.from({ length: 50 }, (_, i) => ({
                id: i,
                x: Math.random() * 100, // Random horizontal position (%)
                color: ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"][
                    Math.floor(Math.random() * 6)
                ],
                delay: Math.random() * 0.3,
            }));
            setPieces(newPieces);

            // Clear after animation
            setTimeout(() => {
                setPieces([]);
                if (onComplete) onComplete();
            }, 3000);
        }
    }, [trigger, onComplete]);

    if (pieces.length === 0) return null;

    return (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            {pieces.map((piece) => (
                <motion.div
                    key={piece.id}
                    initial={{
                        y: -20,
                        x: `${piece.x}vw`,
                        rotate: 0,
                        opacity: 1,
                    }}
                    animate={{
                        y: "100vh",
                        rotate: 720,
                        opacity: 0,
                    }}
                    transition={{
                        duration: 2 + Math.random(),
                        delay: piece.delay,
                        ease: "easeIn",
                    }}
                    className="absolute w-3 h-3 rounded-sm"
                    style={{ backgroundColor: piece.color }}
                />
            ))}
        </div>
    );
}
