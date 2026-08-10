import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const API_URL = "https://api.openchargemap.io/v3/poi";
const API_KEY = process.env.OPENCHARGEMAP_API_KEY || "";
const EARTH_RADIUS_M = 6371000;
const DUPLICATE_THRESHOLD_M = 50;
const NAME_SIMILARITY_THRESHOLD = 0.8;

interface OcmPoi {
  AddressInfo?: {
    Title?: string;
    Latitude?: number;
    Longitude?: number;
    AddressLine1?: string;
    Town?: string;
    StateOrProvince?: string;
    Postcode?: string;
  };
  OperatorInfo?: {
    Title?: string;
    WebsiteURL?: string;
    PhonePrimaryContact?: string;
  };
  Connections?: Array<{
    ConnectionType?: { Title?: string };
    PowerKW?: number;
    Quantity?: number;
    Level?: { Title?: string };
  }>;
  UsageType?: { Title?: string };
  StatusType?: { Title?: string };
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

function nameSimilarity(a: string, b: string): number {
  const normalize = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const na = normalize(a);
  const nb = normalize(b);
  if (na === nb) return 1;
  const maxLen = Math.max(na.length, nb.length);
  if (maxLen === 0) return 1;
  return 1 - levenshteinDistance(na, nb) / maxLen;
}

function normalizeConnectorType(title?: string): string {
  if (!title) return "OUTRO";
  const t = title.toLowerCase();
  if (t.includes("type 2") || t.includes("type2") || t.includes("mennekes")) return "TIPO2";
  if (t.includes("ccs") || t.includes("combo")) return "CCS2";
  if (t.includes("chademo")) return "CHADEMO";
  if (t.includes("tesla")) return "TESLA";
  if (t.includes("type 1") || t.includes("type1") || t.includes("j1772")) return "TIPO1";
  if (t.includes("gb/t")) return "GBT";
  if (t.includes("schuko") || t.includes("cee")) return "AC_NORMAL";
  return "OUTRO";
}

function mapUsageType(title?: string): string {
  if (!title) return "publico";
  const t = title.toLowerCase();
  if (t.includes("public")) return "publico";
  if (t.includes("private") || t.includes("restrit")) return "restrito";
  if (t.includes("membership")) return "membresia";
  return "publico";
}

function mapStatusType(title?: string): string {
  if (!title) return "ativa";
  const t = title.toLowerCase();
  if (t.includes("operational") || t.includes("active")) return "ativa";
  if (t.includes("not operational") || t.includes("closed")) return "inativa";
  if (t.includes("planned")) return "planejada";
  if (t.includes("temporary")) return "manutencao";
  return "ativa";
}

async function fetchOcmData(): Promise<OcmPoi[]> {
  if (!API_KEY) {
    console.error("ERRO: OPENCHARGEMAP_API_KEY nao configurada.");
    console.error("Registre-se em https://openchargemap.org e crie uma chave em 'My Apps'.");
    console.error("Adicione a chave ao arquivo .env: OPENCHARGEMAP_API_KEY=sua-chave");
    throw new Error("API key obrigatoria. Veja instrucoes acima.");
  }
  console.log("Buscando dados da Open Charge Map API...");
  const params = new URLSearchParams({
    countrycode: "BR",
    maxresults: "10000",
    output: "json",
    verbose: "false",
  });
  const headers: Record<string, string> = {};
  headers["X-API-Key"] = API_KEY;
  const response = await fetch(`${API_URL}?${params.toString()}`, { headers });
  if (!response.ok) {
    throw new Error(`Erro na API: ${response.status} ${response.statusText}`);
  }
  const data = (await response.json()) as OcmPoi[];
  console.log(`Recebidos ${data.length} registros da API`);
  return data;
}

function mapPoiToStation(poi: OcmPoi) {
  const info = poi.AddressInfo;
  if (!info?.Latitude || !info?.Longitude) return null;
  return {
    nome: info.Title || "Estacao sem nome",
    endereco: info.AddressLine1 || "",
    cidade: info.Town || "",
    estado: info.StateOrProvince || "",
    cep: info.Postcode || "",
    latitude: info.Latitude,
    longitude: info.Longitude,
    tipoLocal: "publico",
    acesso: mapUsageType(poi.UsageType?.Title),
    horarioFunc: "24h",
    status: mapStatusType(poi.StatusType?.Title),
    fonteDado: "openchargemap",
    verificado: false,
    operadorNome: poi.OperatorInfo?.Title || null,
    operadorWebsite: poi.OperatorInfo?.WebsiteURL || null,
    operadorTelefone: poi.OperatorInfo?.PhonePrimaryContact || null,
    connectors: (poi.Connections || [])
      .filter((c) => c.ConnectionType?.Title || c.PowerKW)
      .map((c) => ({
        tipoConector: normalizeConnectorType(c.ConnectionType?.Title),
        potenciaKw: c.PowerKW || 0,
        quantidade: c.Quantity || 1,
        pago: false,
      })),
  };
}

type StationData = ReturnType<typeof mapPoiToStation>;

async function findDuplicate(
  station: NonNullable<StationData>,
): Promise<string | null> {
  const existing = await prisma.chargingStation.findMany({
    where: { deletadoEm: null },
    select: { id: true, nome: true, latitude: true, longitude: true },
    take: 5000,
  });
  for (const ex of existing) {
    const dist = haversine(
      station.latitude,
      station.longitude,
      ex.latitude,
      ex.longitude,
    );
    if (dist < DUPLICATE_THRESHOLD_M) {
      const sim = nameSimilarity(station.nome, ex.nome);
      if (sim >= NAME_SIMILARITY_THRESHOLD) {
        return ex.id;
      }
    }
  }
  return null;
}

async function upsertOperator(
  nome: string | null,
  website: string | null,
  telefone: string | null,
): Promise<string | null> {
  if (!nome) return null;
  const existing = await prisma.operator.findFirst({ where: { nome } });
  if (existing) return existing.id;
  const op = await prisma.operator.create({
    data: { nome, website, telefone },
  });
  return op.id;
}

async function importData() {
  const stats = { inseridos: 0, atualizados: 0, ignorados: 0, erros: 0 };
  try {
    const pois = await fetchOcmData();
    const validPois = pois.filter(
      (p) => p.AddressInfo?.Latitude && p.AddressInfo?.Longitude,
    );
    console.log(`${validPois.length} pois com coordenadas validas`);
    for (let i = 0; i < validPois.length; i++) {
      const poi = validPois[i];
      const station = mapPoiToStation(poi);
      if (!station) {
        stats.ignorados++;
        continue;
      }
      try {
        const operadorId = await upsertOperator(
          station.operadorNome,
          station.operadorWebsite,
          station.operadorTelefone,
        );
        const existingId = await findDuplicate(station);
        if (existingId) {
          await prisma.chargingStation.update({
            where: { id: existingId },
            data: {
              nome: station.nome,
              endereco: station.endereco,
              cidade: station.cidade,
              estado: station.estado,
              latitude: station.latitude,
              longitude: station.longitude,
              operadorId,
            },
          });
          stats.atualizados++;
        } else {
          const created = await prisma.chargingStation.create({
            data: {
              nome: station.nome,
              endereco: station.endereco,
              cidade: station.cidade,
              estado: station.estado,
              cep: station.cep,
              latitude: station.latitude,
              longitude: station.longitude,
              tipoLocal: station.tipoLocal,
              acesso: station.acesso,
              horarioFunc: station.horarioFunc,
              status: station.status,
              fonteDado: station.fonteDado,
              verificado: station.verificado,
              operadorId,
              connectors: {
                create: station.connectors.map((c) => ({
                  tipoConector: c.tipoConector,
                  potenciaKw: c.potenciaKw,
                  quantidade: c.quantidade,
                  pago: c.pago,
                })),
              },
            },
          });
          if (station.connectors.length === 0) {
            await prisma.connector.create({
              data: {
                stationId: created.id,
                tipoConector: "OUTRO",
                potenciaKw: 0,
                quantidade: 1,
                pago: false,
              },
            });
          }
          stats.inseridos++;
        }
        if ((i + 1) % 100 === 0) {
          console.log(`Progresso: ${i + 1}/${validPois.length}`);
        }
      } catch (err) {
        stats.erros++;
        if (stats.erros <= 5) {
          console.error(`Erro ao processar poi ${i}:`, err);
        }
      }
    }
    console.log("\n=== IMPORTACAO FINALIZADA ===");
    console.log(`Inseridos:   ${stats.inseridos}`);
    console.log(`Atualizados: ${stats.atualizados}`);
    console.log(`Ignorados:   ${stats.ignorados}`);
    console.log(`Erros:       ${stats.erros}`);
    console.log(`Total:       ${stats.inseridos + stats.atualizados + stats.ignorados + stats.erros}`);
  } catch (err) {
    console.error("Erro fatal na importacao:", err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

importData();
