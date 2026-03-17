"use client"

import { User, Bot } from "lucide-react"
import { cn } from "@/lib/utils"

interface ChatMessageProps {
  role: "user" | "assistant"
  children: React.ReactNode
  className?: string
}

export function ChatMessage({ role, children, className }: ChatMessageProps) {
  return (
    <div
      className={cn(
        "flex gap-4 px-4 py-6",
        role === "user" ? "bg-transparent" : "bg-muted/30",
        className
      )}
    >
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-full",
          role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"
        )}
      >
        {role === "user" ? (
          <User className="size-4" />
        ) : (
          <Bot className="size-4" />
        )}
      </div>
      <div className="flex-1 space-y-4 overflow-hidden">{children}</div>
    </div>
  )
}

export function UserMessage({ children }: { children: React.ReactNode }) {
  return (
    <ChatMessage role="user">
      <p className="text-foreground">{children}</p>
    </ChatMessage>
  )
}

export function AssistantMessage({ children }: { children: React.ReactNode }) {
  return <ChatMessage role="assistant">{children}</ChatMessage>
}
