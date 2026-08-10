import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { Report } from '../types';

export default function Reports() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: async () => {
      const res = await api.get('/reports?limit=100');
      return res.data.data as Report[];
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/reports/${id}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reports'] }),
  });

  const handleResolve = (id: string) => {
    updateStatusMutation.mutateAsync({ id, status: 'resolvido' });
  };

  const handleIgnore = (id: string) => {
    updateStatusMutation.mutateAsync({ id, status: 'ignorado' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aberto': return 'bg-yellow-100 text-yellow-800';
      case 'resolvido': return 'bg-green-100 text-green-800';
      case 'ignorado': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTipoLabel = (tipo: string) => {
    const labels: Record<string, string> = {
      dados_desatualizados: 'Dados Desatualizados',
      estacao_fechada: 'Estacao Fechada',
      equipamento_danificado: 'Equipamento Danificado',
      falta_energia: 'Falta de Energia',
      localizacao_errada: 'Localizacao Errada',
      outro: 'Outro',
    };
    return labels[tipo] || tipo;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Reportes</h1>

      {isLoading ? (
        <div className="text-center py-8">Carregando...</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Tipo</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Descricao</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Data</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Acoes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data?.map((report) => (
                <tr key={report.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {getTipoLabel(report.tipo)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 max-w-xs truncate">
                    {report.descricao || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(report.criadoEm).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-4 py-3">
                    {report.status === 'aberto' && (
                      <>
                        <button
                          onClick={() => handleResolve(report.id)}
                          className="text-green-600 hover:text-green-800 mr-3"
                        >
                          Resolver
                        </button>
                        <button
                          onClick={() => handleIgnore(report.id)}
                          className="text-gray-600 hover:text-gray-800"
                        >
                          Ignorar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.length === 0 && (
            <div className="text-center py-8 text-gray-500">Nenhum reporte encontrado</div>
          )}
        </div>
      )}
    </div>
  );
}
