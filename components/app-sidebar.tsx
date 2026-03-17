"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, usePathname } from "next/navigation"
import useSWR from "swr"
import {
  Database,
  MessageSquare,
  Plus,
  FileSpreadsheet,
  Trash2,
  BarChart3,
  LogOut,
  User,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { fetcher, createSession, deleteSession, getQuota } from "@/lib/api"
import type { DatasetListResponse, SessionListResponse, QuotaInfoResponse } from "@/lib/types"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { Progress } from "@/components/ui/progress"

export function AppSidebar() {
  const params = useParams()
  const pathname = usePathname()
  const datasetId = params.datasetId as string | undefined
  const { user, logout } = useAuth()

  const { data: datasetsData, isLoading: datasetsLoading } = useSWR<DatasetListResponse>(
    "/datasets?skip=0&limit=100",
    fetcher
  )

  const { data: sessionsData, isLoading: sessionsLoading, mutate: mutateSessions } = useSWR<SessionListResponse>(
    datasetId ? `/datasets/${datasetId}/sessions?skip=0&limit=50` : null,
    fetcher
  )

  const { data: quotaData } = useSWR<QuotaInfoResponse>(
    "/quota/me",
    fetcher,
    { refreshInterval: 60000 }
  )

  const handleCreateSession = async () => {
    if (!datasetId) return
    try {
      const session = await createSession(datasetId)
      mutateSessions()
      window.location.href = `/datasets/${datasetId}/sessions/${session.session_id}`
    } catch {
      toast.error("Failed to create session")
    }
  }

  const handleDeleteSession = async (sessionId: string) => {
    try {
      await deleteSession(sessionId)
      mutateSessions()
      if (pathname.includes(sessionId)) {
        window.location.href = `/datasets/${datasetId}`
      }
      toast.success("Session deleted")
    } catch {
      toast.error("Failed to delete session")
    }
  }

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border">
        <Link href="/datasets" className="flex items-center gap-2 px-2 py-1">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <BarChart3 className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">DataLens AI</span>
            <span className="text-xs text-muted-foreground">Data Analysis</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            <Database className="mr-2 size-4" />
            Datasets
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {datasetsLoading ? (
                <>
                  <SidebarMenuSkeleton showIcon />
                  <SidebarMenuSkeleton showIcon />
                  <SidebarMenuSkeleton showIcon />
                </>
              ) : datasetsData?.datasets.length === 0 ? (
                <div className="px-2 py-4 text-center text-xs text-muted-foreground">
                  No datasets yet.
                  <br />
                  <Link href="/datasets" className="text-primary hover:underline">
                    Upload one
                  </Link>
                </div>
              ) : (
                datasetsData?.datasets.map((dataset) => (
                  <SidebarMenuItem key={dataset.dataset_id}>
                    <SidebarMenuButton
                      asChild
                      isActive={datasetId === dataset.dataset_id}
                      tooltip={dataset.filename}
                    >
                      <Link href={`/datasets/${dataset.dataset_id}`}>
                        <FileSpreadsheet className="size-4" />
                        <span className="truncate">{dataset.filename}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {datasetId && (
          <>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel>
                <MessageSquare className="mr-2 size-4" />
                Sessions
              </SidebarGroupLabel>
              <SidebarGroupAction onClick={handleCreateSession} title="New Session">
                <Plus className="size-4" />
              </SidebarGroupAction>
              <SidebarGroupContent>
                <SidebarMenu>
                  {sessionsLoading ? (
                    <>
                      <SidebarMenuSkeleton />
                      <SidebarMenuSkeleton />
                    </>
                  ) : sessionsData?.sessions.length === 0 ? (
                    <div className="px-2 py-4 text-center text-xs text-muted-foreground">
                      No sessions yet.
                      <br />
                      <button
                        onClick={handleCreateSession}
                        className="text-primary hover:underline"
                      >
                        Start one
                      </button>
                    </div>
                  ) : (
                    sessionsData?.sessions.map((session) => {
                      const isActive = pathname.includes(session.session_id)
                      return (
                        <SidebarMenuItem key={session.session_id} className="group/session">
                          <SidebarMenuButton asChild isActive={isActive}>
                            <Link href={`/datasets/${datasetId}/sessions/${session.session_id}`}>
                              <span className="truncate">{session.title || "Untitled Session"}</span>
                            </Link>
                          </SidebarMenuButton>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className={cn(
                                  "absolute right-1 top-1 size-6 opacity-0 group-hover/session:opacity-100",
                                  isActive && "opacity-100"
                                )}
                              >
                                <Trash2 className="size-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete session?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will delete the session. Previous queries will be preserved.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteSession(session.session_id)}
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </SidebarMenuItem>
                      )
                    })
                  )}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        {quotaData && (
          <div className="px-3 py-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Token Usage</span>
              <span>{quotaData.tokens_used.toLocaleString()} / {quotaData.monthly_limit.toLocaleString()}</span>
            </div>
            <Progress 
              value={quotaData.percentage_used} 
              className="mt-1.5 h-1.5" 
            />
            <p className="mt-1 text-xs text-muted-foreground">
              {quotaData.remaining.toLocaleString()} tokens remaining
            </p>
          </div>
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton className="flex items-center gap-2">
              <User className="size-4" />
              <span className="flex-1 truncate text-sm">{user?.email}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
              <LogOut className="size-4" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
