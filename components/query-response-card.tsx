"use client"

import ReactMarkdown from "react-markdown"
import {
  Clock,
  Zap,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  BarChart3,
  ChevronRight,
} from "lucide-react"

import type { QueryResponse } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PlotlyChart } from "@/components/plotly-chart"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface QueryResponseCardProps {
  response: QueryResponse
  onFollowUp?: (question: string) => void
}

export function QueryResponseCard({ response, onFollowUp }: QueryResponseCardProps) {
  const confidenceConfig = {
    high: {
      color: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
      icon: CheckCircle2,
      label: "High Confidence",
    },
    medium: {
      color: "bg-amber-500/10 text-amber-500 border-amber-500/20",
      icon: AlertTriangle,
      label: "Medium Confidence",
    },
    low: {
      color: "bg-red-500/10 text-red-500 border-red-500/20",
      icon: HelpCircle,
      label: "Low Confidence",
    },
  }

  const confidence = response.confidence
    ? confidenceConfig[response.confidence]
    : null

  return (
    <div className="space-y-4">
      {/* Main Answer */}
      <div className="prose prose-sm dark:prose-invert max-w-none">
        <ReactMarkdown>{response.answer || ""}</ReactMarkdown>
      </div>

      {/* Metadata badges */}
      <div className="flex flex-wrap items-center gap-2">
        {confidence && (
          <Badge variant="outline" className={cn("gap-1", confidence.color)}>
            <confidence.icon className="size-3" />
            {confidence.label}
          </Badge>
        )}
        {response.execution_time !== null && (
          <Badge variant="outline" className="gap-1">
            <Clock className="size-3" />
            {response.execution_time.toFixed(2)}s
          </Badge>
        )}
        {response.cache_hit && (
          <Badge variant="outline" className="gap-1">
            <Zap className="size-3" />
            Cached
          </Badge>
        )}
      </div>

      {/* Key Findings */}
      {response.key_findings.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Lightbulb className="size-4" />
              Key Findings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {response.key_findings.map((finding, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <ChevronRight className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{finding}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Visualizations */}
      {response.visualizations.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <BarChart3 className="size-4" />
              Visualizations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {response.visualizations.map((viz, i) => (
              <PlotlyChart key={i} visualization={viz} />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Data Quality Notes */}
      {response.data_quality_notes.length > 0 && (
        <Accordion type="single" collapsible>
          <AccordionItem value="quality-notes" className="border rounded-lg px-4">
            <AccordionTrigger className="text-sm hover:no-underline">
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-4 text-amber-500" />
                Data Quality Notes ({response.data_quality_notes.length})
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {response.data_quality_notes.map((note, i) => (
                  <li key={i}>• {note}</li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}

      {/* Analysis Plan */}
      {response.analysis_plan && (
        <Accordion type="single" collapsible>
          <AccordionItem value="analysis-plan" className="border rounded-lg px-4">
            <AccordionTrigger className="text-sm hover:no-underline">
              <div className="flex items-center gap-2">
                Analysis Plan ({response.analysis_plan.steps.length} steps)
                <Badge variant="outline" className="text-xs">
                  {response.analysis_plan.estimated_complexity}
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  {response.analysis_plan.reasoning}
                </p>
                <ol className="space-y-2">
                  {response.analysis_plan.steps.map((step) => (
                    <li key={step.step_number} className="text-sm">
                      <span className="font-medium">
                        {step.step_number}. {step.description}
                      </span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        ({step.tool_to_use})
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}

      {/* Follow-up Questions */}
      {response.follow_up_questions.length > 0 && onFollowUp && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            Suggested follow-ups
          </p>
          <div className="flex flex-wrap gap-2">
            {response.follow_up_questions.map((followUp, i) => (
              <Button
                key={i}
                variant="outline"
                size="sm"
                className="h-auto whitespace-normal py-2 text-left"
                onClick={() => onFollowUp(followUp.question)}
                title={followUp.rationale}
              >
                {followUp.question}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
