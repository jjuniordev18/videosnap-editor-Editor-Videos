import {
  IsString,
  IsNumber,
  IsBoolean,
  IsOptional,
  Min,
  Max,
  MinLength,
  IsLatitude,
  IsLongitude,
} from "class-validator";

export class UpdateStationDto {
  @IsString()
  @MinLength(2)
  @IsOptional()
  nome?: string;

  @IsString()
  @IsOptional()
  endereco?: string;

  @IsString()
  @IsOptional()
  cidade?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  @IsOptional()
  estado?: string;

  @IsString()
  @IsOptional()
  cep?: string;

  @IsLatitude()
  @IsOptional()
  latitude?: number;

  @IsLongitude()
  @IsOptional()
  longitude?: number;

  @IsString()
  @IsOptional()
  tipoLocal?: string;

  @IsString()
  @IsOptional()
  acesso?: string;

  @IsString()
  @IsOptional()
  horarioFunc?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsBoolean()
  @IsOptional()
  verificado?: boolean;
}
