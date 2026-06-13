"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: number;
  unit?: string;
  icon: LucideIcon;
  trend?: number;
  trendLabel?: string;
  colorClass?: string;
  decimals?: number;
  delay?: number;
}

export function KPICard({
  title,
  value,
  unit = "",
  icon: Icon,
  trend,
  trendLabel,
  colorClass = "text-emerald-500",
  decimals = 0,
  delay = 0,
}: KPICardProps) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) =>
    latest.toLocaleString("fr-FR", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );

  useEffect(() => {
    const controls = animate(count, value, { duration: 1.5, delay, ease: "easeOut" });
    return controls.stop;
  }, [value, count, delay]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
    >
      <Card className="relative overflow-hidden group cursor-pointer">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className={cn("p-2 rounded-lg bg-muted", colorClass)}>
              <Icon className="w-5 h-5" />
            </div>
            {trend !== undefined && (
              <div
                className={cn(
                  "text-xs font-medium px-2 py-1 rounded-full",
                  trend >= 0
                    ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-950"
                    : "text-rose-600 bg-rose-50 dark:bg-rose-950"
                )}
              >
                {trend >= 0 ? "+" : ""}
                {trend}%
              </div>
            )}
          </div>

          <p className="text-sm text-muted-foreground mb-1">{title}</p>
          <div className="flex items-baseline gap-1">
            <motion.span className="text-3xl font-bold tracking-tight">{rounded}</motion.span>
            {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
          </div>

          {trendLabel && <p className="text-xs text-muted-foreground mt-2">{trendLabel}</p>}
        </CardContent>
      </Card>
    </motion.div>
  );
}