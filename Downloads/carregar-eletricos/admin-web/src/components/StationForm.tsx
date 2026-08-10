import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useMutation } from '@tanstack/react-query';
import api from '../services/api';
import type { Station } from '../types';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface Props {
  station: Station | null;
  onClose: () => void;
}

function LocationMarker({ position, setPosition }: { position: [number, number]; setPosition: (p: [number, number]) => void }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });
  return <Marker position={position} />;
}

const CONNECTOR_TYPES = ['CCS', 'CHAdeMO', 'Type2', 'GB/T', 'Tesla', 'Outro'];
const STATUS_OPTIONS = ['ativa', 'inativa', 'manutencao'];

interface ConnectorForm {
  tipoConector: string;
  potenciaKw: string;
  quantidade: string;
  pago: boolean;
  precoKwh: string;
}

const emptyConnector: ConnectorForm = {
  tipoConector: 'CCS',
  potenciaKw: '',
  quantidade: '1',
  pago: false,
  precoKwh: '',
};

export default function StationForm({ station, onClose }: Props) {
  const isEdit = !!station;

  const [nome, setNome] = useState(station?.nome || '');
  const [endereco, setEndereco] = useState(station?.endereco || '');
  const [cidade, setCidade] = useState(station?.cidade || '');
  const [estado, setEstado] = useState(station?.estado || 'SP');
  const [cep, setCep] = useState(station?.cep || '');
  const [position, setPosition] = useState<[number, number]>([
    station?.latitude || -23.55,
    station?.longitude || -46.63,
  ]);
  const [tipoLocal, setTipoLocal] = useState(station?.tipoLocal || 'comercial');
  const [acesso, setAcesso] = useState(station?.acesso || 'publico');
  const [horarioFunc, setHorarioFunc] = useState(station?.horarioFunc || '24h');
  const [status, setStatus] = useState(station?.status || 'ativa');
  const [connectors, setConnectors] = useState<ConnectorForm[]>(
    station?.connectors?.map((c) => ({
      tipoConector: c.tipoConector,
      potenciaKw: String(c.potenciaKw),
      quantidade: String(c.quantidade),
      pago: c.pago,
      precoKwh: c.precoKwh ? String(c.precoKwh) : '',
    })) || [{ ...emptyConnector }]
  );

  useEffect(() => {
    if (station) {
      setPosition([station.latitude, station.longitude]);
    }
  }, [station]);

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEdit) {
        const res = await api.put(`/stations/${station.id}`, data);
        return res.data;
      }
      const res = await api.post('/stations', data);
      return res.data;
    },
    onSuccess: () => onClose(),
  });

  const updateConnector = (index: number, field: keyof ConnectorForm, value: string | boolean) => {
    setConnectors((prev) => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
  };

  const addConnector = () => setConnectors((prev) => [...prev, { ...emptyConnector }]);
  const removeConnector = (index: number) => setConnectors((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      nome,
      endereco,
      cidade,
      estado,
      cep,
      latitude: position[0],
      longitude: position[1],
      tipoLocal,
      acesso,
      horarioFunc,
      status,
      connectors: connectors.map((c) => ({
        tipoConector: c.tipoConector,
        potenciaKw: Number(c.potenciaKw),
        quantidade: Number(c.quantidade) || 1,
        pago: c.pago,
        precoKwh: c.precoKwh ? Number(c.precoKwh) : undefined,
      })),
    };
    mutation.mutate(payload);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-800">
            {isEdit ? 'Editar Estacao' : 'Nova Estacao'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
              <input
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="Ex: Estacao Ibirapuera"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Endereco *</label>
            <input
              required
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cidade *</label>
              <input
                required
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">UF *</label>
              <input
                required
                maxLength={2}
                value={estado}
                onChange={(e) => setEstado(e.target.value.toUpperCase())}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">CEP *</label>
              <input
                required
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo Local</label>
              <select
                value={tipoLocal}
                onChange={(e) => setTipoLocal(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="comercial">Comercial</option>
                <option value="residencial">Residencial</option>
                <option value="publico">Publico</option>
                <option value="outro">Outro</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Acesso</label>
              <select
                value={acesso}
                onChange={(e) => setAcesso(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="publico">Publico</option>
                <option value="restrito">Restrito</option>
                <option value="privado">Privado</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Horario</label>
              <input
                value={horarioFunc}
                onChange={(e) => setHorarioFunc(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                placeholder="Ex: 24h, 08:00-18:00"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Localizacao ({position[0].toFixed(4)}, {position[1].toFixed(4)})
            </label>
            <div className="h-64 rounded-lg overflow-hidden border border-gray-300">
              <MapContainer
                center={position}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <LocationMarker position={position} setPosition={setPosition} />
              </MapContainer>
            </div>
            <p className="text-xs text-gray-500 mt-1">Clique no mapa para selecionar a localizacao</p>
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium text-gray-700">Conectores *</label>
              <button
                type="button"
                onClick={addConnector}
                className="text-sm text-green-600 hover:text-green-800 font-medium"
              >
                + Adicionar
              </button>
            </div>
            <div className="space-y-3">
              {connectors.map((conn, i) => (
                <div key={i} className="flex gap-2 items-end p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">Tipo</label>
                    <select
                      value={conn.tipoConector}
                      onChange={(e) => updateConnector(i, 'tipoConector', e.target.value)}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded"
                    >
                      {CONNECTOR_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div className="w-24">
                    <label className="block text-xs text-gray-500 mb-1">kW</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={conn.potenciaKw}
                      onChange={(e) => updateConnector(i, 'potenciaKw', e.target.value)}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded"
                    />
                  </div>
                  <div className="w-20">
                    <label className="block text-xs text-gray-500 mb-1">Qtd</label>
                    <input
                      type="number"
                      min={1}
                      value={conn.quantidade}
                      onChange={(e) => updateConnector(i, 'quantidade', e.target.value)}
                      className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded"
                    />
                  </div>
                  <div className="flex items-center gap-1 pb-0.5">
                    <input
                      type="checkbox"
                      checked={conn.pago}
                      onChange={(e) => updateConnector(i, 'pago', e.target.checked)}
                      className="rounded"
                    />
                    <label className="text-xs text-gray-500">Pago</label>
                  </div>
                  {conn.pago && (
                    <div className="w-24">
                      <label className="block text-xs text-gray-500 mb-1">R$/kWh</label>
                      <input
                        type="number"
                        step={0.01}
                        min={0}
                        value={conn.precoKwh}
                        onChange={(e) => updateConnector(i, 'precoKwh', e.target.value)}
                        className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded"
                      />
                    </div>
                  )}
                  {connectors.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeConnector(i)}
                      className="text-red-500 hover:text-red-700 text-sm px-2 py-1.5"
                    >
                      X
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {mutation.isError && (
            <p className="text-sm text-red-600">Erro ao salvar estacao. Verifique os dados.</p>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {mutation.isPending ? 'Salvando...' : isEdit ? 'Salvar Alteracoes' : 'Criar Estacao'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
