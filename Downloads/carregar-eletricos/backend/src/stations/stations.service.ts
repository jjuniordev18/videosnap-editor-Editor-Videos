import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { ReviewsService } from "../reviews/reviews.service";
import { CreateStationDto } from "./dto/create-station.dto";
import { UpdateStationDto } from "./dto/update-station.dto";
import { QueryStationDto } from "./dto/query-station.dto";
import { BboxDto } from "./dto/bbox.dto";
import { NearbyDto } from "./dto/nearby.dto";
import { Prisma } from "@prisma/client";

const EARTH_RADIUS_M = 6371000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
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
  }

  async findByBbox(bbox: BboxDto) {
    const stations = await this.prisma.chargingStation.findMany({
      where: {
        deletadoEm: null,
        latitude: { gte: bbox.minLat, lte: bbox.maxLat },
        longitude: { gte: bbox.minLng, lte: bbox.maxLng },
      },
      include: stationInclude,
    });

    return { data: stations, total: stations.length };
  }

  async findOne(id: string) {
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
      throw new NotFoundException("Estação não encontrada");
    }

    const rating = await this.reviewsService.getStationRating(id);

    return {
      ...station,
      mediaNota: rating.mediaNota,
      totalAvaliacoes: rating.totalAvaliacoes,
    };
  }

  async findNearby(dto: NearbyDto) {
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
  }

  async create(dto: CreateStationDto) {
    const { connectors, ...stationData } = dto;

    return this.prisma.chargingStation.create({
      data: {
        ...stationData,
        fonteDado: stationData.fonteDado || "cadastro_manual",
        connectors: { create: connectors },
      },
      include: { connectors: true },
    });
  }

  async update(id: string, dto: UpdateStationDto) {
    const exists = await this.prisma.chargingStation.findFirst({
      where: { id, deletadoEm: null },
    });

    if (!exists) {
      throw new NotFoundException("Estação não encontrada");
    }

    return this.prisma.chargingStation.update({
      where: { id },
      data: dto,
      include: { connectors: true },
    });
  }

  async remove(id: string) {
    const exists = await this.prisma.chargingStation.findFirst({
      where: { id, deletadoEm: null },
    });

    if (!exists) {
      throw new NotFoundException("Estação não encontrada");
    }

    return this.prisma.chargingStation.update({
      where: { id },
      data: { deletadoEm: new Date() },
    });
  }
}
