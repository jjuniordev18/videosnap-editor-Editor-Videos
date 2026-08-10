import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from "class-validator";

export class RegisterDto {
  @IsString()
  @MinLength(2)
  nome: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  senha: string;

  @IsString()
  @IsOptional()
  telefone?: string;

  @IsEnum(["comum", "operador", "admin"])
  @IsOptional()
  tipo?: string;
}
