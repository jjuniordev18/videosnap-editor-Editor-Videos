import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  ParseUUIDPipe,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { Request as ExpressRequest } from "express";
import { ReportsService } from "./reports.service";
import { CreateReportDto } from "./dto/create-report.dto";
import { UpdateReportStatusDto } from "./dto/update-report-status.dto";
import { QueryReportDto } from "./dto/query-report.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Reports")
@Controller()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post("api/v1/stations/:stationId/reports")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Criar report (autenticado)" })
  create(
    @Param("stationId", ParseUUIDPipe) stationId: string,
    @Body() dto: CreateReportDto,
    @Request() req: ExpressRequest & { user: { id: string } },
  ) {
    return this.reportsService.create(stationId, req.user.id, dto);
  }

  @Get("api/v1/reports")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Listar reports (admin)" })
  findAll(@Query() query: QueryReportDto) {
    return this.reportsService.findAll(query);
  }

  @Patch("api/v1/reports/:id/status")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Atualizar status do report (admin)" })
  updateStatus(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateReportStatusDto,
  ) {
    return this.reportsService.updateStatus(id, dto.status);
  }
}
