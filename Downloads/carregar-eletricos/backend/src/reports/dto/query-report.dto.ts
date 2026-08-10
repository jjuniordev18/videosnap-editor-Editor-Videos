import { IsOptional, IsString, IsNumber, Min, Max, IsIn } from "class-validator";
import { Type } from "class-transformer";

export class QueryReportDto {
  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  tipo?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @IsNumber()
  @Min(1)
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  limit?: number;
}
