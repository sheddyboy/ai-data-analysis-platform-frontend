"use client"

import { use, useState, useCallback, useRef, useEffect } from "react"
import useSWR from "swr"
import { Send } from "lucide-react"

import { fetcher, streamSessionQuery, getQuery } from "@/lib/api"
import type {
  SessionMessagesResponse,
  QueryResponse,
  AnalysisPlan,
  SSENodeName,
  SSEStepCompleteEvent,
} from "@/lib/types"
import { nodeLabels } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { UserMessage, AssistantMessage } from "@/components/chat-message"
import { QueryResponseCard } from "@/components/query-response-card"
import { StreamingIndicator } from "@/components/streaming-indicator"
import { toast } from "sonner"

interface PageProps {
  params: Promise<{ datasetId: string; sessionId: string }>
}

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  response?: QueryResponse
}

export default function SessionChatPage({ params }: PageProps) {
  const { datasetId, sessionId } = use(params)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const {
    data: session,
    isLoading: sessionLoading,
    mutate: mutateSession,
  } = useSWR<SessionMessagesResponse>(`/sessions/${sessionId}`, fetcher)

  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState("")
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamStatus, setStreamStatus] = useState<string>("")
  const [currentPlan, setCurrentPlan] = useState<AnalysisPlan | null>(null)
  const [completedSteps, setCompletedSteps] = useState<SSEStepCompleteEvent["data"][]>([])

  // Load initial messages from session history
  useEffect(() => {
    if (session?.messages && messages.length === 0) {
      const initialMessages: Message[] = []
      for (const msg of session.messages) {
        initialMessages.push({
          id: `user-${msg.query_id}`,
          role: "user",
          content: msg.question,
        })
        if (msg.answer) {
          initialMessages.push({
            id: `assistant-${msg.query_id}`,
            role: "assistant",
            content: msg.answer,
            response: undefined, // Will load full response on demand
          })
        }
      }
      setMessages(initialMessages)
    }
  }, [session, messages.length])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isStreaming])

  const handleSubmit = useCallback(async () => {
    if (!question.trim() || isStreaming) return

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: question,
    }

    setMessages((prev) => [...prev, userMessage])
    setQuestion("")
    setIsStreaming(true)
    setStreamStatus("Starting...")
    setCurrentPlan(null)
    setCompletedSteps([])

    try {
      const stream = streamSessionQuery(sessionId, userMessage.content)
      let finalResponse: QueryResponse | null = null

      for await (const event of stream) {
        switch (event.event) {
          case "node_start":
            setStreamStatus(
              nodeLabels[event.data.node as SSENodeName] || event.data.node
            )
            break
          case "plan_ready":
            setCurrentPlan(event.data.plan)
            break
          case "step_complete":
            setCompletedSteps((prev) => [...prev, event.data])
            break
          case "complete":
            finalResponse = event.data
            break
          case "error":
            toast.error(event.data.message)
            break
        }
      }

      if (finalResponse) {
        const assistantMessage: Message = {
          id: `assistant-${finalResponse.query_id}`,
          role: "assistant",
          content: finalResponse.answer || "",
          response: finalResponse,
        }
        setMessages((prev) => [...prev, assistantMessage])
        mutateSession()
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Query failed"
      toast.error(message)
    } finally {
      setIsStreaming(false)
      setStreamStatus("")
      setCurrentPlan(null)
      setCompletedSteps([])
    }
  }, [sessionId, question, isStreaming, mutateSession])

  const handleFollowUp = (followUpQuestion: string) => {
    setQuestion(followUpQuestion)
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

  // Load full query response for a message
  const loadFullResponse = useCallback(async (queryId: string, messageId: string) => {
    try {
      const fullResponse = await getQuery(queryId)
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, response: fullResponse } : msg
        )
      )
    } catch {
      toast.error("Failed to load response details")
    }
  }, [])

  if (sessionLoading) {
    return (
      <div className="flex h-full flex-col">
        <div className="border-b p-4">
          <Skeleton className="h-6 w-48" />
        </div>
        <div className="flex-1 p-6 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b p-4">
        <h1 className="text-lg font-semibold">
          {session?.title || "Untitled Session"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {session?.total || 0} messages in this conversation
        </p>
      </div>

      <div className="flex-1 overflow-auto">
        {messages.length === 0 && !isStreaming ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="text-lg">Start a conversation</p>
              <p className="text-sm">
                Ask questions about your data and get AI-powered insights
              </p>
            </div>
          </div>
        ) : (
          <div className="divide-y">
            {messages.map((msg) => {
              if (msg.role === "user") {
                return <UserMessage key={msg.id}>{msg.content}</UserMessage>
              }

              const queryId = msg.id.replace("assistant-", "")

              return (
                <AssistantMessage key={msg.id}>
                  {msg.response ? (
                    <QueryResponseCard
                      response={msg.response}
                      onFollowUp={handleFollowUp}
                    />
                  ) : (
                    <div className="space-y-2">
                      <p>{msg.content}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => loadFullResponse(queryId, msg.id)}
                      >
                        Load full response
                      </Button>
                    </div>
                  )}
                </AssistantMessage>
              )
            })}

            {isStreaming && (
              <AssistantMessage>
                <StreamingIndicator status={streamStatus} plan={currentPlan} completedSteps={completedSteps} />
              </AssistantMessage>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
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
