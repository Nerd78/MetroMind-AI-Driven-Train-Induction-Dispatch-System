import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getModelMetrics } from "@/lib/api";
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
import { Brain, TrendingUp, Activity, Cpu } from "lucide-react";

const FEATURE_LABELS: Record<string, string> = {
  train_mileage: "Train Mileage",
  route_distance: "Route Distance",
  route_complexity: "Route Complexity",
  time_of_day_encoded: "Time of Day",
  weather_impact: "Weather Impact",
  maintenance_interval: "Maintenance Interval",
  fitness_status_encoded: "Fitness Status",
  job_card_status_encoded: "Job Card Status",
  operational_readiness: "Operational Readiness",
  last_breakdown_days: "Days Since Breakdown",
  average_speed: "Average Speed",
};

const MODEL_META = [
  {
    key: "wear_tear",
    label: "Wear & Tear",
    description: "Predicts mechanical strain on the train per route",
    color: "#f97316",
    gradientFrom: "#f97316",
    gradientTo: "#fb923c",
    icon: Activity,
  },
  {
    key: "cost_efficiency",
    label: "Cost Efficiency",
    description: "Predicts revenue potential and energy cost per assignment",
    color: "#22c55e",
    gradientFrom: "#22c55e",
    gradientTo: "#4ade80",
    icon: TrendingUp,
  },
  {
    key: "operational_risk",
    label: "Operational Risk",
    description: "Predicts breakdown probability based on current train health",
    color: "#ef4444",
    gradientFrom: "#ef4444",
    gradientTo: "#f87171",
    icon: Cpu,
  },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 shadow-xl">
        <p className="text-white text-xs font-medium">{FEATURE_LABELS[label] ?? label}</p>
        <p className="text-blue-400 text-sm font-bold mt-0.5">
          {(payload[0].value * 100).toFixed(1)}% importance
        </p>
      </div>
    );
  }
  return null;
};

interface MLMetricsProps {
  className?: string;
}

export default function MLMetrics({ className }: MLMetricsProps) {
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getModelMetrics();
        setMetrics(data);
      } catch {
        setError("ML service offline — feature importance unavailable.");
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const buildChartData = (importanceMap: Record<string, number>) =>
    Object.entries(importanceMap)
      .map(([key, value]) => ({ name: key, value }))
      .sort((a, b) => b.value - a.value);

  return (
    <div className={`space-y-6 ${className ?? ""}`}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center shadow-lg">
          <Brain className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">AI Engine Insights</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            XGBoost feature importance — what the model is actually learning
          </p>
        </div>
        {!isLoading && !error && (
          <Badge className="ml-auto bg-emerald-100 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-400 dark:border-emerald-700">
            ● Models Active
          </Badge>
        )}
      </div>

      {/* Error / Loading state */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <Card className="border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-800">
          <CardContent className="py-8 text-center">
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            <p className="text-slate-400 text-xs mt-1">
              Ensure the ML service is running on port 8000
            </p>
          </CardContent>
        </Card>
      )}

      {/* Feature Importance Charts */}
      {metrics && !isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {MODEL_META.map((model) => {
            const Icon = model.icon;
            const chartData = buildChartData(
              metrics.feature_importance?.[model.key] ?? {}
            );
            const topFeature = chartData[0];

            return (
              <Card
                key={model.key}
                className="border-0 shadow-md dark:bg-slate-800/60 backdrop-blur rounded-2xl overflow-hidden"
              >
                <CardHeader className="pb-3 pt-5 px-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div
                          className="h-7 w-7 rounded-lg flex items-center justify-center"
                          style={{ background: `${model.gradientFrom}22` }}
                        >
                          <Icon className="h-4 w-4" style={{ color: model.color }} />
                        </div>
                        <CardTitle className="text-sm font-semibold text-slate-800 dark:text-white">
                          {model.label} Model
                        </CardTitle>
                      </div>
                      <p className="text-xs text-slate-400 dark:text-slate-500 leading-snug">
                        {model.description}
                      </p>
                    </div>
                  </div>

                  {/* Top feature callout */}
                  {topFeature && (
                    <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-600">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Top driver</p>
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        {FEATURE_LABELS[topFeature.name] ?? topFeature.name}
                      </p>
                      <p className="text-xs font-bold mt-0.5" style={{ color: model.color }}>
                        {(topFeature.value * 100).toFixed(1)}% importance
                      </p>
                    </div>
                  )}
                </CardHeader>

                <CardContent className="px-3 pb-4">
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart
                      data={chartData}
                      layout="vertical"
                      margin={{ top: 0, right: 8, left: 4, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f022" />
                      <XAxis
                        type="number"
                        tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
                        tick={{ fontSize: 10, fill: "#94a3b8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fontSize: 9, fill: "#94a3b8" }}
                        tickFormatter={(v) => {
                          const label = FEATURE_LABELS[v] ?? v;
                          return label.length > 14 ? label.slice(0, 13) + "…" : label;
                        }}
                        width={90}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: "#ffffff08" }} />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={14}>
                        {chartData.map((entry, i) => (
                          <Cell
                            key={`cell-${i}`}
                            fill={model.color}
                            fillOpacity={1 - i * 0.07}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Weight Summary */}
      {metrics && !isLoading && (
        <Card className="border-0 shadow-md dark:bg-slate-800/60 rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-slate-800 dark:text-white">
              Overall Score Weighting
            </CardTitle>
            <p className="text-xs text-slate-400">
              How the three model outputs are combined into the final route recommendation score
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 flex-wrap">
              {[
                { label: "Wear & Tear", weight: "40%", color: "#f97316", note: "Lower is better (inverted)" },
                { label: "Cost Efficiency", weight: "35%", color: "#22c55e", note: "Higher is better" },
                { label: "Operational Risk", weight: "25%", color: "#ef4444", note: "Lower is better (inverted)" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex-1 min-w-[140px] p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-600"
                >
                  <div
                    className="text-2xl font-bold mb-1"
                    style={{ color: item.color }}
                  >
                    {item.weight}
                  </div>
                  <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {item.label}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">{item.note}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
