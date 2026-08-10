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
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { StationsService } from "./stations.service";
import { CreateStationDto } from "./dto/create-station.dto";
import { UpdateStationDto } from "./dto/update-station.dto";
import { QueryStationDto } from "./dto/query-station.dto";
import { BboxDto } from "./dto/bbox.dto";
import { NearbyDto } from "./dto/nearby.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";

@ApiTags("Stations")
@Controller("api/v1/stations")
export class StationsController {
  constructor(private readonly stationsService: StationsService) {}

  @Get()
  @ApiOperation({ summary: "Listar estacoes com filtros" })
  findAll(@Query() query: QueryStationDto) {
    return this.stationsService.findAll(query);
  }

  @Get("bbox")
  @ApiOperation({ summary: "Buscar estacoes por bounding box" })
  findByBbox(@Query() query: BboxDto) {
    return this.stationsService.findByBbox(query);
  }

  @Get("nearby")
  @ApiOperation({ summary: "Buscar estacoes proximas" })
  findNearby(@Query() query: NearbyDto) {
    return this.stationsService.findNearby(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Buscar estacao por ID" })
  findOne(@Param("id", ParseUUIDPipe) id: string) {
    return this.stationsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "operador")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Criar estacao (admin/operador)" })
  create(@Body() dto: CreateStationDto) {
    return this.stationsService.create(dto);
  }

  @Put(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "operador")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Atualizar estacao (admin/operador)" })
  update(@Param("id", ParseUUIDPipe) id: string, @Body() dto: UpdateStationDto) {
    return this.stationsService.update(id, dto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Excluir estacao (admin)" })
  remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.stationsService.remove(id);
  }
}
