import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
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
    const exists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (exists) {
      throw new ConflictException("Email já cadastrado");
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
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      throw new UnauthorizedException("Credenciais inválidas");
    }

    const senhaValida = await bcrypt.compare(dto.senha, user.senhaHash);

    if (!senhaValida) {
      throw new UnauthorizedException("Credenciais inválidas");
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
        throw new ForbiddenException("Usuário não encontrado");
      }

      const tokens = await this.generateTokens(user.id, user.email, user.tipo);
      await this.storeRefreshToken(user.id, tokens.refreshToken);

      return { user, ...tokens };
    } catch {
      throw new ForbiddenException("Refresh token inválido ou expirado");
    }
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, nome: true, email: true, tipo: true, telefone: true, criadoEm: true },
    });

    if (!user) {
      throw new UnauthorizedException("Usuário não encontrado");
    }

    return user;
  }

  async deleteAccount(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException("Usuário não encontrado");
    }

    await this.prisma.refreshToken.deleteMany({ where: { userId } });
    await this.prisma.review.deleteMany({ where: { userId } });
    await this.prisma.report.deleteMany({ where: { userId } });
    await this.prisma.user.delete({ where: { id: userId } });

    return { message: "Conta excluída com sucesso" };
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
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.deleteMany({ where: { userId } });

    await this.prisma.refreshToken.create({
      data: { userId, token: refreshToken, expiresAt },
    });
  }
}
