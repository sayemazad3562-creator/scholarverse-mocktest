import { z } from "zod";

export const versionOptions = ["Bangla Version", "English Version", "English Medium"] as const;

export const registrationSchema = z.object({
  studentName: z.string().trim().min(2, "Enter the student's full name").max(120),
  school: z.string().trim().min(2, "Enter the school name").max(160),
  version: z.enum(versionOptions, { message: "Select a version" }),
  gender: z.enum(["Male", "Female"], { message: "Select gender" }),
  contactWhatsapp: z
    .string()
    .trim()
    .regex(/^(\+?880|0)1[3-9]\d{8}$/, "Enter a valid Bangladeshi WhatsApp number (e.g. 01XXXXXXXXX)"),
  fatherName: z.string().trim().min(2, "Enter father's name").max(120),
  motherName: z.string().trim().min(2, "Enter mother's name").max(120),
  address: z.string().trim().min(5, "Enter full address").max(300),
  emergencyContact: z
    .string()
    .trim()
    .regex(/^(\+?880|0)1[3-9]\d{8}$/, "Enter a valid emergency contact number"),
  transactionId: z
    .string()
    .trim()
    .min(4, "Enter the bKash Transaction ID")
    .max(40)
    .regex(/^[A-Za-z0-9]+$/, "Transaction ID should only contain letters and numbers"),
});

export type RegistrationForm = z.infer<typeof registrationSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const settingsUpdateSchema = z.record(z.string(), z.string());
