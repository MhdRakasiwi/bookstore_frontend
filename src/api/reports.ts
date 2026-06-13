import api from './axios'
import type { ApiResponse, AggregateReportResponse } from '@/types'

export const reportsApi = {
  getAggregate() {
    return api.get<ApiResponse<AggregateReportResponse>>('/reports/aggregate')
  },
}
