// Auth types
export interface RegisterRequest {
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface UserResponse {
  user_id: string
  email: string
  is_active: boolean
  created_at: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}

// Quota types
export interface QuotaInfoResponse {
  monthly_limit: number
  tokens_used: number
  remaining: number
  period_end: string
  percentage_used: number
}

// Shared nested types
export interface DatasetMetadata {
  rows: number
  columns: number
  column_names: string[]
  column_types: Record<string, string>
  summary_statistics: Record<string, unknown> | null
  sample_data: Record<string, unknown>[] | null
}

export interface VisualizationResponse {
  type: string
  title: string
  data: Record<string, unknown>[]
  layout: Record<string, unknown> | null
}

export interface FollowUpQuestionResponse {
  question: string
  rationale: string
}

export interface AnalysisStep {
  step_number: number
  description: string
  tool_to_use: "load_dataset" | "execute_python" | "create_visualization"
  expected_output: string
}

export interface AnalysisPlan {
  reasoning: string
  steps: AnalysisStep[]
  needs_visualization: boolean
  needs_insights: boolean
  estimated_complexity: "simple" | "moderate" | "complex"
}

// Dataset endpoints
export interface DatasetUploadResponse {
  dataset_id: string
  filename: string
  status: string
  metadata: DatasetMetadata
  created_at: string
}

export interface DatasetListItem {
  dataset_id: string
  filename: string
  file_type: string
  row_count: number
  column_count: number
  status: string
  created_at: string
}

export interface DatasetListResponse {
  datasets: DatasetListItem[]
  total: number
}

export interface DatasetMetadataResponse {
  dataset_id: string
  filename: string
  file_type: string
  file_size: number
  metadata: DatasetMetadata
  status: string
  created_at: string
  updated_at: string
}

// Session endpoints
export interface SessionResponse {
  session_id: string
  dataset_id: string
  title: string
  message_count: number
  created_at: string
  updated_at: string
}

export interface SessionListResponse {
  sessions: SessionResponse[]
  total: number
}

export interface QueryHistoryItem {
  query_id: string
  question: string
  answer: string | null
  status: string
  confidence: "high" | "medium" | "low" | null
  execution_time: number | null
  created_at: string
  session_id: string | null
}

export interface SessionMessagesResponse {
  session_id: string
  dataset_id: string
  title: string
  messages: QueryHistoryItem[]
  total: number
}

// Query endpoints
export interface QueryHistoryResponse {
  queries: QueryHistoryItem[]
  total: number
}

export interface QueryResponse {
  query_id: string
  dataset_id: string
  question: string
  answer: string | null
  key_findings: string[]
  data_quality_notes: string[]
  confidence: "high" | "medium" | "low" | null
  analysis_plan: AnalysisPlan | null
  follow_up_questions: FollowUpQuestionResponse[]
  visualizations: VisualizationResponse[]
  insights: null
  statistics: Record<string, unknown> | null
  execution_time: number | null
  cache_hit: boolean
  status: string
  created_at: string
  session_id: string | null
  parent_query_id: string | null
}

// SSE Event types
export type SSENodeName = "planner" | "tool_executor" | "synthesizer" | "follow_up_gen"

export interface SSENodeStartEvent {
  event: "node_start"
  data: { node: SSENodeName }
}

export interface SSEPlanReadyEvent {
  event: "plan_ready"
  data: { plan: AnalysisPlan }
}

export interface SSEToolCallEvent {
  event: "tool_call"
  data: { tool: string; input: string }
}

export interface SSEToolResultEvent {
  event: "tool_result"
  data: { tool: string; output: string }
}

export interface SSEStepCompleteEvent {
  event: "step_complete"
  data: {
    step_number: number
    description: string
    tool: string
    steps_completed: number
    total_steps: number
  }
}

export interface SSECompleteEvent {
  event: "complete"
  data: QueryResponse
}

export interface SSEErrorEvent {
  event: "error"
  data: { message: string }
}

export type SSEEvent =
  | SSENodeStartEvent
  | SSEPlanReadyEvent
  | SSEToolCallEvent
  | SSEToolResultEvent
  | SSEStepCompleteEvent
  | SSECompleteEvent
  | SSEErrorEvent

// Node labels for UI
export const nodeLabels: Record<SSENodeName, string> = {
  planner: "Planning analysis...",
  tool_executor: "Executing tools...",
  synthesizer: "Synthesizing answer...",
  follow_up_gen: "Generating follow-ups...",
}
