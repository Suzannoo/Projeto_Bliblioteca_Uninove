import api from '@/lib/axios'
import type { DashboardData } from '@/types/report'

export const reportService = {
  async dashboard(): Promise<DashboardData> {
    const { data } = await api.get<{ data: DashboardData }>('/v1/reports/dashboard')
    return data.data
  },
}
