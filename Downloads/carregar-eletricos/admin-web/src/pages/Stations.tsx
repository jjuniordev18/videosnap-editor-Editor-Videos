import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import type { Station } from '../types';
import StationForm from '../components/StationForm';

export default function Stations() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingStation, setEditingStation] = useState<Station | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['stations', search, status],
    queryFn: async () => {
      const params: Record<string, string | number> = { limit: 50 };
      if (search) params.search = search;
      if (status) params.status = status;
      const res = await api.get('/stations', { params });
      return res.data.data as Station[];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/stations/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['stations'] }),
  });

  const handleEdit = (station: Station) => {
    setEditingStation(station);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta estacao?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingStation(null);
    queryClient.invalidateQueries({ queryKey: ['stations'] });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Estacoes</h1>
        <button
          onClick={() => { setEditingStation(null); setShowForm(true); }}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          + Nova Estacao
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Buscar estacoes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          >
            <option value="">Todos os status</option>
            <option value="ativa">Ativa</option>
            <option value="inativa">Inativa</option>
            <option value="manutencao">Manutencao</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-8">Carregando...</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Nome</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Endereco</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Conectores</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Acoes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data?.map((station) => (
                <tr key={station.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900">{station.nome}</div>
                    <div className="text-sm text-gray-500">{station.cidade}, {station.estado}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500 max-w-xs truncate">{station.endereco}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      station.status === 'ativa' ? 'bg-green-100 text-green-800' :
                      station.status === 'inativa' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {station.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {station.connectors?.length || 0} tipo(s)
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleEdit(station)}
                      className="text-green-600 hover:text-green-800 mr-3"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(station.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.length === 0 && (
            <div className="text-center py-8 text-gray-500">Nenhuma estacao encontrada</div>
          )}
        </div>
      )}

      {showForm && (
        <StationForm
          station={editingStation}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
}
