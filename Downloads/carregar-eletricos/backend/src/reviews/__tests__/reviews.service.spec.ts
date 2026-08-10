import { Test, TestingModule } from "@nestjs/testing";
import { ReviewsService } from "../reviews.service";
import { PrismaService } from "../../prisma/prisma.service";
import { NotFoundException, ConflictException } from "@nestjs/common";

describe("ReviewsService", () => {
  let service: ReviewsService;
  let prismaMock: any;

  const mockStation = { id: "uuid-station-1", deletadoEm: null };
  const mockUser = { id: "uuid-user-1", nome: "Usuário Teste" };
  const mockReview = {
    id: "uuid-review-1",
    stationId: mockStation.id,
    userId: mockUser.id,
    nota: 4,
    comentario: "Boa estação",
    fotoUrls: [],
    criadoEm: new Date(),
  };

  beforeEach(async () => {
    prismaMock = {
      chargingStation: { findFirst: jest.fn() },
      review: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        aggregate: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        { provide: PrismaService, useValue: prismaMock },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  describe("findAllByStation", () => {
    it("deve retornar reviews paginadas", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(mockStation);
      prismaMock.review.findMany.mockResolvedValue([{ ...mockReview, user: mockUser }]);
      prismaMock.review.count.mockResolvedValue(1);

      const result = await service.findAllByStation(mockStation.id, { page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it("deve lançar NotFoundException se estação não existir", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(null);

      await expect(
        service.findAllByStation("uuid-inexistente", {}),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("create", () => {
    it("deve criar uma review", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(mockStation);
      prismaMock.review.findUnique.mockResolvedValue(null);
      prismaMock.review.create.mockResolvedValue({ ...mockReview, user: mockUser });

      const result = await service.create(mockStation.id, mockUser.id, {
        nota: 4,
        comentario: "Boa estação",
      });

      expect(result.nota).toBe(4);
      expect(prismaMock.review.create).toHaveBeenCalled();
    });

    it("deve lançar ConflictException se usuário já avaliou", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(mockStation);
      prismaMock.review.findUnique.mockResolvedValue(mockReview);

      await expect(
        service.create(mockStation.id, mockUser.id, { nota: 5 }),
      ).rejects.toThrow(ConflictException);
    });

    it("deve lançar NotFoundException se estação não existir", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(null);

      await expect(
        service.create("uuid-inexistente", mockUser.id, { nota: 4 }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe("getStationRating", () => {
    it("deve retornar média e total de avaliações", async () => {
      prismaMock.review.aggregate.mockResolvedValue({
        _avg: { nota: 4.5 },
        _count: { nota: 10 },
      });

      const result = await service.getStationRating(mockStation.id);

      expect(result.mediaNota).toBe(4.5);
      expect(result.totalAvaliacoes).toBe(10);
    });

    it("deve retornar null quando não houver reviews", async () => {
      prismaMock.review.aggregate.mockResolvedValue({
        _avg: { nota: null },
        _count: { nota: 0 },
      });

      const result = await service.getStationRating(mockStation.id);

      expect(result.mediaNota).toBeNull();
      expect(result.totalAvaliacoes).toBe(0);
    });
  });
});
