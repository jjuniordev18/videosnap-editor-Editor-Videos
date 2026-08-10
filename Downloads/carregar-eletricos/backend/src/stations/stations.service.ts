import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ReviewsService } from "../reviews/reviews.service";
import { CreateStationDto } from "./dto/create-station.dto";
import { UpdateStationDto } from "./dto/update-station.dto";
import { QueryStationDto } from "./dto/query-station.dto";
import { BboxDto } from "./dto/bbox.dto";
import { NearbyDto } from "./dto/nearby.dto";
import { Prisma } from "@prisma/client";

const EARTH_RADIUS_M = 6371000;

export function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const stationInclude = {
  connectors: true,
  operador: { select: { id: true, nome: true, logoUrl: true } },
  _count: { select: { reviews: true } },
};

@Injectable()
export class StationsService {
  constructor(
    private prisma: PrismaService,
    private reviewsService: ReviewsService,
  ) {}

  async findAll(query: QueryStationDto) {
    try {
      const { lat, lng, radius, connector, minPower, status, acesso, page = 1, limit = 20 } = query;

      const where: Prisma.ChargingStationWhereInput = {
        deletadoEm: null,
      };

      if (status) where.status = status;
      if (acesso) where.acesso = acesso;
      if (minPower != null) {
        where.connectors = { some: { potenciaKw: { gte: minPower } } };
      }
      if (connector) {
        where.connectors = { some: { tipoConector: connector } };
      }

      if (lat != null && lng != null && radius != null) {
        const cosLat = Math.cos(toRad(lat));
        const latDelta = (radius / EARTH_RADIUS_M) * (180 / Math.PI);
        const lngDelta = latDelta / cosLat;

        where.latitude = { gte: lat - latDelta, lte: lat + latDelta };
        where.longitude = { gte: lng - lngDelta, lte: lng + lngDelta };
      }

      const skip = (page - 1) * limit;

      const [stations, total] = await Promise.all([
        this.prisma.chargingStation.findMany({
          where,
          include: stationInclude,
          skip,
          take: limit,
          orderBy: { criadoEm: "desc" },
        }),
        this.prisma.chargingStation.count({ where }),
      ]);

      let results: any[] = stations;

      if (lat != null && lng != null) {
        results = stations
          .map((s) => ({
            ...s,
            distance: haversine(lat, lng, s.latitude, s.longitude),
          }))
          .sort((a, b) => a.distance - b.distance);

        if (radius != null) {
          results = results.filter((s) => s.distance <= radius);
        }
      }

      return {
        data: results,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      if (error instanceof InternalServerErrorException) throw error;
      throw new InternalServerErrorException("Erro ao buscar estacoes");
    }
  }

  async findByBbox(bbox: BboxDto) {
    try {
      const stations = await this.prisma.chargingStation.findMany({
        where: {
          deletadoEm: null,
          latitude: { gte: bbox.minLat, lte: bbox.maxLat },
          longitude: { gte: bbox.minLng, lte: bbox.maxLng },
        },
        include: stationInclude,
      });

      return { data: stations, total: stations.length };
    } catch {
      throw new InternalServerErrorException("Erro ao buscar estacoes por bbox");
    }
  }

  async findOne(id: string) {
    try {
      const station = await this.prisma.chargingStation.findFirst({
        where: { id, deletadoEm: null },
        include: {
          connectors: true,
          operador: { select: { id: true, nome: true, logoUrl: true, website: true, telefone: true } },
          reviews: {
            include: { user: { select: { id: true, nome: true } } },
            orderBy: { criadoEm: "desc" },
            take: 10,
          },
          _count: { select: { reviews: true } },
        },
      });

      if (!station) {
        throw new NotFoundException("Estacao nao encontrada");
      }

      const rating = await this.reviewsService.getStationRating(id);

      return {
        ...station,
        mediaNota: rating.mediaNota,
        totalAvaliacoes: rating.totalAvaliacoes,
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException("Erro ao buscar estacao");
    }
  }

  async findNearby(dto: NearbyDto) {
    try {
      const { lat, lng, limit = 10 } = dto;

      const cosLat = Math.cos(toRad(lat));
      const approxDelta = (50000 / EARTH_RADIUS_M) * (180 / Math.PI);
      const lngDelta = approxDelta / cosLat;

      const stations = await this.prisma.chargingStation.findMany({
        where: {
          deletadoEm: null,
          latitude: { gte: lat - approxDelta, lte: lat + approxDelta },
          longitude: { gte: lng - lngDelta, lte: lng + lngDelta },
        },
        include: stationInclude,
      });

      const withDistance = stations
        .map((s) => ({
          ...s,
          distance: haversine(lat, lng, s.latitude, s.longitude),
        }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, limit);

      return { data: withDistance };
    } catch {
      throw new InternalServerErrorException("Erro ao buscar estacoes proximas");
    }
  }

  async create(dto: CreateStationDto) {
    try {
      const { connectors, ...stationData } = dto;

      return await this.prisma.chargingStation.create({
        data: {
          ...stationData,
          fonteDado: stationData.fonteDado || "cadastro_manual",
          connectors: { create: connectors },
        },
        include: { connectors: true },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new BadRequestException("Estacao com dados duplicados");
        }
        if (error.code === "P2003") {
          throw new BadRequestException("Referencia invalida (operador nao encontrado)");
        }
      }
      throw new InternalServerErrorException("Erro ao criar estacao");
    }
  }

  async update(id: string, dto: UpdateStationDto) {
    try {
      const exists = await this.prisma.chargingStation.findFirst({
        where: { id, deletadoEm: null },
      });

      if (!exists) {
        throw new NotFoundException("Estacao nao encontrada");
      }

      return await this.prisma.chargingStation.update({
        where: { id },
        data: dto,
        include: { connectors: true },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new BadRequestException("Estacao com dados duplicados");
        }
      }
      throw new InternalServerErrorException("Erro ao atualizar estacao");
    }
  }

  async remove(id: string) {
    try {
      const exists = await this.prisma.chargingStation.findFirst({
        where: { id, deletadoEm: null },
      });

      if (!exists) {
        throw new NotFoundException("Estacao nao encontrada");
      }

      return await this.prisma.chargingStation.update({
        where: { id },
        data: { deletadoEm: new Date() },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException("Erro ao excluir estacao");
    }
  }
}
