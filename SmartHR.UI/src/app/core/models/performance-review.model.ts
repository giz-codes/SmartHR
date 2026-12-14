export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  reviewerId: string;
  reviewerName: string;
  score: number;
  reviewDate: string;
  comments?: string | null;
  isActive: boolean;
}

export interface CreatePerformanceReviewRequest {
  employeeId: string;
  reviewerId: string;
  score: number;
  reviewDate: string;
  comments?: string | null;
}
