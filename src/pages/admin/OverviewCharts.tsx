import { Monitor, TrendingUp } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const revenueData = [
  { day: "Mon", revenue: 8500 },
  { day: "Tue", revenue: 10200 },
  { day: "Wed", revenue: 9800 },
  { day: "Thu", revenue: 12400 },
  { day: "Fri", revenue: 15600 },
  { day: "Sat", revenue: 18200 },
  { day: "Sun", revenue: 14500 },
];

const usageData = [
  { hour: "10am", pc: 4, ps: 2 },
  { hour: "12pm", pc: 6, ps: 3 },
  { hour: "2pm", pc: 8, ps: 4 },
  { hour: "4pm", pc: 10, ps: 5 },
  { hour: "6pm", pc: 12, ps: 6 },
  { hour: "8pm", pc: 11, ps: 5 },
  { hour: "10pm", pc: 8, ps: 4 },
];

const OverviewCharts = () => (
  <div className="grid lg:grid-cols-2 gap-6">
    <Card className="glass-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
          <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          Weekly Revenue
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[150px] sm:h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                angle={-45}
                textAnchor="end"
              />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} tickFormatter={(value) => `Rs. ${Number(value) / 1000}k`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [`Rs. ${value.toLocaleString()}`, "Revenue"]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#revenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>

    <Card className="glass-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
          <Monitor className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
          Station Usage Today
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[150px] sm:h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={usageData}>
              <XAxis
                dataKey="hour"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                angle={-45}
                textAnchor="end"
              />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="pc" name="PC" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              <Bar dataKey="ps" name="PlayStation" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap justify-center gap-3 sm:gap-6 mt-3 sm:mt-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <span className="text-muted-foreground">PC</span>
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <div className="w-3 h-3 rounded-full bg-accent" />
            <span className="text-muted-foreground">PlayStation</span>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
);

export default OverviewCharts;
