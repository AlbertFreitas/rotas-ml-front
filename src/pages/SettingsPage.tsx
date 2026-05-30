import { useEffect, useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { getVehicle, upsertVehicle } from '../api/dashboardApi';
import { VEHICLE_MESSAGES } from '../constants/feedbackMessages';
import { pageCardClass } from '../components/AppShell';
import { AppFooter } from '../components/AppFooter';
import { SectionTitle } from '../components/ui';
import { dismissToast, showApiErrorToast, showLoading, showSuccess, showWarning } from '../lib/toast';

type VehicleErrors = Partial<Record<'name' | 'consumption' | 'fuelPrice', string>>;

const toNumber = (value: string) => Number(value.replace(',', '.')) || 0;

export const SettingsPage = () => {
  const [name, setName] = useState('');
  const [consumption, setConsumption] = useState('10');
  const [fuelPrice, setFuelPrice] = useState('5.80');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<VehicleErrors>({});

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
        // Mantém o formulário acessível mesmo se a carga inicial falhar.
      }
    };

    void loadVehicle();
  }, []);

  const validate = () => {
    const nextErrors: VehicleErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Informe o nome do veículo.';
      setErrors(nextErrors);
      showWarning(VEHICLE_MESSAGES.nameRequired);
      return false;
    }

    if (toNumber(consumption) <= 0) {
      nextErrors.consumption = 'O consumo médio precisa ser maior que zero.';
      setErrors(nextErrors);
      showWarning(VEHICLE_MESSAGES.consumptionInvalid);
      return false;
    }

    if (toNumber(fuelPrice) <= 0) {
      nextErrors.fuelPrice = 'O valor do litro precisa ser maior que zero.';
      setErrors(nextErrors);
      showWarning(VEHICLE_MESSAGES.fuelInvalid);
      return false;
    }

    setErrors(nextErrors);
    return true;
  };

  const onSave = async () => {
    if (!validate()) return;

    setSaving(true);
    const loadingToastId = showLoading(VEHICLE_MESSAGES.saveLoading);

    try {
      await upsertVehicle({
        name: name.trim(),
        consumptionKmL: toNumber(consumption),
        fuelPrice: toNumber(fuelPrice),
      });
      dismissToast(loadingToastId);
      showSuccess(VEHICLE_MESSAGES.saveSuccess);
    } catch (err) {
      dismissToast(loadingToastId);
      showApiErrorToast(err, VEHICLE_MESSAGES.saveError);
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
          <Field label="Nome do carro" error={errors.name}>
            <input
              className={`field ${errors.name ? 'border-red-300 focus:border-red-400' : ''}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
          </Field>
          <Field label="Consumo médio (km/l)" error={errors.consumption}>
            <input
              className={`field ${errors.consumption ? 'border-red-300 focus:border-red-400' : ''}`}
              value={consumption}
              onChange={(e) => setConsumption(e.target.value)}
              aria-invalid={Boolean(errors.consumption)}
            />
          </Field>
          <Field label="Valor padrão da gasolina (R$)" error={errors.fuelPrice}>
            <input
              className={`field ${errors.fuelPrice ? 'border-red-300 focus:border-red-400' : ''}`}
              value={fuelPrice}
              onChange={(e) => setFuelPrice(e.target.value)}
              aria-invalid={Boolean(errors.fuelPrice)}
            />
          </Field>
        </div>

        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="mt-4 inline-flex h-12 items-center gap-2 rounded-xl bg-brand-navy px-5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving && <Loader2 size={15} className="animate-spin" />}
          {saving ? 'Salvando...' : 'Salvar'}
        </button>
      </section>

      <AppFooter />
    </>
  );
};

const Field = ({ label, children, error }: { label: string; children: ReactNode; error?: string }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-brand-text">{label}</span>
    {children}
    {error && <span className="mt-1.5 block text-xs font-medium text-red-700">{error}</span>}
  </label>
);
