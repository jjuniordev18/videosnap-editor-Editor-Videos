import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  InternalServerErrorException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateReviewDto } from "./dto/create-review.dto";
import { QueryReviewDto } from "./dto/query-review.dto";

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async findAllByStation(stationId: string, query: QueryReviewDto) {
    try {
      const { page = 1, limit = 10 } = query;

      const station = await this.prisma.chargingStation.findFirst({
        where: { id: stationId, deletadoEm: null },
      });

      if (!station) {
        throw new NotFoundException("Estacao nao encontrada");
      }

      const skip = (page - 1) * limit;

      const [reviewsRaw, total] = await Promise.all([
        this.prisma.review.findMany({
          where: { stationId },
          include: { user: { select: { id: true, nome: true } } },
          orderBy: { criadoEm: "desc" },
          skip,
          take: limit,
        }),
        this.prisma.review.count({ where: { stationId } }),
      ]);

      const reviews = reviewsRaw.map((r) => ({
        ...r,
        fotoUrls: typeof r.fotoUrls === "string" ? JSON.parse(r.fotoUrls) : r.fotoUrls,
      }));

      return {
        data: reviews,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException("Erro ao buscar avaliacoes");
    }
  }

  async create(stationId: string, userId: string, dto: CreateReviewDto) {
    try {
      const station = await this.prisma.chargingStation.findFirst({
        where: { id: stationId, deletadoEm: null },
      });

      if (!station) {
        throw new NotFoundException("Estacao nao encontrada");
      }

      const existing = await this.prisma.review.findUnique({
        where: { stationId_userId: { stationId, userId } },
      });

      if (existing) {
        throw new ConflictException("Voce ja avaliou esta estacao");
      }

      if (dto.fotoUrls && dto.fotoUrls.length > 3) {
        throw new BadRequestException("Maximo de 3 fotos permitidas");
      }

      return await this.prisma.review.create({
        data: {
          stationId,
          userId,
          nota: dto.nota,
          comentario: dto.comentario,
          fotoUrls: JSON.stringify(dto.fotoUrls || []),
        },
        include: { user: { select: { id: true, nome: true } } },
      });
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      if (error instanceof ConflictException) throw error;
      if (error instanceof BadRequestException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new ConflictException("Voce ja avaliou esta estacao");
        }
      }
      throw new InternalServerErrorException("Erro ao criar avaliacao");
    }
  }

  async getStationRating(stationId: string) {
    try {
      const result = await this.prisma.review.aggregate({
        where: { stationId },
        _avg: { nota: true },
        _count: { nota: true },
      });

      return {
        mediaNota: result._avg.nota ? Math.round(result._avg.nota * 10) / 10 : null,
        totalAvaliacoes: result._count.nota,
      };
    } catch {
      return { mediaNota: null, totalAvaliacoes: 0 };
    }
  }
}
