export interface ModuleSummary {
  id: string;
  title: string;
  description: string;
}

export interface ApiResponse<T> {
  data: T;
  error: string | null;
}
