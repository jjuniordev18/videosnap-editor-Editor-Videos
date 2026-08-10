import {
  IsString,
  IsNumber,
  IsBoolean,
  IsOptional,
  Min,
  Max,
  MinLength,
  MaxLength,
  IsLatitude,
  IsLongitude,
  ValidateNested,
  IsArray,
  ArrayMinSize,
} from "class-validator";
import { Type } from "class-transformer";

export class CreateConnectorDto {
  @IsString()
  tipoConector: string;

  @IsNumber()
  @Min(1)
  @Max(1000)
  potenciaKw: number;

  @IsNumber()
  @Min(1)
  @Max(50)
  @IsOptional()
  quantidade?: number;

  @IsBoolean()
  @IsOptional()
  pago?: boolean;

  @IsNumber()
  @Min(0)
  @IsOptional()
  precoKwh?: number;
}

export class CreateStationDto {
  @IsString()
  @MinLength(2)
  nome: string;

  @IsString()
  endereco: string;

  @IsString()
  cidade: string;

  @IsString()
  @MinLength(2)
  @MaxLength(2)
  estado: string;

  @IsString()
  cep: string;

  @IsLatitude()
  latitude: number;

  @IsLongitude()
  longitude: number;

  @IsString()
  tipoLocal: string;

  @IsString()
  acesso: string;

  @IsString()
  horarioFunc: string;

  @IsString()
  @IsOptional()
  fonteDado?: string;

  @IsString()
  @IsOptional()
  operadorId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateConnectorDto)
  @ArrayMinSize(1)
  connectors: CreateConnectorDto[];
}
