import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateReportDto } from "./dto/create-report.dto";
import { QueryReportDto } from "./dto/query-report.dto";

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async create(stationId: string, userId: string, dto: CreateReportDto) {
    const station = await this.prisma.chargingStation.findFirst({
      where: { id: stationId, deletadoEm: null },
    });

    if (!station) {
      throw new NotFoundException("Estação não encontrada");
    }

    return this.prisma.report.create({
      data: {
        stationId,
        userId,
        tipo: dto.tipo,
        descricao: dto.descricao,
      },
      include: {
        user: { select: { id: true, nome: true } },
        station: { select: { id: true, nome: true } },
      },
    });
  }

  async findAll(query: QueryReportDto) {
    const { status, tipo, page = 1, limit = 20 } = query;

    const where: any = {};

    if (status) where.status = status;
    if (tipo) where.tipo = tipo;

    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        include: {
          user: { select: { id: true, nome: true, email: true } },
          station: { select: { id: true, nome: true, cidade: true, estado: true } },
        },
        orderBy: { criadoEm: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.report.count({ where }),
    ]);

    return {
      data: reports,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateStatus(id: string, status: string) {
    const report = await this.prisma.report.findUnique({ where: { id } });

    if (!report) {
      throw new NotFoundException("Report não encontrado");
    }

    return this.prisma.report.update({
      where: { id },
      data: { status },
      include: {
        user: { select: { id: true, nome: true } },
        station: { select: { id: true, nome: true } },
      },
    });
  }
}
