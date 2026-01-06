import { API_ENDPOINTS } from "@/config/api";
import { ApiResponse, apiService } from "./api";

export interface AmountChangesResponse{
    after_amount:string,
    amount:string,
    before_amount:string,
    claim_type?:string,
    claim_type_desc?:string,
    created_at:string,
    id:number,
    metadata?:string,
    source_id?:number,
    source_user_id?:number,
    type?:string,
    type_desc?:string,
    user_id?:number,
    direction:number
}

class LogApiService {
    async getAmountChanges() :Promise<AmountChangesResponse[]> {
        return apiService.get<AmountChangesResponse[]>(
            API_ENDPOINTS.LOGS.AMOUNT_CHANGES
          ).then((res) => res.data);
    }
}


export const logApiService = new LogApiService();