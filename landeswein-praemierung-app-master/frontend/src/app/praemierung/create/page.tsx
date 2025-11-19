"use client";

import React from "react";
import InputComponent from "@/components/InputComponent";
import SelectComponent from "@/components/SelectComponent";
import LoadingSpinner from "@/components/LoadingSpinner";
import FetchErrorContainer from "@/components/FetchErrorContainer";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  praemierungSchema,
  TPraemierungSchema,
} from "@/lib/schema/praemierung";

// Mock data für die Select-Optionen (später durch API ersetzen)
const praemierungOptions = [
  { value: "1", label: "Landesweinprämierung Württemberg 2025" },
  { value: "2", label: "Bezirksweinprämierung Stuttgart 2025" },
];

const kategorieOptions = [
  { value: "1", label: "Stillwein" },
  { value: "2", label: "Schaumwein" },
];

const weinartOptions = [
  { value: "6", label: "Blanc de Blanc" },
  { value: "5", label: "Blanc de Noir" },
  { value: "3", label: "Rosé" },
  { value: "1", label: "Rotwein" },
  { value: "9", label: "Schiller" },
  { value: "2", label: "Weisswein" },
  { value: "4", label: "Weißherbst" },
];

const rebsortenOptions = [
  { value: "1", label: "Riesling" },
  { value: "2", label: "Trollinger" },
  { value: "3", label: "Schwarzriesling" },
  { value: "4", label: "Spätburgunder" },
  { value: "5", label: "Müller-Thurgau" },
  { value: "6", label: "Kerner" },
  { value: "7", label: "Samtrot" },
  { value: "8", label: "Lemberger" },
];

const einzellagenOptions = [
  { value: "1", label: "Stuttgarter Kriegsberg" },
  { value: "2", label: "Untertürkheimer Herzogenberg" },
  { value: "3", label: "Fellbacher Lämmler" },
  { value: "4", label: "Cannstatter Zuckerberg" },
];

const lagerungOptions = [
  { value: "4", label: "Barrique" },
  { value: "5", label: "Cuveé" },
  { value: "2", label: "Holzfass" },
  { value: "1", label: "Maischegärung" },
  { value: "6", label: "Premium" },
  { value: "3", label: "Thermische Behandlung" },
];

const qualitaetOptions = [
  { value: "4", label: "Auslese" },
  { value: "5", label: "Beerenauslese" },
  { value: "13", label: "Classic" },
  { value: "7", label: "Eiswein" },
  { value: "2", label: "Kabinett" },
  { value: "9", label: "Qualitätsperlwein b.A." },
  { value: "8", label: "Qualitätsschaumwein b.A." },
  { value: "1", label: "Qualitätswein" },
  { value: "10", label: "Secco" },
  { value: "14", label: "Sekt b. A." },
  { value: "3", label: "Spätlese" },
  { value: "6", label: "Trockenbeerenauslese" },
];

const sonderverkostungOptions = [
  { value: "2", label: "Festtagsweine" },
  { value: "4", label: "Junge Württemberger" },
  { value: "6", label: "PIWI" },
  { value: "5", label: "Rosé" },
];

const restzuckergruppeOptions = [
  { value: "1", label: "extra brut / extra herb" },
  { value: "2", label: "brut / herb" },
  { value: "3", label: "extra trocken / extra dry" },
  { value: "4", label: "trocken" },
  { value: "5", label: "halbtrocken" },
  { value: "6", label: "lieblich" },
  { value: "8", label: "trocken" },
  { value: "9", label: "halbtrocken" },
  { value: "13", label: "süß" },
  { value: "14", label: "mild" },
  { value: "17", label: "feinherb" },
  { value: "19", label: "fruchtig" },
];

export default function CreatePraemierungPage() {
  // TODO: Add API mutation hook here
  // const [createPraemierung, { isLoading, error }] = useCreatePraemierungMutation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TPraemierungSchema>({
    resolver: zodResolver(praemierungSchema),
    defaultValues: {
      pan_prae_id: "",
      pan_ap_nummer: "",
      pan_kategorie: "",
      pan_wart_id: "",
      pan_wreb_id: "",
      pan_wela_id: "",
      pan_wlgr_id: "",
      pan_sonstige_bezeichnung: "",
      pan_wq_id: "",
      pan_jahrgang: "",
      pan_wort_id: "",
      pan_mostgewicht: "",
      pan_restzucker: "",
      pan_alkohol_rest: "",
      pan_gesamtsaeure: "",
      pan_wzkr_id: "",
      pan_wabf_id: true,
      pan_gesamtmenge: "",
      pan_restmenge: "",
    },
  });

  // Mock error and loading states - replace with actual API states
  const error = null;
  const isLoading = false;
  const isFetching = isLoading || isSubmitting;

  const onSubmit = async (data: TPraemierungSchema) => {
    try {
      // TODO: Replace with actual API call
      // const res = await createPraemierung(data).unwrap();
      console.log("Form submitted:", data);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      alert("Wein erfolgreich angemeldet!");
    } catch (error) {
      console.error("Submission error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Anmeldung zur Prämierung
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Füllen Sie alle erforderlichen Informationen für die Weinanmeldung
              aus.
            </p>
          </div>

          {error && (
            <div className="mb-6">
              <FetchErrorContainer error={error} />
            </div>
          )}

          <form noValidate onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-12">
              {/* Stammdaten */}
              <div className="grid grid-cols-1 gap-x-8 gap-y-10 border-b border-gray-900/10 pb-12 md:grid-cols-3 dark:border-white/10">
                <div>
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                    Stammdaten
                  </h2>
                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    Grundlegende Informationen zu Ihrem Wein und der Prämierung.
                  </p>
                </div>

                <div className="grid max-w-2xl grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6 md:col-span-2">
                  {/* Prämierung */}
                  <div className="sm:col-span-4">
                    <SelectComponent
                      label="Prämierung *"
                      register={register("pan_prae_id")}
                      error={errors.pan_prae_id?.message}
                      options={praemierungOptions}
                      placeholder="Bitte wählen..."
                    />
                  </div>

                  {/* AP-Nummer */}
                  <div className="sm:col-span-4">
                    <InputComponent
                      label="AP-Nummer *"
                      register={register("pan_ap_nummer")}
                      error={errors.pan_ap_nummer?.message}
                      type="text"
                      placeholder="z.B. 1234-ABC-23"
                    />
                  </div>

                  {/* Kategorie und Weinart */}
                  <div className="sm:col-span-3">
                    <SelectComponent
                      label="Kategorie *"
                      register={register("pan_kategorie")}
                      error={errors.pan_kategorie?.message}
                      options={kategorieOptions}
                      placeholder="Bitte wählen..."
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <SelectComponent
                      label="Weinart *"
                      register={register("pan_wart_id")}
                      error={errors.pan_wart_id?.message}
                      options={weinartOptions}
                      placeholder="Bitte wählen..."
                    />
                  </div>

                  {/* Rebsorte */}
                  <div className="sm:col-span-4">
                    <SelectComponent
                      label="Rebsorte *"
                      register={register("pan_wreb_id")}
                      error={errors.pan_wreb_id?.message}
                      options={rebsortenOptions}
                      placeholder="Bitte wählen..."
                    />
                  </div>

                  {/* Einzellage und Lagerung */}
                  <div className="sm:col-span-3">
                    <SelectComponent
                      label="Einzellage"
                      register={register("pan_wela_id")}
                      error={errors.pan_wela_id?.message}
                      options={einzellagenOptions}
                      placeholder="Bitte wählen..."
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <SelectComponent
                      label="Lagerung"
                      register={register("pan_wlgr_id")}
                      error={errors.pan_wlgr_id?.message}
                      options={lagerungOptions}
                      placeholder="Bitte wählen..."
                    />
                  </div>

                  {/* Sonstige Bezeichnung */}
                  <div className="col-span-full">
                    <InputComponent
                      label="Sonstige Bezeichnung"
                      register={register("pan_sonstige_bezeichnung")}
                      error={errors.pan_sonstige_bezeichnung?.message}
                      type="text"
                      placeholder="Zusätzliche Bezeichnung (optional)"
                    />
                  </div>

                  {/* Qualität und Jahrgang */}
                  <div className="sm:col-span-3">
                    <SelectComponent
                      label="Qualität"
                      register={register("pan_wq_id")}
                      error={errors.pan_wq_id?.message}
                      options={qualitaetOptions}
                      placeholder="Bitte wählen..."
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <InputComponent
                      label="Jahrgang"
                      register={register("pan_jahrgang")}
                      error={errors.pan_jahrgang?.message}
                      type="number"
                      placeholder="z.B. 2023"
                    />
                  </div>

                  {/* Sonderverkostungen */}
                  <div className="sm:col-span-4">
                    <SelectComponent
                      label="Sonderverkostungen"
                      register={register("pan_wort_id")}
                      error={errors.pan_wort_id?.message}
                      options={sonderverkostungOptions}
                      placeholder="Bitte wählen..."
                    />
                  </div>
                </div>
              </div>

              {/* Analysedaten */}
              <div className="grid grid-cols-1 gap-x-8 gap-y-10 border-b border-gray-900/10 pb-12 md:grid-cols-3 dark:border-white/10">
                <div>
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                    Analysedaten
                  </h2>
                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    Wissenschaftliche Analysewerte Ihres Weins für die
                    Bewertung.
                  </p>
                </div>

                <div className="grid max-w-2xl grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6 md:col-span-2">
                  {/* Mostgewicht und Restzucker */}
                  <div className="sm:col-span-3">
                    <InputComponent
                      label="Mostgewicht *"
                      register={register("pan_mostgewicht")}
                      error={errors.pan_mostgewicht?.message}
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="85.5"
                      suffix="° Oe"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <InputComponent
                      label="Restzucker *"
                      register={register("pan_restzucker")}
                      error={errors.pan_restzucker?.message}
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="4.2"
                      suffix="g/l"
                    />
                  </div>

                  {/* Alkohol und Gesamtsäure */}
                  <div className="sm:col-span-3">
                    <InputComponent
                      label="Vorhandener Alkohol *"
                      register={register("pan_alkohol_rest")}
                      error={errors.pan_alkohol_rest?.message}
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="12.5"
                      suffix="g/l"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <InputComponent
                      label="Gesamtsäure *"
                      register={register("pan_gesamtsaeure")}
                      error={errors.pan_gesamtsaeure?.message}
                      type="number"
                      step="0.1"
                      min="0"
                      placeholder="6.8"
                      suffix="g/l"
                    />
                  </div>

                  {/* Restzuckergruppe */}
                  <div className="sm:col-span-6">
                    <SelectComponent
                      label="Restzuckergruppe"
                      register={register("pan_wzkr_id")}
                      error={errors.pan_wzkr_id?.message}
                      options={restzuckergruppeOptions}
                      placeholder="Bitte wählen..."
                    />
                  </div>
                </div>
              </div>

              {/* Abfüllung */}
              <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-3">
                <div>
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                    Abfüllung
                  </h2>
                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    Angaben zur Abfüllung und den verfügbaren Mengen.
                  </p>
                </div>

                <div className="grid max-w-2xl grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6 md:col-span-2">
                  {/* Checkbox für Teil-/Ganzfüllung */}
                  <div className="col-span-full">
                    <div className="flex gap-3">
                      <div className="flex h-6 shrink-0 items-center">
                        <div className="group grid size-4 grid-cols-1">
                          <input
                            {...register("pan_wabf_id")}
                            type="checkbox"
                            className="col-start-1 row-start-1 appearance-none rounded-sm border border-gray-300 bg-white checked:border-red-600 checked:bg-red-600 indeterminate:border-red-600 indeterminate:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:border-gray-300 disabled:bg-gray-100 disabled:checked:bg-gray-100 dark:border-white/10 dark:bg-white/5 dark:checked:border-red-500 dark:checked:bg-red-500 dark:indeterminate:border-red-500 dark:indeterminate:bg-red-500 dark:focus-visible:outline-red-500 dark:disabled:border-white/5 dark:disabled:bg-white/10 dark:disabled:checked:bg-white/10 forced-colors:appearance-auto"
                          />
                          <svg
                            fill="none"
                            viewBox="0 0 14 14"
                            className="pointer-events-none col-start-1 row-start-1 size-3.5 self-center justify-self-center stroke-white group-has-disabled:stroke-gray-950/25 dark:group-has-disabled:stroke-white/25"
                          >
                            <path
                              d="M3 8L6 11L11 3.5"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="opacity-0 group-has-checked:opacity-100"
                            />
                          </svg>
                        </div>
                      </div>
                      <div className="text-sm/6">
                        <label className="font-medium text-gray-900 dark:text-white">
                          Teil- oder Ganzfüllung
                        </label>
                        <p className="text-gray-500 dark:text-gray-400">
                          Markieren Sie dies, wenn es sich um eine Teil- oder
                          Ganzfüllung handelt.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Gesamtabfüllmenge und Restmenge */}
                  <div className="sm:col-span-3">
                    <InputComponent
                      label="Gesamtabfüllmenge *"
                      register={register("pan_gesamtmenge")}
                      error={errors.pan_gesamtmenge?.message}
                      type="number"
                      min="0"
                      placeholder="750"
                      suffix="l"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <InputComponent
                      label="Restmenge *"
                      register={register("pan_restmenge")}
                      error={errors.pan_restmenge?.message}
                      type="number"
                      min="0"
                      placeholder="50"
                      suffix="l"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="mt-6 flex items-center justify-end gap-x-6">
              <button
                type="button"
                className="text-sm/6 font-semibold text-gray-900 dark:text-white"
                onClick={() => window.history.back()}
              >
                Abbrechen
              </button>
              <button
                type="submit"
                disabled={isFetching}
                className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-red-700 dark:shadow-none dark:focus-visible:outline-red-500 dark:hover:bg-red-600"
              >
                {isFetching ? (
                  <div className="flex items-center">
                    <LoadingSpinner size="sm" className="text-white mr-2" />
                    Wird gespeichert...
                  </div>
                ) : (
                  "Wein anmelden"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
