import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { PriceDirection } from "../types";
import { formatCurrency, formatPercent } from "../utils/stockEngine";

interface PriceFlashBadgeProps {
  price: number;
  change?: number;
  changePercent?: number;
  direction?: PriceDirection;
  size?: "sm" | "md" | "lg" | "xl";
  showChange?: boolean;
  showIcon?: boolean;
  className?: string;
  id?: string;
}

export const PriceFlashBadge: React.FC<PriceFlashBadgeProps> = ({
  price,
  change,
  changePercent,
  direction = "flat",
  size = "md",
  showChange = true,
  showIcon = true,
  className = "",
  id,
}) => {
  const [flash, setFlash] = useState<PriceDirection | null>(null);
  const prevPriceRef = useRef<number>(price);

  useEffect(() => {
    if (prevPriceRef.current !== price) {
      const dir: PriceDirection = price > prevPriceRef.current ? "up" : price < prevPriceRef.current ? "down" : "flat";
      if (dir !== "flat") {
        setFlash(dir);
        const timer = setTimeout(() => {
          setFlash(null);
        }, 900);
        prevPriceRef.current = price;
        return () => clearTimeout(timer);
      }
      prevPriceRef.current = price;
    }
  }, [price]);

  const activeDirection = flash || direction;

  const isUp = activeDirection === "up" || (changePercent !== undefined && changePercent > 0);
  const isDown = activeDirection === "down" || (changePercent !== undefined && changePercent < 0);

  // Size styling map
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5 space-x-1",
    md: "text-sm px-2.5 py-1 space-x-1.5",
    lg: "text-base md:text-lg px-3 py-1.5 space-x-2 font-semibold",
    xl: "text-2xl md:text-3xl px-4 py-2 space-x-3 font-bold",
  };

  const iconSizes = {
    sm: 12,
    md: 16,
    lg: 20,
    xl: 26,
  };

  // Base background & flash color styles
  let colorClasses = "bg-slate-800/60 text-slate-200 border-slate-700/50";

  if (isUp) {
    colorClasses = flash === "up"
      ? "bg-emerald-500/30 text-emerald-300 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)] ring-1 ring-emerald-400"
      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30";
  } else if (isDown) {
    colorClasses = flash === "down"
      ? "bg-rose-500/30 text-rose-300 border-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.5)] ring-1 ring-rose-400"
      : "bg-rose-500/10 text-rose-400 border-rose-500/30";
  }

  return (
    <motion.div
      id={id}
      layout
      animate={{
        scale: flash ? [1, 1.06, 1] : 1,
      }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`inline-flex items-center rounded-lg border backdrop-blur-sm transition-colors duration-300 ${sizeClasses[size]} ${colorClasses} ${className}`}
    >
      {/* Price Value */}
      <span className="font-mono tracking-tight">
        {formatCurrency(price, size === "sm" ? 2 : 2)}
      </span>

      {/* Change & Arrow */}
      {showChange && changePercent !== undefined && (
        <div className="inline-flex items-center space-x-0.5 font-medium">
          {showIcon && (
            <AnimatePresence mode="wait">
              <motion.span
                key={isUp ? "up-icon" : isDown ? "down-icon" : "flat-icon"}
                initial={{ y: isUp ? 4 : -4, opacity: 0, scale: 0.8 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: isUp ? -4 : 4, opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                className="inline-block"
              >
                {isUp ? (
                  <TrendingUp size={iconSizes[size]} className="text-emerald-400" />
                ) : isDown ? (
                  <TrendingDown size={iconSizes[size]} className="text-rose-400" />
                ) : (
                  <Minus size={iconSizes[size]} className="text-slate-400" />
                )}
              </motion.span>
            </AnimatePresence>
          )}

          <span className="font-mono text-xs md:text-sm">
            {formatPercent(changePercent)}
          </span>
        </div>
      )}
    </motion.div>
  );
};
