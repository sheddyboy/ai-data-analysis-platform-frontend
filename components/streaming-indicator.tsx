"use client"

import { Loader2, CheckCircle2, Circle } from "lucide-react"
import type { AnalysisPlan, SSEStepCompleteEvent } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface StreamingIndicatorProps {
  status: string
  plan?: AnalysisPlan | null
  completedSteps?: SSEStepCompleteEvent["data"][]
}

export function StreamingIndicator({ status, plan, completedSteps = [] }: StreamingIndicatorProps) {
  const completedStepNumbers = new Set(completedSteps.map((s) => s.step_number))
  const latestStep = completedSteps.length > 0 ? completedSteps[completedSteps.length - 1] : null
  const progressPercent = latestStep
    ? (latestStep.steps_completed / latestStep.total_steps) * 100
    : 0

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Loader2 className="size-5 animate-spin text-primary" />
        <span className="text-sm font-medium">{status}</span>
      </div>

      {plan && (
        <Card className="border-dashed">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Analysis Plan</CardTitle>
              <div className="flex items-center gap-2">
                {latestStep && (
                  <span className="text-xs text-muted-foreground">
                    {latestStep.steps_completed}/{latestStep.total_steps} steps
                  </span>
                )}
                <Badge variant="outline" className="text-xs">
                  {plan.estimated_complexity}
                </Badge>
              </div>
            </div>
            {latestStep && (
              <Progress value={progressPercent} className="mt-2 h-1.5" />
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {plan.steps.map((step) => {
                const isCompleted = completedStepNumbers.has(step.step_number)
                const isCurrentStep =
                  !isCompleted &&
                  completedSteps.length > 0 &&
                  step.step_number === completedSteps.length + 1
                const isPending = !isCompleted && !isCurrentStep

                return (
                  <div
                    key={step.step_number}
                    className={cn(
                      "flex items-start gap-3 text-sm transition-colors duration-300",
                      isCurrentStep && "text-primary",
                      isCompleted && "text-muted-foreground",
                      isPending && "text-muted-foreground/50"
                    )}
                  >
                    <div className="mt-0.5">
                      {isCompleted ? (
                        <CheckCircle2 className="size-4 text-primary" />
                      ) : isCurrentStep ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Circle className="size-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={cn("font-medium", isCompleted && "line-through decoration-primary/30")}>
                        {step.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Tool: {step.tool_to_use}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
