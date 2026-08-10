import { Test, TestingModule } from "@nestjs/testing";
import { AuthService } from "../auth.service";
import { PrismaService } from "../../prisma/prisma.service";
import { JwtService } from "@nestjs/jwt";
import { ConflictException, UnauthorizedException, ForbiddenException } from "@nestjs/common";
import * as bcrypt from "bcryptjs";

describe("AuthService", () => {
  let service: AuthService;
  let prismaMock: any;
  let jwtMock: any;

  const mockUser = {
    id: "uuid-1",
    nome: "Teste",
    email: "teste@email.com",
    tipo: "comum",
    telefone: "(11) 99999-0000",
    criadoEm: new Date(),
  };

  const mockUserWithHash = {
    ...mockUser,
    senhaHash: "",
  };

  beforeAll(async () => {
    mockUserWithHash.senhaHash = await bcrypt.hash("senha12345", 10);
  });

  beforeEach(async () => {
    prismaMock = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      refreshToken: {
        deleteMany: jest.fn(),
        create: jest.fn(),
      },
    };

    jwtMock = {
      signAsync: jest.fn().mockResolvedValue("mock-token"),
      verify: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaMock },
        { provide: JwtService, useValue: jwtMock },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe("register", () => {
    it("deve registrar um novo usuário", async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue(mockUser);

      const result = await service.register({
        nome: "Teste",
        email: "teste@email.com",
        senha: "senha12345",
      });

      expect(result.user).toEqual(mockUser);
      expect(result.token).toBe("mock-token");
      expect(result.refreshToken).toBe("mock-token");
      expect(prismaMock.user.create).toHaveBeenCalled();
    });

    it("deve lançar erro se email já existir", async () => {
      prismaMock.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        service.register({
          nome: "Teste",
          email: "teste@email.com",
          senha: "senha12345",
        }),
      ).rejects.toThrow(ConflictException);
    });

    it("deve hashear a senha antes de salvar", async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue(mockUser);

      await service.register({
        nome: "Teste",
        email: "teste@email.com",
        senha: "senha12345",
      });

      const createArg = prismaMock.user.create.mock.calls[0][0].data;
      expect(createArg.senhaHash).not.toBe("senha12345");
      expect(createArg.senhaHash).toMatch(/^\$2[aby]?\$/);
      const validHash = await bcrypt.compare("senha12345", createArg.senhaHash);
      expect(validHash).toBe(true);
    });

    it("deve definir tipo como comum por padrao", async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue(mockUser);

      await service.register({
        nome: "Teste",
        email: "teste@email.com",
        senha: "senha12345",
      });

      const createArg = prismaMock.user.create.mock.calls[0][0].data;
      expect(createArg.tipo).toBe("comum");
    });

    it("deve aceitar tipo operador no registro", async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue(mockUser);

      await service.register({
        nome: "Operador",
        email: "op@email.com",
        senha: "senha12345",
        tipo: "operador",
      });

      const createArg = prismaMock.user.create.mock.calls[0][0].data;
      expect(createArg.tipo).toBe("operador");
    });
  });

  describe("login", () => {
    it("deve retornar tokens com credenciais válidas", async () => {
      prismaMock.user.findUnique.mockResolvedValue(mockUserWithHash);

      const result = await service.login({
        email: "teste@email.com",
        senha: "senha12345",
      });

      expect(result.user.email).toBe(mockUser.email);
      expect(result.token).toBe("mock-token");
    });

    it("deve lançar erro se usuário não existir", async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login({ email: "inexistente@email.com", senha: "senha12345" }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("deve lançar erro se senha estiver incorreta", async () => {
      prismaMock.user.findUnique.mockResolvedValue(mockUserWithHash);

      await expect(
        service.login({ email: "teste@email.com", senha: "senhaerrada" }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe("refresh", () => {
    it("deve retornar novos tokens com refresh token válido", async () => {
      jwtMock.verify.mockReturnValue({ sub: mockUser.id, email: mockUser.email, tipo: mockUser.tipo });
      prismaMock.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.refresh("valid-refresh-token");

      expect(result.user).toEqual(mockUser);
      expect(result.token).toBe("mock-token");
    });

    it("deve lançar erro com refresh token inválido", async () => {
      jwtMock.verify.mockImplementation(() => {
        throw new Error("Invalid token");
      });

      await expect(service.refresh("invalid-token")).rejects.toThrow(ForbiddenException);
    });

    it("deve lançar erro se usuário não for encontrado", async () => {
      jwtMock.verify.mockReturnValue({ sub: "uuid-inexistente", email: "x@x.com", tipo: "comum" });
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(service.refresh("token")).rejects.toThrow(ForbiddenException);
    });
  });

  describe("getMe", () => {
    it("deve retornar dados do usuário", async () => {
      prismaMock.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.getMe(mockUser.id);

      expect(result).toEqual(mockUser);
    });

    it("deve lançar erro se usuário não existir", async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await expect(service.getMe("uuid-inexistente")).rejects.toThrow(UnauthorizedException);
    });
  });
});
