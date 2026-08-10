import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class RegisterDto {
  @ApiProperty({ example: "Joao Silva" })
  @IsString()
  @MinLength(2)
  nome: string;

  @ApiProperty({ example: "joao@email.com" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "senha123" })
  @IsString()
  @MinLength(8)
  senha: string;

  @ApiPropertyOptional({ example: "11999998888" })
  @IsString()
  @IsOptional()
  telefone?: string;

  @ApiPropertyOptional({ enum: ["comum", "operador", "admin"], default: "comum" })
  @IsEnum(["comum", "operador", "admin"])
  @IsOptional()
  tipo?: string;
}
