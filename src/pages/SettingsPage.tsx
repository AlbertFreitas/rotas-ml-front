import { useEffect, useState, type ReactNode } from 'react';
import { getVehicle, upsertVehicle } from '../api/dashboardApi';
import { pageCardClass } from '../components/AppShell';
import { AppFooter } from '../components/AppFooter';
import { SectionTitle } from '../components/ui';
import { getUserErrorMessage } from '../utils/apiError';

export const SettingsPage = () => {
  const [name, setName] = useState('');
  const [consumption, setConsumption] = useState('10');
  const [fuelPrice, setFuelPrice] = useState('5.80');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadVehicle = async () => {
      try {
        const vehicle = await getVehicle();
        if (vehicle) {
          setName(vehicle.name || '');
          setConsumption(String(vehicle.consumption_km_l || '10'));
          setFuelPrice(String(vehicle.fuel_price || '5.80'));
        }
      } catch {
        // noop
      }
    };

    void loadVehicle();
  }, []);

  const onSave = async () => {
    setSaving(true);
    setFeedback('');
    setError('');

    try {
      await upsertVehicle({
        name,
        consumptionKmL: Number(consumption || 0),
        fuelPrice: Number(fuelPrice || 0),
      });
      setFeedback('Configuração do veículo salva com sucesso.');
    } catch (err) {
      setError(getUserErrorMessage(err, 'Erro ao salvar configuração. Tente novamente.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SectionTitle title="Configurações" subtitle="Ajustes padrão para facilitar o cadastro das rotas." />

      <section className={`${pageCardClass} max-w-3xl`}>
        <h3 className="text-lg font-bold text-brand-text">Meu veículo</h3>
        <p className="mt-1 text-sm text-brand-muted">Esses valores serão usados como padrão em novas rotas.</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Nome do carro">
            <input className="field" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Consumo médio (km/l)">
            <input className="field" value={consumption} onChange={(e) => setConsumption(e.target.value)} />
          </Field>
          <Field label="Valor padrão da gasolina (R$)">
            <input className="field" value={fuelPrice} onChange={(e) => setFuelPrice(e.target.value)} />
          </Field>
        </div>

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="mt-4 h-12 rounded-xl bg-brand-navy px-5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {saving ? 'Salvando...' : 'Salvar'}
        </button>

        {feedback && <p className="mt-3 text-sm text-green-700">{feedback}</p>}
        {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      </section>

      <AppFooter />
    </>
  );
};

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-brand-text">{label}</span>
    {children}
  </label>
);
