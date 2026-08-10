import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const operadoras = await Promise.all([
    prisma.operator.create({
      data: {
        nome: "Eletrobras Distribuição",
        website: "https://www.eletrobras.com.br",
        telefone: "(11) 3265-1000",
        logoUrl: "https://example.com/logos/eletrobras.png",
      },
    }),
    prisma.operator.create({
      data: {
        nome: "Enel X Brasil",
        website: "https://www.enelx.com/br",
        telefone: "(11) 4002-8900",
        logoUrl: "https://example.com/logos/enelx.png",
      },
    }),
    prisma.operator.create({
      data: {
        nome: "Raízen Energia",
        website: "https://www.raizen.com.br",
        telefone: "(11) 3465-8000",
        logoUrl: "https://example.com/logos/raizen.png",
      },
    }),
  ]);

  console.log("Operadoras criadas:", operadoras.map((o) => o.nome));

  const estacoes = await Promise.all([
    prisma.chargingStation.create({
      data: {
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
        operadorId: operadoras[0].id,
        connectors: {
          create: [
            { tipoConector: "CCS2", potenciaKw: 150, quantidade: 4, pago: true, precoKwh: 1.25 },
            { tipoConector: "CHAdeMO", potenciaKw: 50, quantidade: 2, pago: true, precoKwh: 1.1 },
            { tipoConector: "Type2", potenciaKw: 22, quantidade: 6, pago: true, precoKwh: 0.95 },
          ],
        },
      },
    }),
    prisma.chargingStation.create({
      data: {
        nome: "Shopping Anália Franco",
        endereco: "Av. Celso Garcia, 2500",
        cidade: "São Paulo",
        estado: "SP",
        cep: "03310-000",
        latitude: -23.5285,
        longitude: -46.5726,
        tipoLocal: "shopping",
        acesso: "publico",
        horarioFunc: "10h-22h",
        status: "ativa",
        fonteDado: "openchargemap",
        verificado: true,
        operadorId: operadoras[1].id,
        connectors: {
          create: [
            { tipoConector: "CCS2", potenciaKw: 120, quantidade: 2, pago: true, precoKwh: 1.3 },
            { tipoConector: "Type2", potenciaKw: 22, quantidade: 4, pago: true, precoKwh: 1.0 },
          ],
        },
      },
    }),
    prisma.chargingStation.create({
      data: {
        nome: "Estação Vila Olímpia",
        endereco: "Rua Funchal, 263",
        cidade: "São Paulo",
        estado: "SP",
        cep: "04551-060",
        latitude: -23.5867,
        longitude: -46.6839,
        tipoLocal: "escritório",
        acesso: "restrito",
        horarioFunc: "08h-20h",
        status: "ativa",
        fonteDado: "cadastro_manual",
        verificado: false,
        operadorId: operadoras[2].id,
        connectors: {
          create: [
            { tipoConector: "CCS2", potenciaKw: 60, quantidade: 2, pago: false },
            { tipoConector: "CHAdeMO", potenciaKw: 50, quantidade: 1, pago: false },
          ],
        },
      },
    }),
    prisma.chargingStation.create({
      data: {
        nome: "Estação Pinheiros",
        endereco: "Rua dos Pinheiros, 870",
        cidade: "São Paulo",
        estado: "SP",
        cep: "05422-001",
        latitude: -23.5671,
        longitude: -46.6925,
        tipoLocal: "residencial",
        acesso: "publico",
        horarioFunc: "24h",
        status: "manutencao",
        fonteDado: "abrp",
        verificado: true,
        operadorId: operadoras[0].id,
        connectors: {
          create: [
            { tipoConector: "CCS2", potenciaKw: 250, quantidade: 2, pago: true, precoKwh: 1.5 },
            { tipoConector: "Type2", potenciaKw: 11, quantidade: 3, pago: true, precoKwh: 0.85 },
          ],
        },
      },
    }),
    prisma.chargingStation.create({
      data: {
        nome: "Estação Mooca",
        endereco: "Rua da Mooca, 1815",
        cidade: "São Paulo",
        estado: "SP",
        cep: "03050-000",
        latitude: -23.5603,
        longitude: -46.6003,
        tipoLocal: "estacionamento",
        acesso: "publico",
        horarioFunc: "06h-23h",
        status: "ativa",
        fonteDado: "cadastro_manual",
        verificado: true,
        operadorId: operadoras[1].id,
        connectors: {
          create: [
            { tipoConector: "CHAdeMO", potenciaKw: 100, quantidade: 1, pago: true, precoKwh: 1.15 },
            { tipoConector: "Type2", potenciaKw: 43, quantidade: 2, pago: true, precoKwh: 1.05 },
            { tipoConector: "CCS2", potenciaKw: 50, quantidade: 2, pago: true, precoKwh: 1.2 },
          ],
        },
      },
    }),
  ]);

  console.log("Estações criadas:", estacoes.map((e) => e.nome));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
