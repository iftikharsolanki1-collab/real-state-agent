import { useState } from "react";
import { Calculator, TrendingUp, DollarSign, Clock, Sparkles } from "lucide-react";
import { Slider } from "@/components/ui/slider";

interface RoiCalculatorProps {
  toolName: string;
}

export function RoiCalculator({ toolName }: RoiCalculatorProps) {
  const [monthlySpend, setMonthlySpend] = useState<number>(1200);
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(15);

  // ROI Formula: (Monthly Cost * 0.40) + (Hours * $35/hr * 4 weeks) - $49 tool cost
  const estimatedSavings = Math.max(0, Math.round(monthlySpend * 0.4 + hoursPerWeek * 35 * 4 - 49));

  const hoursSavedMonthly = hoursPerWeek * 4;

  return (
    <div className="rounded-2xl border-2 border-dashed border-primary/50 bg-card/60 p-6 sm:p-8 backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/20 text-primary font-bold">
          <Calculator className="size-5" />
        </span>
        <div>
          <h3 className="text-lg font-black text-foreground">
            Interactive ROI & Efficiency Calculator
          </h3>
          <p className="text-xs text-muted-foreground">
            Calculate estimated monthly time and dollar savings using {toolName}.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Slider 1: Monthly Cost */}
        <div className="space-y-3 rounded-xl border border-border bg-elevated/50 p-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <DollarSign className="size-4 text-primary" /> Current Monthly Process Cost
            </span>
            <span className="text-base font-extrabold text-primary">
              ${monthlySpend.toLocaleString()}
            </span>
          </div>
          <Slider
            value={[monthlySpend]}
            min={0}
            max={10000}
            step={100}
            onValueChange={(vals) => setMonthlySpend(vals[0] ?? 0)}
            className="[&_[role=slider]]:border-primary [&_[role=slider]]:bg-primary"
          />
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>$0</span>
            <span>$5,000</span>
            <span>$10,000+</span>
          </div>
        </div>

        {/* Slider 2: Manual Hours/Week */}
        <div className="space-y-3 rounded-xl border border-border bg-elevated/50 p-4">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="size-4 text-primary" /> Manual Hours Spent / Week
            </span>
            <span className="text-base font-extrabold text-primary">{hoursPerWeek} hrs/wk</span>
          </div>
          <Slider
            value={[hoursPerWeek]}
            min={0}
            max={40}
            step={1}
            onValueChange={(vals) => setHoursPerWeek(vals[0] ?? 0)}
            className="[&_[role=slider]]:border-primary [&_[role=slider]]:bg-primary"
          />
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>0 hrs</span>
            <span>20 hrs</span>
            <span>40 hrs/wk</span>
          </div>
        </div>
      </div>

      {/* Output Ticking Banner */}
      <div className="glow-ring mt-6 flex flex-col items-center justify-between gap-4 rounded-xl border border-primary/40 bg-card p-5 sm:flex-row">
        <div className="flex items-center gap-3">
          <div className="pulse-glow flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground font-black">
            <TrendingUp className="size-6 text-black" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Estimated Net Value Created
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black tracking-tight text-primary sm:text-4xl">
                ${estimatedSavings.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-muted-foreground">/ month</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-2 border border-primary/30">
          <Sparkles className="size-4 text-primary" />
          <span className="text-xs font-bold text-foreground">
            ~{hoursSavedMonthly} hours freed monthly
          </span>
        </div>
      </div>
    </div>
  );
}
