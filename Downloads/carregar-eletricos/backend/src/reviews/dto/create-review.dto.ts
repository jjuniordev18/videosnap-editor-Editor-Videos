import { IsString, IsNumber, IsOptional, Min, Max, IsArray, ArrayMaxSize, MinLength } from "class-validator";

export class CreateReviewDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  nota: number;

  @IsString()
  @IsOptional()
  @MinLength(3)
  comentario?: string;

  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(3)
  @IsOptional()
  fotoUrls?: string[];
}
