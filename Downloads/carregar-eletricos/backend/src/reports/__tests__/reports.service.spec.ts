import { Test, TestingModule } from "@nestjs/testing";
import { ReportsService } from "../reports.service";
import { PrismaService } from "../../prisma/prisma.service";
import { NotFoundException } from "@nestjs/common";

describe("ReportsService", () => {
  let service: ReportsService;
  let prismaMock: any;

  const mockStation = { id: "uuid-station-1", deletadoEm: null, nome: "Estação Paulista" };
  const mockUser = { id: "uuid-user-1", nome: "Usuário Teste" };
  const mockReport = {
    id: "uuid-report-1",
    stationId: mockStation.id,
    userId: mockUser.id,
    tipo: "quebrado",
    descricao: "Conector danificado",
    status: "pendente",
    criadoEm: new Date(),
  };

  beforeEach(async () => {
    prismaMock = {
      chargingStation: { findFirst: jest.fn() },
      report: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
  });

  describe("create", () => {
    it("deve criar um report", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(mockStation);
      prismaMock.report.create.mockResolvedValue({
        ...mockReport,
        user: mockUser,
        station: { id: mockStation.id, nome: mockStation.nome },
      });

      const result = await service.create(mockStation.id, mockUser.id, {
        tipo: "quebrado",
        descricao: "Conector danificado",
      });

      expect(result.tipo).toBe("quebrado");
      expect(prismaMock.report.create).toHaveBeenCalled();
    });

    it("deve lançar NotFoundException se estação não existir", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(null);

      await expect(
        service.create("uuid-inexistente", mockUser.id, { tipo: "quebrado" }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("findAll", () => {
    it("deve retornar reports paginados", async () => {
      prismaMock.report.findMany.mockResolvedValue([mockReport]);
      prismaMock.report.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it("deve filtrar por status", async () => {
      prismaMock.report.findMany.mockResolvedValue([]);
      prismaMock.report.count.mockResolvedValue(0);

      await service.findAll({ status: "resolvido" });

      const whereArg = prismaMock.report.findMany.mock.calls[0][0].where;
      expect(whereArg.status).toBe("resolvido");
    });

    it("deve filtrar por tipo", async () => {
      prismaMock.report.findMany.mockResolvedValue([]);
      prismaMock.report.count.mockResolvedValue(0);

      await service.findAll({ tipo: "nao_existe" });

      const whereArg = prismaMock.report.findMany.mock.calls[0][0].where;
      expect(whereArg.tipo).toBe("nao_existe");
    });
  });

  describe("updateStatus", () => {
    it("deve atualizar status do report", async () => {
      prismaMock.report.findUnique.mockResolvedValue(mockReport);
      prismaMock.report.update.mockResolvedValue({ ...mockReport, status: "resolvido" });

      const result = await service.updateStatus(mockReport.id, "resolvido");

      expect(result.status).toBe("resolvido");
    });

    it("deve lançar NotFoundException se report não existir", async () => {
      prismaMock.report.findUnique.mockResolvedValue(null);

      await expect(service.updateStatus("uuid-inexistente", "resolvido")).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
