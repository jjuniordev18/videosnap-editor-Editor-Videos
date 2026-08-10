import { IsLatitude, IsLongitude } from "class-validator";

export class BboxDto {
  @IsLatitude()
  minLat: number;

  @IsLongitude()
  minLng: number;

  @IsLatitude()
  maxLat: number;

  @IsLongitude()
  maxLng: number;
}
