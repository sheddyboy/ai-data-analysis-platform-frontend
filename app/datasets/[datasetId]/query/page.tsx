"use client"

import { use, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { ArrowLeft, Send } from "lucide-react"

import { fetcher, streamDatasetQuery } from "@/lib/api"
import type { DatasetMetadataResponse, QueryResponse, AnalysisPlan, SSEStepCompleteEvent } from "@/lib/types"
import { nodeLabels, type SSENodeName } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { QueryResponseCard } from "@/components/query-response-card"
import { StreamingIndicator } from "@/components/streaming-indicator"
import { toast } from "sonner"

interface PageProps {
  params: Promise<{ datasetId: string }>
}

export default function QuickQueryPage({ params }: PageProps) {
  const { datasetId } = use(params)
  const router = useRouter()

  const { data: metadata } = useSWR<DatasetMetadataResponse>(
    `/datasets/${datasetId}/metadata`,
    fetcher
  )

  const [question, setQuestion] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamStatus, setStreamStatus] = useState<string>("")
  const [currentPlan, setCurrentPlan] = useState<AnalysisPlan | null>(null)
  const [completedSteps, setCompletedSteps] = useState<SSEStepCompleteEvent["data"][]>([])
  const [response, setResponse] = useState<QueryResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = useCallback(async () => {
    if (!question.trim() || isStreaming) return

    setIsStreaming(true)
    setStreamStatus("Starting...")
    setCurrentPlan(null)
    setCompletedSteps([])
    setResponse(null)
    setError(null)

    try {
      const stream = streamDatasetQuery(datasetId, question)

      for await (const event of stream) {
        switch (event.event) {
          case "node_start":
            setStreamStatus(nodeLabels[event.data.node as SSENodeName] || event.data.node)
            break
          case "plan_ready":
            setCurrentPlan(event.data.plan)
            break
          case "step_complete":
            setCompletedSteps((prev) => [...prev, event.data])
            break
          case "complete":
            setResponse(event.data)
            break
          case "error":
            setError(event.data.message)
            toast.error(event.data.message)
            break
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Query failed"
      setError(message)
      toast.error(message)
    } finally {
      setIsStreaming(false)
      setStreamStatus("")
    }
  }, [datasetId, question, isStreaming])

  const handleFollowUp = (followUpQuestion: string) => {
    setQuestion(followUpQuestion)
    setResponse(null)
    setTimeout(() => {
      handleSubmit()
    }, 100)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/datasets/${datasetId}`)}
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold">Quick Query</h1>
            <p className="text-sm text-muted-foreground">
              Ask a one-off question about {metadata?.filename || "your dataset"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {isStreaming && (
          <StreamingIndicator status={streamStatus} plan={currentPlan} completedSteps={completedSteps} />
        )}

        {error && !response && (
          <div className="rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
            {error}
          </div>
        )}

        {response && (
          <QueryResponseCard response={response} onFollowUp={handleFollowUp} />
        )}

        {!isStreaming && !response && !error && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="text-lg">Ask a question about your data</p>
              <p className="text-sm">
                The AI will analyze your dataset and provide insights
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="border-t p-4">
        <div className="relative">
          <Textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about your data..."
            className="min-h-[80px] resize-none pr-12"
            disabled={isStreaming}
          />
          <Button
            size="icon"
            className="absolute bottom-2 right-2"
            onClick={handleSubmit}
            disabled={!question.trim() || isStreaming}
          >
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
