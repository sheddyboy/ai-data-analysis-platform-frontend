"use client"

import dynamic from "next/dynamic"
import type { VisualizationResponse } from "@/lib/types"
import { Skeleton } from "@/components/ui/skeleton"

const Plot = dynamic(() => import("react-plotly.js"), {
  ssr: false,
  loading: () => <Skeleton className="h-[400px] w-full" />,
})

interface PlotlyChartProps {
  visualization: VisualizationResponse
  className?: string
}

export function PlotlyChart({ visualization, className }: PlotlyChartProps) {
  const layout = {
    ...visualization.layout,
    autosize: true,
    margin: { l: 50, r: 30, t: 50, b: 50 },
    paper_bgcolor: "transparent",
    plot_bgcolor: "transparent",
    font: {
      color: "hsl(var(--foreground))",
    },
    xaxis: {
      ...((visualization.layout as Record<string, unknown>)?.xaxis || {}),
      gridcolor: "hsl(var(--border))",
      zerolinecolor: "hsl(var(--border))",
    },
    yaxis: {
      ...((visualization.layout as Record<string, unknown>)?.yaxis || {}),
      gridcolor: "hsl(var(--border))",
      zerolinecolor: "hsl(var(--border))",
    },
    title: {
      text: visualization.title,
      font: {
        size: 16,
        color: "hsl(var(--foreground))",
      },
    },
  }

  return (
    <div className={className}>
      <Plot
        data={visualization.data as Plotly.Data[]}
        layout={layout as Partial<Plotly.Layout>}
        config={{
          responsive: true,
          displayModeBar: true,
          displaylogo: false,
          modeBarButtonsToRemove: ["lasso2d", "select2d"],
        }}
        style={{ width: "100%", height: "400px" }}
      />
    </div>
  )
}
