import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

interface Stats {
  totalEstacoes: number;
  totalUsuarios: number;
  totalAvaliacoes: number;
  reportesAbertos: number;
}

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const [stations, users, reviews, reports] = await Promise.all([
        api.get('/stations?limit=1'),
        api.get('/auth/me').catch(() => ({ data: { total: 0 } })),
        api.get('/stations?limit=1').catch(() => ({ data: { total: 0 } })),
        api.get('/reports?status=aberto&limit=1').catch(() => ({ data: { total: 0 } })),
      ]);
      return {
        totalEstacoes: stations.data.total || 0,
        totalUsuarios: users.data.total || 0,
        totalAvaliacoes: reviews.data.total || 0,
        reportesAbertos: reports.data.total || 0,
      };
    },
  });

  if (isLoading) {
    return <div className="text-center py-8">Carregando...</div>;
  }

  const cards = [
    { label: 'Estacoes', value: stats?.totalEstacoes || 0, color: 'bg-green-500', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z' },
    { label: 'Usuarios', value: stats?.totalUsuarios || 0, color: 'bg-blue-500', icon: 'M12 4.354a4 4 0 110 7.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
    { label: 'Avaliacoes', value: stats?.totalAvaliacoes || 0, color: 'bg-yellow-500', icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z' },
    { label: 'Reportes Abertos', value: stats?.reportesAbertos || 0, color: 'bg-red-500', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-4">
              <div className={`${card.color} p-3 rounded-lg`}>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} />
                </svg>
              </div>
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-800">{card.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
