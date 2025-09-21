import { AxiosResponse } from 'axios'
import axiosInstance from '@/lib/axios'
import { ApiResponse } from '@/lib/axios'

export interface WaitlistRequest {
  email: string
  brandName: string
  phoneNumber: string
  name: string
  businessType: string
  message?: string
}

export interface WaitlistResponse {
  id?: string
  email: string
  brandName: string
  phoneNumber: string
  name: string
  businessType: string
  message?: string
  createdAt?: string
}

export const getBusinessTypes = async (): Promise<ApiResponse<string[]>> => {
  const response: AxiosResponse<ApiResponse<string[]>> = await axiosInstance.get('/v1/waitList/business-types')
  return response.data
}

export const createWaitlistRequest = async (data: WaitlistRequest): Promise<ApiResponse<WaitlistResponse>> => {
  const response: AxiosResponse<ApiResponse<WaitlistResponse>> = await axiosInstance.post(
    '/v1/waitList/create-request',
    data
  )
  return response.data
}