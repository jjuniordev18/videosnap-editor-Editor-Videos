import { IsString, IsOptional, IsIn } from "class-validator";

const REPORT_TYPES = ["quebrado", "nao_existe", "info_errada", "outro"] as const;

export class CreateReportDto {
  @IsString()
  @IsIn(REPORT_TYPES)
  tipo: string;

  @IsString()
  @IsOptional()
  descricao?: string;
}
