import { IsOptional, IsNumber, Min, Max } from "class-validator";
import { Type } from "class-transformer";

export class QueryReviewDto {
  @IsNumber()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @IsNumber()
  @Min(1)
  @Max(50)
  @IsOptional()
  @Type(() => Number)
  limit?: number;
}
