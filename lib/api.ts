import type {
  DatasetUploadResponse,
  DatasetListResponse,
  DatasetMetadataResponse,
  SessionResponse,
  SessionListResponse,
  SessionMessagesResponse,
  QueryResponse,
  QueryHistoryResponse,
  SSEEvent,
  TokenResponse,
  UserResponse,
  QuotaInfoResponse,
} from "./types"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1"

// Token management
let authToken: string | null = null

export function setAuthToken(token: string | null) {
  authToken = token
  if (typeof window !== "undefined") {
    if (token) {
      localStorage.setItem("auth_token", token)
    } else {
      localStorage.removeItem("auth_token")
    }
  }
}

export function getAuthToken(): string | null {
  if (authToken) return authToken
  if (typeof window !== "undefined") {
    authToken = localStorage.getItem("auth_token")
  }
  return authToken
}

export function clearAuthToken() {
  authToken = null
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token")
  }
}

function getAuthHeaders(): HeadersInit {
  const token = getAuthToken()
  if (token) {
    return { Authorization: `Bearer ${token}` }
  }
  return {}
}

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = "ApiError"
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const text = await response.text()
    throw new ApiError(response.status, text || response.statusText)
  }
  return response.json()
}

// Auth endpoints
export async function register(email: string, password: string): Promise<UserResponse> {
  const response = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  return handleResponse<UserResponse>(response)
}

export async function login(email: string, password: string): Promise<TokenResponse> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  const data = await handleResponse<TokenResponse>(response)
  setAuthToken(data.access_token)
  return data
}

export async function getMe(): Promise<UserResponse> {
  const response = await fetch(`${API_BASE}/auth/me`, {
    headers: { ...getAuthHeaders() },
  })
  return handleResponse<UserResponse>(response)
}

export function logout() {
  clearAuthToken()
}

// Quota endpoints
export async function getQuota(): Promise<QuotaInfoResponse> {
  const response = await fetch(`${API_BASE}/quota/me`, {
    headers: { ...getAuthHeaders() },
  })
  return handleResponse<QuotaInfoResponse>(response)
}

// Dataset endpoints
export async function uploadDataset(file: File): Promise<DatasetUploadResponse> {
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch(`${API_BASE}/datasets/upload`, {
    method: "POST",
    headers: { ...getAuthHeaders() },
    body: formData,
  })
  return handleResponse<DatasetUploadResponse>(response)
}

export async function listDatasets(skip = 0, limit = 100): Promise<DatasetListResponse> {
  const response = await fetch(`${API_BASE}/datasets?skip=${skip}&limit=${limit}`, {
    headers: { ...getAuthHeaders() },
  })
  return handleResponse<DatasetListResponse>(response)
}

export async function getDatasetMetadata(datasetId: string): Promise<DatasetMetadataResponse> {
  const response = await fetch(`${API_BASE}/datasets/${datasetId}/metadata`, {
    headers: { ...getAuthHeaders() },
  })
  return handleResponse<DatasetMetadataResponse>(response)
}

export async function deleteDataset(datasetId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/datasets/${datasetId}`, {
    method: "DELETE",
    headers: { ...getAuthHeaders() },
  })
  if (!response.ok) {
    const text = await response.text()
    throw new ApiError(response.status, text || response.statusText)
  }
}

// Session endpoints
export async function createSession(
  datasetId: string,
  title?: string
): Promise<SessionResponse> {
  const response = await fetch(`${API_BASE}/datasets/${datasetId}/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ title }),
  })
  return handleResponse<SessionResponse>(response)
}

export async function listSessions(
  datasetId: string,
  skip = 0,
  limit = 50
): Promise<SessionListResponse> {
  const response = await fetch(
    `${API_BASE}/datasets/${datasetId}/sessions?skip=${skip}&limit=${limit}`,
    { headers: { ...getAuthHeaders() } }
  )
  return handleResponse<SessionListResponse>(response)
}

export async function getSession(sessionId: string): Promise<SessionMessagesResponse> {
  const response = await fetch(`${API_BASE}/sessions/${sessionId}`, {
    headers: { ...getAuthHeaders() },
  })
  return handleResponse<SessionMessagesResponse>(response)
}

export async function deleteSession(sessionId: string): Promise<void> {
  const response = await fetch(`${API_BASE}/sessions/${sessionId}`, {
    method: "DELETE",
    headers: { ...getAuthHeaders() },
  })
  if (!response.ok) {
    const text = await response.text()
    throw new ApiError(response.status, text || response.statusText)
  }
}

// Query endpoints (non-streaming)
export async function querySession(
  sessionId: string,
  question: string
): Promise<QueryResponse> {
  const response = await fetch(`${API_BASE}/sessions/${sessionId}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ question }),
  })
  return handleResponse<QueryResponse>(response)
}

export async function queryDataset(
  datasetId: string,
  question: string,
  sessionId?: string,
  parentQueryId?: string
): Promise<QueryResponse> {
  const response = await fetch(`${API_BASE}/queries/datasets/${datasetId}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({
      question,
      session_id: sessionId || null,
      parent_query_id: parentQueryId || null,
    }),
  })
  return handleResponse<QueryResponse>(response)
}

export async function getQueryHistory(
  datasetId: string,
  skip = 0,
  limit = 50
): Promise<QueryHistoryResponse> {
  const response = await fetch(
    `${API_BASE}/queries/datasets/${datasetId}/queries?skip=${skip}&limit=${limit}`,
    { headers: { ...getAuthHeaders() } }
  )
  return handleResponse<QueryHistoryResponse>(response)
}

export async function getQuery(queryId: string): Promise<QueryResponse> {
  const response = await fetch(`${API_BASE}/queries/${queryId}`, {
    headers: { ...getAuthHeaders() },
  })
  return handleResponse<QueryResponse>(response)
}

// Streaming endpoints
export async function* streamSessionQuery(
  sessionId: string,
  question: string
): AsyncGenerator<SSEEvent> {
  const response = await fetch(`${API_BASE}/sessions/${sessionId}/query/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({ question }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new ApiError(response.status, text || response.statusText)
  }

  yield* parseSSEStream(response)
}

export async function* streamDatasetQuery(
  datasetId: string,
  question: string,
  sessionId?: string
): AsyncGenerator<SSEEvent> {
  const response = await fetch(`${API_BASE}/queries/datasets/${datasetId}/query/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...getAuthHeaders() },
    body: JSON.stringify({
      question,
      session_id: sessionId || null,
      parent_query_id: null,
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new ApiError(response.status, text || response.statusText)
  }

  yield* parseSSEStream(response)
}

async function* parseSSEStream(response: Response): AsyncGenerator<SSEEvent> {
  const reader = response.body?.getReader()
  if (!reader) throw new Error("No response body")

  const decoder = new TextDecoder()
  let buffer = ""

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split("\n")
      buffer = lines.pop() || ""

      let currentEvent = ""
      let currentData = ""

      for (const line of lines) {
        if (line.startsWith("event:")) {
          currentEvent = line.slice(6).trim()
        } else if (line.startsWith("data:")) {
          currentData = line.slice(5).trim()
        } else if (line === "" && currentEvent && currentData) {
          try {
            const parsedData = JSON.parse(currentData)
            yield { event: currentEvent, data: parsedData } as SSEEvent
          } catch {
            console.error("Failed to parse SSE data:", currentData)
          }
          currentEvent = ""
          currentData = ""
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}

// Fetcher for SWR with auth
export const fetcher = async <T>(url: string): Promise<T> => {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: { ...getAuthHeaders() },
  })
  return handleResponse<T>(response)
}
