import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
  InternalServerErrorException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

interface TokenPayload {
  sub: string;
  email: string;
  tipo: string;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    try {
      const exists = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (exists) {
        throw new ConflictException("Email ja cadastrado");
      }

      const senhaHash = await bcrypt.hash(dto.senha, 10);

      const user = await this.prisma.user.create({
        data: {
          nome: dto.nome,
          email: dto.email,
          senhaHash,
          telefone: dto.telefone,
          tipo: dto.tipo || "comum",
        },
        select: { id: true, nome: true, email: true, tipo: true, telefone: true, criadoEm: true },
      });

      const tokens = await this.generateTokens(user.id, user.email, user.tipo);
      await this.storeRefreshToken(user.id, tokens.refreshToken);

      return { user, ...tokens };
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new ConflictException("Email ja cadastrado");
        }
      }
      throw new InternalServerErrorException("Erro ao criar conta");
    }
  }

  async login(dto: LoginDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });

      if (!user) {
        throw new UnauthorizedException("Credenciais invalidas");
      }

      const senhaValida = await bcrypt.compare(dto.senha, user.senhaHash);

      if (!senhaValida) {
        throw new UnauthorizedException("Credenciais invalidas");
      }

      const tokens = await this.generateTokens(user.id, user.email, user.tipo);
      await this.storeRefreshToken(user.id, tokens.refreshToken);

      return {
        user: {
          id: user.id,
          nome: user.nome,
          email: user.email,
          tipo: user.tipo,
          telefone: user.telefone,
          criadoEm: user.criadoEm,
        },
        ...tokens,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new InternalServerErrorException("Erro ao fazer login");
    }
  }

  async refresh(refreshToken: string) {
    try {
      const payload = this.jwtService.verify<TokenPayload>(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || "carregar-eletricos-refresh-secret",
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, nome: true, email: true, tipo: true, telefone: true, criadoEm: true },
      });

      if (!user) {
        throw new ForbiddenException("Usuario nao encontrado");
      }

      const tokens = await this.generateTokens(user.id, user.email, user.tipo);
      await this.storeRefreshToken(user.id, tokens.refreshToken);

      return { user, ...tokens };
    } catch {
      throw new ForbiddenException("Refresh token invalido ou expirado");
    }
  }

  async getMe(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, nome: true, email: true, tipo: true, telefone: true, criadoEm: true },
      });

      if (!user) {
        throw new UnauthorizedException("Usuario nao encontrado");
      }

      return user;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new InternalServerErrorException("Erro ao buscar usuario");
    }
  }

  async deleteAccount(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new UnauthorizedException("Usuario nao encontrado");
      }

      await this.prisma.$transaction([
        this.prisma.refreshToken.deleteMany({ where: { userId } }),
        this.prisma.review.deleteMany({ where: { userId } }),
        this.prisma.report.deleteMany({ where: { userId } }),
        this.prisma.user.delete({ where: { id: userId } }),
      ]);

      return { message: "Conta excluida com sucesso" };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new InternalServerErrorException("Erro ao excluir conta");
    }
  }

  private async generateTokens(sub: string, email: string, tipo: string) {
    const payload: TokenPayload = { sub, email, tipo };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        expiresIn: "15m",
        secret: process.env.JWT_SECRET || "carregar-eletricos-secret-key",
      }),
      this.jwtService.signAsync(payload, {
        expiresIn: "7d",
        secret: process.env.JWT_REFRESH_SECRET || "carregar-eletricos-refresh-secret",
      }),
    ]);

    return { token: accessToken, refreshToken };
  }

  private async storeRefreshToken(userId: string, refreshToken: string) {
    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      await this.prisma.refreshToken.deleteMany({ where: { userId } });

      await this.prisma.refreshToken.create({
        data: { userId, token: refreshToken, expiresAt },
      });
    } catch {
      throw new InternalServerErrorException("Erro ao armazenar refresh token");
    }
  }
}
