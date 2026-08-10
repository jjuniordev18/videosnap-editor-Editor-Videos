import { IsString, IsIn } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class UpdateReportStatusDto {
  @ApiProperty({ enum: ["pendente", "em_analise", "resolvido", "rejeitado"] })
  @IsString()
  @IsIn(["pendente", "em_analise", "resolvido", "rejeitado"])
  status: string;
}
