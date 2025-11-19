import * as z from "zod";

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, { error: "Benutzername muss mindestens 1 Zeichen haben" })
    .max(255, { error: "Benutzername darf höhestens 255 Zeichen haben" }),
  password: z
    .string()
    .trim()
    .min(1, { error: "Passwort muss mindestens 1 Zeichen haben" })
    .max(255, { error: "Benutzername darf höhestens 255 Zeichen haben" }),
});

export type TLoginSchema = z.infer<typeof loginSchema>;

export type TLoginResponse = {
  access_token: string;
};
