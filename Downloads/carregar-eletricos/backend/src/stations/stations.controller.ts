import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from "@nestjs/common";
import { StationsService } from "./stations.service";
import { CreateStationDto } from "./dto/create-station.dto";
import { UpdateStationDto } from "./dto/update-station.dto";
import { QueryStationDto } from "./dto/query-station.dto";
import { BboxDto } from "./dto/bbox.dto";
import { NearbyDto } from "./dto/nearby.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@Controller("api/v1/stations")
export class StationsController {
  constructor(private readonly stationsService: StationsService) {}

  @Get()
  findAll(@Query() query: QueryStationDto) {
    return this.stationsService.findAll(query);
  }

  @Get("bbox")
  findByBbox(@Query() query: BboxDto) {
    return this.stationsService.findByBbox(query);
  }

  @Get("nearby")
  findNearby(@Query() query: NearbyDto) {
    return this.stationsService.findNearby(query);
  }

  @Get(":id")
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.stationsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "operador")
  create(@Body() dto: CreateStationDto) {
    return this.stationsService.create(dto);
  }

  @Put(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "operador")
  update(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateStationDto) {
    return this.stationsService.update(id, dto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.stationsService.remove(id);
  }
}
