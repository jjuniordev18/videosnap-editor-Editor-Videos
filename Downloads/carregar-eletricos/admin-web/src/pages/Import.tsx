import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import api from '../services/api';

export default function Import() {
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const importMutation = useMutation({
    mutationFn: () => api.post('/admin/import'),
    onSuccess: (res) => {
      setResult({ success: true, message: res.data.message || 'Importacao concluida com sucesso!' });
    },
    onError: (err: unknown) => {
      const message = err instanceof Error ? err.message : 'Erro ao executar importacao';
      setResult({ success: false, message });
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Importacao de Dados</h1>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-gray-700 mb-2">ETL - Open Charge Map</h2>
          <p className="text-gray-500 mb-6">
            Importa estacoes de recarga do Open Charge Map para o banco de dados.
            O processo busca estacoes do Brasil e insere novas estacoes, atualizando dados existentes.
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-gray-700 mb-2">O que sera importado:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>- Estacoes de recarga publicas</li>
              <li>- Localizacao (latitude/longitude)</li>
              <li>- Tipos de conectores e potencia</li>
              <li>- Endereco e horario de funcionamento</li>
            </ul>
          </div>

          <button
            onClick={() => importMutation.mutate()}
            disabled={importMutation.isPending}
            className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            {importMutation.isPending ? 'Importando...' : 'Iniciar Importacao'}
          </button>

          {result && (
            <div className={`mt-6 p-4 rounded-lg ${
              result.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
              {result.message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
