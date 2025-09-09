import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  neonGlow?: "blue" | "purple" | "red" | "none";
}

export function GlassCard({ 
  children, 
  className, 
  hover = false, 
  neonGlow = "none" 
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass-card rounded-2xl p-6",
        hover && "transition-all duration-300 hover:transform hover:scale-105",
        neonGlow === "blue" && "neon-glow",
        neonGlow === "purple" && "neon-glow-purple", 
        neonGlow === "red" && "neon-glow-red",
        className
      )}
    >
      {children}
    </div>
  );
}
