import type { ReactNode } from "react";
import Ghost, { type GhostMood } from "@/components/Ghost";

// Puff with a speech bubble. The bubble's tail points back at Puff.
export default function PuffSays({
  children,
  mood = "calm",
  size = 64,
  side = "right",
  className = "",
  bubbleClassName = "",
}: {
  children: ReactNode;
  mood?: GhostMood;
  size?: number;
  side?: "left" | "right" | "above";
  className?: string;
  bubbleClassName?: string;
}) {
  const bubble = (
    <p
      className={
        "relative rounded-2xl bg-white px-4 py-3 text-[15px] font-medium leading-snug text-night shadow-[0_0_32px_rgba(255,255,255,0.18)] sm:text-base " +
        (side === "right" ? "rounded-bl-md " : side === "left" ? "rounded-br-md " : "rounded-bl-md ") +
        bubbleClassName
      }
    >
      {children}
    </p>
  );
  if (side === "above") {
    return (
      <div className={"flex flex-col items-start gap-3 " + className}>
        {bubble}
        <Ghost mood={mood} size={size} className="ml-2" lean />
      </div>
    );
  }
  return (
    <div className={"flex items-end gap-3 " + className}>
      {side === "right" ? (
        <>
          <Ghost mood={mood} size={size} lean />
          {bubble}
        </>
      ) : (
        <>
          {bubble}
          <Ghost mood={mood} size={size} lean />
        </>
      )}
    </div>
  );
}
