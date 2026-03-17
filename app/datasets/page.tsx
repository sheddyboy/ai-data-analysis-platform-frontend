"use client"

import { useRouter } from "next/navigation"
import useSWR from "swr"
import { format } from "date-fns"
import { Upload, FileSpreadsheet, Trash2, ExternalLink } from "lucide-react"

import { fetcher, uploadDataset, deleteDataset } from "@/lib/api"
import type { DatasetListResponse } from "@/lib/types"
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
import { Skeleton } from "@/components/ui/skeleton"
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
} from "@/components/ui/empty"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { FileUpload } from "@/components/file-upload"
import { toast } from "sonner"
import { useState } from "react"

export default function DatasetsPage() {
  const router = useRouter()
  const [uploadOpen, setUploadOpen] = useState(false)

  const { data, isLoading, mutate } = useSWR<DatasetListResponse>(
    "/datasets?skip=0&limit=100",
    fetcher
  )

  const handleUpload = async (file: File) => {
    try {
      const result = await uploadDataset(file)
      toast.success("Dataset uploaded successfully")
      setUploadOpen(false)
      mutate()
      router.push(`/datasets/${result.dataset_id}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed")
      throw err
    }
  }

  const handleDelete = async (datasetId: string) => {
    try {
      await deleteDataset(datasetId)
      toast.success("Dataset deleted")
      mutate()
    } catch {
      toast.error("Failed to delete dataset")
    }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Datasets</h1>
          <p className="text-muted-foreground">
            Upload and manage your data files for AI-powered analysis
          </p>
        </div>
        <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
          <DialogTrigger asChild>
            <Button>
              <Upload className="mr-2 size-4" />
              Upload Dataset
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Upload Dataset</DialogTitle>
              <DialogDescription>
                Upload a CSV or Excel file to start analyzing your data with AI.
              </DialogDescription>
            </DialogHeader>
            <FileUpload onUpload={handleUpload} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Filename</TableHead>
                <TableHead>Rows</TableHead>
                <TableHead>Columns</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[100px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Skeleton className="h-5 w-40" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-12" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-8 w-8" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : !data?.datasets.length ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileSpreadsheet />
            </EmptyMedia>
            <EmptyTitle>No datasets yet</EmptyTitle>
            <EmptyDescription>
              Upload your first dataset to start analyzing data with AI
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => setUploadOpen(true)}>
              <Upload className="mr-2 size-4" />
              Upload Dataset
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Filename</TableHead>
                <TableHead>Rows</TableHead>
                <TableHead>Columns</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-[100px]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.datasets.map((dataset) => (
                <TableRow
                  key={dataset.dataset_id}
                  className="cursor-pointer"
                  onClick={() => router.push(`/datasets/${dataset.dataset_id}`)}
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="size-4 text-muted-foreground" />
                      <span className="font-medium">{dataset.filename}</span>
                    </div>
                  </TableCell>
                  <TableCell>{dataset.row_count.toLocaleString()}</TableCell>
                  <TableCell>{dataset.column_count}</TableCell>
                  <TableCell>
                    <Badge
                      variant={dataset.status === "ready" ? "default" : "secondary"}
                    >
                      {dataset.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(dataset.created_at), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.push(`/datasets/${dataset.dataset_id}`)}
                      >
                        <ExternalLink className="size-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Trash2 className="size-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete dataset?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete the dataset and all associated
                              sessions and queries.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(dataset.dataset_id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
