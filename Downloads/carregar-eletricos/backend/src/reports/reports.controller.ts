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
import { Request as ExpressRequest } from "express";
import { ReportsService } from "./reports.service";
import { CreateReportDto } from "./dto/create-report.dto";
import { QueryReportDto } from "./dto/query-report.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@Controller()
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post("api/v1/stations/:stationId/reports")
  @UseGuards(JwtAuthGuard)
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
  findAll(@Query() query: QueryReportDto) {
    return this.reportsService.findAll(query);
  }

  @Patch("api/v1/reports/:id/status")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  updateStatus(
    @Param("id", ParseUUIDPipe) id: string,
    @Body("status") status: string,
  ) {
    return this.reportsService.updateStatus(id, status);
  }
}
