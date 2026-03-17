"use client"

import { use } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { format } from "date-fns"
import {
  FileSpreadsheet,
  MessageSquare,
  Search,
  Plus,
  ArrowRight,
  Columns,
  Rows,
  HardDrive,
  Calendar,
} from "lucide-react"

import { fetcher, createSession } from "@/lib/api"
import type { DatasetMetadataResponse, SessionListResponse } from "@/lib/types"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { toast } from "sonner"

interface PageProps {
  params: Promise<{ datasetId: string }>
}

export default function DatasetDetailPage({ params }: PageProps) {
  const { datasetId } = use(params)
  const router = useRouter()

  const { data: metadata, isLoading: metadataLoading } = useSWR<DatasetMetadataResponse>(
    `/datasets/${datasetId}/metadata`,
    fetcher
  )

  const { data: sessions, isLoading: sessionsLoading, mutate: mutateSessions } = useSWR<SessionListResponse>(
    `/datasets/${datasetId}/sessions?skip=0&limit=50`,
    fetcher
  )

  const handleNewSession = async () => {
    try {
      const session = await createSession(datasetId)
      mutateSessions()
      router.push(`/datasets/${datasetId}/sessions/${session.session_id}`)
    } catch {
      toast.error("Failed to create session")
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`
  }

  if (metadataLoading) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    )
  }

  if (!metadata) {
    return (
      <div className="p-6">
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileSpreadsheet />
            </EmptyMedia>
            <EmptyTitle>Dataset not found</EmptyTitle>
            <EmptyDescription>
              The dataset you are looking for does not exist or has been deleted.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => router.push("/datasets")}>
              Back to Datasets
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-muted p-2">
              <FileSpreadsheet className="size-6" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                {metadata.filename}
              </h1>
              <p className="text-muted-foreground">
                {metadata.file_type.toUpperCase()} file uploaded on{" "}
                {format(new Date(metadata.created_at), "MMMM d, yyyy")}
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push(`/datasets/${datasetId}/query`)}>
            <Search className="mr-2 size-4" />
            Quick Query
          </Button>
          <Button onClick={handleNewSession}>
            <Plus className="mr-2 size-4" />
            New Session
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rows</CardTitle>
            <Rows className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metadata.metadata.rows.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Columns</CardTitle>
            <Columns className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metadata.metadata.columns}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">File Size</CardTitle>
            <HardDrive className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatFileSize(metadata.file_size)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Status</CardTitle>
            <Calendar className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Badge variant={metadata.status === "ready" ? "default" : "secondary"}>
              {metadata.status}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Columns Schema */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Column Schema</CardTitle>
          <CardDescription>
            {metadata.metadata.columns} columns detected in your dataset
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {metadata.metadata.column_names.map((col) => (
              <Badge key={col} variant="outline" className="font-mono text-xs">
                {col}
                <span className="ml-1 text-muted-foreground">
                  ({metadata.metadata.column_types[col] || "unknown"})
                </span>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sample Data */}
      {metadata.metadata.sample_data && metadata.metadata.sample_data.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Sample Data</CardTitle>
            <CardDescription>
              Preview of the first {metadata.metadata.sample_data.length} rows
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="w-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    {metadata.metadata.column_names.map((col) => (
                      <TableHead key={col} className="font-mono text-xs">
                        {col}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {metadata.metadata.sample_data.map((row, i) => (
                    <TableRow key={i}>
                      {metadata.metadata.column_names.map((col) => (
                        <TableCell key={col} className="font-mono text-xs">
                          {String(row[col] ?? "")}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Sessions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Sessions</CardTitle>
            <CardDescription>
              Chat sessions for this dataset
            </CardDescription>
          </div>
          <Button size="sm" onClick={handleNewSession}>
            <Plus className="mr-2 size-4" />
            New Session
          </Button>
        </CardHeader>
        <CardContent>
          {sessionsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : !sessions?.sessions.length ? (
            <Empty className="border-none p-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <MessageSquare />
                </EmptyMedia>
                <EmptyTitle>No sessions yet</EmptyTitle>
                <EmptyDescription>
                  Start a session to chat with your data using AI
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button onClick={handleNewSession}>
                  <Plus className="mr-2 size-4" />
                  Start First Session
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="space-y-2">
              {sessions.sessions.map((session) => (
                <button
                  key={session.session_id}
                  onClick={() =>
                    router.push(`/datasets/${datasetId}/sessions/${session.session_id}`)
                  }
                  className="w-full flex items-center justify-between rounded-lg border p-4 text-left transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <MessageSquare className="size-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">
                        {session.title || "Untitled Session"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {session.message_count} messages •{" "}
                        {format(new Date(session.updated_at), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
