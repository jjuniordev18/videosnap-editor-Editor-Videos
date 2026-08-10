import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import * as request from "supertest";
import { AppModule } from "../src/app.module";

describe("AppController (e2e)", () => {
  let app: INestApplication;
  let jwtToken: string;
  let stationId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      })
    );
    await app.init();
  }, 30000);

  afterAll(async () => {
    await app.close();
  });

  describe("Auth", () => {
    const testUser = {
      email: "e2e@test.com",
      password: "Test1234",
      nome: "Usuário E2E",
      tipo: "comum",
    };

    it("/auth/register (POST) - novo usuário", () => {
      return request(app.getHttpServer())
        .post("/auth/register")
        .send(testUser)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty("id");
          expect(res.body.email).toBe(testUser.email);
          expect(res.body.nome).toBe(testUser.nome);
          expect(res.body).not.toHaveProperty("password");
        });
    });

    it("/auth/register (POST) - email duplicado", () => {
      return request(app.getHttpServer())
        .post("/auth/register")
        .send(testUser)
        .expect(409);
    });

    it("/auth/login (POST) - credenciais válidas", () => {
      return request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: testUser.email, password: testUser.password })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("token");
          jwtToken = res.body.token;
        });
    });

    it("/auth/login (POST) - credenciais inválidas", () => {
      return request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: testUser.email, password: "wrongpassword" })
        .expect(401);
    });

    it("/auth/me (GET) - usuário autenticado", () => {
      return request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", `Bearer ${jwtToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.email).toBe(testUser.email);
        });
    });

    it("/auth/me (GET) - sem token", () => {
      return request(app.getHttpServer()).get("/auth/me").expect(401);
    });
  });

  describe("Stations", () => {
    const testStation = {
      nome: "Estação E2E Test",
      latitude: -23.5505,
      longitude: -46.6333,
      potencia: 50,
      tipo: "DC_RAPIDO",
      operador: "Operador E2E",
      endereco: "Rua E2E, 123",
    };

    it("/stations (POST) - criar estação", () => {
      return request(app.getHttpServer())
        .post("/stations")
        .set("Authorization", `Bearer ${jwtToken}`)
        .send(testStation)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty("id");
          expect(res.body.nome).toBe(testStation.nome);
          expect(res.body.latitude).toBe(testStation.latitude);
          expect(res.body.longitude).toBe(testStation.longitude);
          stationId = res.body.id;
        });
    });

    it("/stations (POST) - dados inválidos", () => {
      return request(app.getHttpServer())
        .post("/stations")
        .set("Authorization", `Bearer ${jwtToken}`)
        .send({ nome: "Sem latitude" })
        .expect(400);
    });

    it("/stations (GET) - listar estações", () => {
      return request(app.getHttpServer())
        .get("/stations")
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });

    it("/stations/nearby (GET) - estações próximas", () => {
      return request(app.getHttpServer())
        .get("/stations/nearby")
        .query({ lat: -23.5505, lng: -46.6333, radius: 10 })
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it("/stations/:id (GET) - detalhes da estação", () => {
      return request(app.getHttpServer())
        .get(`/stations/${stationId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(stationId);
          expect(res.body.nome).toBe(testStation.nome);
        });
    });

    it("/stations/:id (GET) - estação inexistente", () => {
      return request(app.getHttpServer())
        .get("/stations/99999")
        .expect(404);
    });
  });

  describe("Reviews", () => {
    const testReview = {
      rating: 5,
      comment: "Excelente estação E2E!",
    };

    it("/reviews (POST) - criar review", () => {
      return request(app.getHttpServer())
        .post("/reviews")
        .set("Authorization", `Bearer ${jwtToken}`)
        .send({ ...testReview, stationId })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty("id");
          expect(res.body.rating).toBe(testReview.rating);
          expect(res.body.comment).toBe(testReview.comment);
        });
    });

    it("/reviews (POST) - review duplicado", () => {
      return request(app.getHttpServer())
        .post("/reviews")
        .set("Authorization", `Bearer ${jwtToken}`)
        .send({ ...testReview, stationId })
        .expect(409);
    });

    it("/reviews/station/:stationId (GET) - reviews da estação", () => {
      return request(app.getHttpServer())
        .get(`/reviews/station/${stationId}`)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBe(1);
          expect(res.body[0].rating).toBe(testReview.rating);
        });
    });
  });

  describe("Reports", () => {
    const testReport = {
      tipo: "EQUIPAMENTO_FORA",
      description: "Equipamento fora do ar (E2E)",
      stationId,
    };

    it("/reports (POST) - criar report", () => {
      return request(app.getHttpServer())
        .post("/reports")
        .set("Authorization", `Bearer ${jwtToken}`)
        .send(testReport)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty("id");
          expect(res.body.tipo).toBe(testReport.tipo);
          expect(res.body.status).toBe("PENDENTE");
        });
    });

    it("/reports (GET) - listar reports (admin only)", () => {
      return request(app.getHttpServer())
        .get("/reports")
        .set("Authorization", `Bearer ${jwtToken}`)
        .expect(403);
    });
  });
});
