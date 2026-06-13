"use client";

/**
 * Graphique en barres horizontales : tonnage par région.
 */

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import type { RepartitionRegion } from "@/lib/types";

interface RegionChartProps {
  data: RepartitionRegion[];
}

interface TooltipPayloadEntry {
  name?: string;
  value?: number;
  color?: string;
  payload?: RepartitionRegion;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadEntry[];
}

const COLORS = [
  "#10b981", "#3b82f6", "#8b5cf6", "#f59e0b",
  "#ef4444", "#06b6d4", "#ec4899", "#84cc16",
];

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;
  const entry = payload[0];

  return (
    <div className="rounded-lg border bg-card px-3 py-2 shadow-md">
      <p className="text-xs font-medium mb-1">{entry.payload?.region}</p>
      <p className="text-sm font-bold">
        {entry.value?.toLocaleString("fr-FR")} tonnes
      </p>
      <p className="text-xs text-muted-foreground">
        {entry.payload?.pourcentage}% du total
      </p>
    </div>
  );
}

export function RegionChart({ data }: RegionChartProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.6 }}
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Tonnage par région</CardTitle>
          <p className="text-sm text-muted-foreground">
            Répartition géographique des flux traités
          </p>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                type="number"
                className="text-xs"
                tick={{ fill: "currentColor" }}
                tickFormatter={(value) => `${value}t`}
              />
              <YAxis
                type="category"
                dataKey="region"
                className="text-xs"
                tick={{ fill: "currentColor" }}
                width={130}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "transparent" }} />
              <Bar dataKey="tonnage" radius={[0, 8, 8, 0]}>
                {data.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  );
}