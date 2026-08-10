import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { QueryReviewDto } from "./dto/query-review.dto";

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async findAllByStation(stationId: string, query: QueryReviewDto) {
    const { page = 1, limit = 10 } = query;

    const station = await this.prisma.chargingStation.findFirst({
      where: { id: stationId, deletadoEm: null },
    });

    if (!station) {
      throw new NotFoundException("Estação não encontrada");
    }

    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { stationId },
        include: { user: { select: { id: true, nome: true } } },
        orderBy: { criadoEm: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.review.count({ where: { stationId } }),
    ]);

    return {
      data: reviews,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async create(stationId: string, userId: string, dto: CreateReviewDto) {
    const station = await this.prisma.chargingStation.findFirst({
      where: { id: stationId, deletadoEm: null },
    });

    if (!station) {
      throw new NotFoundException("Estação não encontrada");
    }

    const existing = await this.prisma.review.findUnique({
      where: { stationId_userId: { stationId, userId } },
    });

    if (existing) {
      throw new ConflictException("Você já avaliou esta estação");
    }

    if (dto.fotoUrls && dto.fotoUrls.length > 3) {
      throw new BadRequestException("Máximo de 3 fotos permitidas");
    }

    return this.prisma.review.create({
      data: {
        stationId,
        userId,
        nota: dto.nota,
        comentario: dto.comentario,
        fotoUrls: dto.fotoUrls || [],
      },
      include: { user: { select: { id: true, nome: true } } },
    });
  }

  async getStationRating(stationId: string) {
    const result = await this.prisma.review.aggregate({
      where: { stationId },
      _avg: { nota: true },
      _count: { nota: true },
    });

    return {
      mediaNota: result._avg.nota ? Math.round(result._avg.nota * 10) / 10 : null,
      totalAvaliacoes: result._count.nota,
    };
  }
}
