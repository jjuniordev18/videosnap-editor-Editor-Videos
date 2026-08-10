import { Test, TestingModule } from "@nestjs/testing";
import { StationsService, haversine } from "../stations.service";
import { PrismaService } from "../../prisma/prisma.service";
import { ReviewsService } from "../../reviews/reviews.service";
import { NotFoundException } from "@nestjs/common";

describe("haversine formula", () => {
  it("SP para RJ deve ser ~360km", () => {
    const sp = { lat: -23.5505, lng: -46.6333 };
    const rj = { lat: -22.9068, lng: -43.1729 };
    const distance = haversine(sp.lat, sp.lng, rj.lat, rj.lng);
    expect(distance).toBeGreaterThan(350000);
    expect(distance).toBeLessThan(370000);
  });

  it("SP para Curitiba deve ser ~339km", () => {
    const sp = { lat: -23.5505, lng: -46.6333 };
    const curitiba = { lat: -25.4284, lng: -49.2733 };
    const distance = haversine(sp.lat, sp.lng, curitiba.lat, curitiba.lng);
    expect(distance).toBeGreaterThan(335000);
    expect(distance).toBeLessThan(345000);
  });

  it("SP para Belo Horizonte deve ser ~491km", () => {
    const sp = { lat: -23.5505, lng: -46.6333 };
    const bh = { lat: -19.9167, lng: -43.9345 };
    const distance = haversine(sp.lat, sp.lng, bh.lat, bh.lng);
    expect(distance).toBeGreaterThan(485000);
    expect(distance).toBeLessThan(500000);
  });

  it("mesmo ponto deve retornar 0", () => {
    const distance = haversine(-23.5505, -46.6333, -23.5505, -46.6333);
    expect(distance).toBe(0);
  });

  it("pontos muito proximos devem ter poucos metros", () => {
    const distance = haversine(-23.5505, -46.6333, -23.5506, -46.6334);
    expect(distance).toBeGreaterThan(0);
    expect(distance).toBeLessThan(200);
  });

  it("eixo Norte-Sul deve funcionar corretamente", () => {
    const distance = haversine(0, 0, 1, 0);
    expect(distance).toBeGreaterThan(110000);
    expect(distance).toBeLessThan(112000);
  });

  it("eixo Leste-Oeste deve funcionar corretamente", () => {
    const distance = haversine(0, 0, 0, 1);
    expect(distance).toBeGreaterThan(110000);
    expect(distance).toBeLessThan(112000);
  });
});

describe("StationsService", () => {
  let service: StationsService;
  let prismaMock: any;
  let reviewsMock: any;

  const mockStation = {
    id: "uuid-station-1",
    nome: "Estação Paulista",
    endereco: "Av. Paulista, 1000",
    cidade: "São Paulo",
    estado: "SP",
    cep: "01310-100",
    latitude: -23.5613,
    longitude: -46.6562,
    tipoLocal: "comercial",
    acesso: "publico",
    horarioFunc: "24h",
    status: "ativa",
    fonteDado: "cadastro_manual",
    verificado: true,
    deletadoEm: null,
    criadoEm: new Date(),
    atualizadoEm: new Date(),
    operadorId: null,
  };

  const mockStationWithRelations = {
    ...mockStation,
    connectors: [
      { id: "uuid-conn-1", tipoConector: "CCS2", potenciaKw: 150, quantidade: 4, pago: true, precoKwh: 1.25, stationId: mockStation.id },
    ],
    operador: null,
    _count: { reviews: 0 },
  };

  beforeEach(async () => {
    prismaMock = {
      chargingStation: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        count: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    };

    reviewsMock = {
      getStationRating: jest.fn().mockResolvedValue({ mediaNota: 4.5, totalAvaliacoes: 10 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StationsService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: ReviewsService, useValue: reviewsMock },
      ],
    }).compile();

    service = module.get<StationsService>(StationsService);
  });

  describe("findAll", () => {
    it("deve retornar estações paginadas", async () => {
      prismaMock.chargingStation.findMany.mockResolvedValue([mockStationWithRelations]);
      prismaMock.chargingStation.count.mockResolvedValue(1);

      const result = await service.findAll({ page: 1, limit: 20 });

      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
      expect(result.meta.page).toBe(1);
    });

    it("deve filtrar por status", async () => {
      prismaMock.chargingStation.findMany.mockResolvedValue([]);
      prismaMock.chargingStation.count.mockResolvedValue(0);

      await service.findAll({ status: "manutencao" });

      const whereArg = prismaMock.chargingStation.findMany.mock.calls[0][0].where;
      expect(whereArg.status).toBe("manutencao");
      expect(whereArg.deletadoEm).toBeNull();
    });

    it("deve filtrar por conector", async () => {
      prismaMock.chargingStation.findMany.mockResolvedValue([]);
      prismaMock.chargingStation.count.mockResolvedValue(0);

      await service.findAll({ connector: "CCS2" });

      const whereArg = prismaMock.chargingStation.findMany.mock.calls[0][0].where;
      expect(whereArg.connectors).toEqual({ some: { tipoConector: "CCS2" } });
    });

    it("deve calcular distância com Haversine quando lat/lng fornecidos", async () => {
      prismaMock.chargingStation.findMany.mockResolvedValue([mockStationWithRelations]);
      prismaMock.chargingStation.count.mockResolvedValue(1);

      const result = await service.findAll({
        lat: -23.5613,
        lng: -46.6562,
        radius: 1000,
      });

      const station = result.data[0] as any;
      expect(station).toHaveProperty("distance");
      expect(station.distance).toBeCloseTo(0, 0);
    });

    it("deve filtrar estações dentro do raio", async () => {
      const farStation = {
        ...mockStationWithRelations,
        latitude: -20.0,
        longitude: -40.0,
      };
      prismaMock.chargingStation.findMany.mockResolvedValue([mockStationWithRelations, farStation]);
      prismaMock.chargingStation.count.mockResolvedValue(2);

      const result = await service.findAll({
        lat: -23.5613,
        lng: -46.6562,
        radius: 1000,
      });

      expect(result.data).toHaveLength(1);
    });
  });

  describe("findByBbox", () => {
    it("deve retornar estações dentro do bounding box", async () => {
      prismaMock.chargingStation.findMany.mockResolvedValue([mockStationWithRelations]);

      const result = await service.findByBbox({
        minLat: -24.0,
        minLng: -47.0,
        maxLat: -23.0,
        maxLng: -46.0,
      });

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe("findOne", () => {
    it("deve retornar estação por id com mediaNota e totalAvaliacoes", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue({
        ...mockStationWithRelations,
        reviews: [],
        operador: null,
      });

      const result = await service.findOne(mockStation.id);

      expect(result.id).toBe(mockStation.id);
      expect(result.connectors).toHaveLength(1);
      expect(result.mediaNota).toBe(4.5);
      expect(result.totalAvaliacoes).toBe(10);
      expect(reviewsMock.getStationRating).toHaveBeenCalledWith(mockStation.id);
    });

    it("deve lançar NotFoundException se não encontrar", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(null);

      await expect(service.findOne("uuid-inexistente")).rejects.toThrow(NotFoundException);
    });
  });

  describe("findNearby", () => {
    it("deve retornar estações ordenadas por distância", async () => {
      const closeStation = { ...mockStationWithRelations, latitude: -23.562, longitude: -46.657 };
      const farStation = { ...mockStationWithRelations, id: "uuid-2", latitude: -23.5, longitude: -46.7 };

      prismaMock.chargingStation.findMany.mockResolvedValue([closeStation, farStation]);

      const result = await service.findNearby({ lat: -23.5613, lng: -46.6562, limit: 10 });

      expect(result.data).toHaveLength(2);
      expect(result.data[0].distance).toBeLessThanOrEqual(result.data[1].distance);
    });

    it("deve limitar resultados", async () => {
      const stations = Array.from({ length: 15 }, (_, i) => ({
        ...mockStationWithRelations,
        id: `uuid-${i}`,
        latitude: -23.56 + i * 0.001,
        longitude: -46.65 + i * 0.001,
      }));

      prismaMock.chargingStation.findMany.mockResolvedValue(stations);

      const result = await service.findNearby({ lat: -23.5613, lng: -46.6562, limit: 5 });

      expect(result.data).toHaveLength(5);
    });
  });

  describe("create", () => {
    it("deve criar uma estação com conectores", async () => {
      prismaMock.chargingStation.create.mockResolvedValue(mockStationWithRelations);

      const result = await service.create({
        nome: "Estação Paulista",
        endereco: "Av. Paulista, 1000",
        cidade: "São Paulo",
        estado: "SP",
        cep: "01310-100",
        latitude: -23.5613,
        longitude: -46.6562,
        tipoLocal: "comercial",
        acesso: "publico",
        horarioFunc: "24h",
        connectors: [
          { tipoConector: "CCS2", potenciaKw: 150, quantidade: 4, pago: true, precoKwh: 1.25 },
        ],
      });

      expect(result).toEqual(mockStationWithRelations);
      expect(prismaMock.chargingStation.create).toHaveBeenCalled();
    });
  });

  describe("update", () => {
    it("deve atualizar uma estação existente", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(mockStation);
      prismaMock.chargingStation.update.mockResolvedValue({ ...mockStation, nome: "Nova Estação" });

      const result = await service.update(mockStation.id, { nome: "Nova Estação" });

      expect(result.nome).toBe("Nova Estação");
    });

    it("deve lançar NotFoundException se estação não existir", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(null);

      await expect(service.update("uuid-inexistente", { nome: "X" })).rejects.toThrow(NotFoundException);
    });
  });

  describe("remove", () => {
    it("deve fazer soft delete da estação", async () => {
      const now = new Date();
      prismaMock.chargingStation.findFirst.mockResolvedValue(mockStation);
      prismaMock.chargingStation.update.mockResolvedValue({ ...mockStation, deletadoEm: now });

      const result = await service.remove(mockStation.id);

      expect(result.deletadoEm).toBe(now);
      const updateArg = prismaMock.chargingStation.update.mock.calls[0][0];
      expect(updateArg.data.deletadoEm).toBeInstanceOf(Date);
    });

    it("deve lançar NotFoundException se estação não existir", async () => {
      prismaMock.chargingStation.findFirst.mockResolvedValue(null);

      await expect(service.remove("uuid-inexistente")).rejects.toThrow(NotFoundException);
    });
  });
});
