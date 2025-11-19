import * as z from "zod";

export const praemierungSchema = z.object({
  // Stammdaten - Required fields
  pan_prae_id: z
    .string()
    .trim()
    .min(1, { message: "Prämierung muss ausgewählt werden" }),
  pan_ap_nummer: z
    .string()
    .trim()
    .min(1, { message: "AP-Nummer ist erforderlich" })
    .regex(/^[0-9]{4}[-][A-Za-z0-9]{3}[-][0-9]{2}$/, {
      message: "AP-Nummer muss dem Format entsprechen: 1234-ABC-23",
    }),
  pan_kategorie: z
    .string()
    .trim()
    .min(1, { message: "Kategorie muss ausgewählt werden" }),
  pan_wart_id: z
    .string()
    .trim()
    .min(1, { message: "Weinart muss ausgewählt werden" }),
  pan_wreb_id: z
    .string()
    .trim()
    .min(1, { message: "Rebsorte muss ausgewählt werden" }),

  // Stammdaten - Optional fields
  pan_wela_id: z.string().trim().optional().or(z.literal("")),
  pan_wlgr_id: z.string().trim().optional().or(z.literal("")),
  pan_sonstige_bezeichnung: z.string().trim().optional().or(z.literal("")),
  pan_wq_id: z.string().trim().optional().or(z.literal("")),
  pan_jahrgang: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((val) => !val || /^\d{4}$/.test(val), {
      message: "Jahrgang muss eine 4-stellige Zahl sein",
    }),
  pan_wort_id: z.string().trim().optional().or(z.literal("")),

  // Analysedaten - Required fields
  pan_mostgewicht: z
    .string()
    .trim()
    .min(1, { message: "Mostgewicht ist erforderlich" })
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
      message: "Mostgewicht muss eine positive Zahl sein",
    }),
  pan_restzucker: z
    .string()
    .trim()
    .min(1, { message: "Restzucker ist erforderlich" })
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
      message: "Restzucker muss eine positive Zahl sein",
    }),
  pan_alkohol_rest: z
    .string()
    .trim()
    .min(1, { message: "Vorhandener Alkohol ist erforderlich" })
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
      message: "Vorhandener Alkohol muss eine positive Zahl sein",
    }),
  pan_gesamtsaeure: z
    .string()
    .trim()
    .min(1, { message: "Gesamtsäure ist erforderlich" })
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
      message: "Gesamtsäure muss eine positive Zahl sein",
    }),

  // Analysedaten - Optional field
  pan_wzkr_id: z.string().trim().optional().or(z.literal("")),

  // Abfüllung
  pan_wabf_id: z.boolean(),
  pan_gesamtmenge: z
    .string()
    .trim()
    .min(1, { message: "Gesamtabfüllmenge ist erforderlich" })
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
      message: "Gesamtabfüllmenge muss eine positive Zahl sein",
    }),
  pan_restmenge: z
    .string()
    .trim()
    .min(1, { message: "Restmenge ist erforderlich" })
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
      message: "Restmenge muss eine positive Zahl sein",
    }),
});

export type TPraemierungSchema = z.infer<typeof praemierungSchema>;

// Zusätzliche Typen für die Select-Optionen (für API-Responses)
export type TSelectOption = {
  value: string;
  label: string;
};

export type TPraemierungOptions = {
  praemierungen: TSelectOption[];
  kategorien: TSelectOption[];
  weinarten: TSelectOption[];
  rebsorten: TSelectOption[];
  einzellagen: TSelectOption[];
  lagerungen: TSelectOption[];
  qualitaeten: TSelectOption[];
  sonderverkostungen: TSelectOption[];
  restzuckergruppen: TSelectOption[];
};
