import { IsLatitude, IsLongitude, IsOptional, IsNumber, Min, Max } from "class-validator";
import { Type } from "class-transformer";

export class NearbyDto {
  @IsLatitude()
  @Type(() => Number)
  lat: number;

  @IsLongitude()
  @Type(() => Number)
  lng: number;

  @IsNumber()
  @Min(1)
  @Max(50)
  @IsOptional()
  @Type(() => Number)
  limit?: number;
}
