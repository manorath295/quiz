import { useEffect } from "react";

interface ScreenReaderAnnouncerProps {
    message: string;
    priority?: "polite" | "assertive";
}

export function ScreenReaderAnnouncer({
    message,
    priority = "polite",
}: ScreenReaderAnnouncerProps) {
    useEffect(() => {
        const announcer = document.getElementById("screen-reader-announcer");
        if (announcer && message) {
            announcer.textContent = message;
        }
    }, [message]);

    return (
        <div
            id="screen-reader-announcer"
            role="status"
            aria-live={priority}
            aria-atomic="true"
            className="sr-only"
        />
    );
}

// Add this to your global CSS (index.css):
// .sr-only {
//   position: absolute;
//   width: 1px;
//   height: 1px;
//   padding: 0;
//   margin: -1px;
//   overflow: hidden;
//   clip: rect(0, 0, 0, 0);
//   white-space: nowrap;
//   border-width: 0;
// }
