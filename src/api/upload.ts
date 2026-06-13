import api from './axios'
import type { ApiResponse, UploadResponse } from '@/types'

// ⚠️ Base URL: /api/upload (ada prefix /api/ !)
// ⚠️ Field response: imageUrl (bukan url)
export const uploadApi = {
  uploadImage(file: File) {
    const formData = new FormData()
    formData.append('file', file)
    return api.post<ApiResponse<UploadResponse>>('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}
