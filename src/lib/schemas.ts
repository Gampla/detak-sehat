// Validasi input (dipakai di server, bisa juga dipakai form di browser). Pesan error ramah anak.
import { z } from "zod";

// Nomor WhatsApp Indonesia: boleh 08xx, 628xx, atau +628xx. Disimpan dalam format 628xx.
export const normalizeWa = (v: string) => {
  const d = v.replace(/[\s\-().]/g, "");
  return d.startsWith("+62") ? d.slice(1) : d.startsWith("62") ? d : d.startsWith("0") ? "62" + d.slice(1) : d;
};

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Namamu kok pendek sekali? Isi minimal 2 huruf ya 😊").max(60, "Namanya terlalu panjang, maksimal 60 huruf ya"),
    email: z.string().trim().toLowerCase().email("Alamat email-nya belum benar. Contoh: budi@email.com 📧"),
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter ya 🔑")
      .regex(/[A-Za-z]/, "Tambahkan minimal 1 huruf ya")
      .regex(/[0-9]/, "Tambahkan minimal 1 angka ya"),
    confirmPassword: z.string(),
    age: z.coerce.number().int().min(10, "Usia minimal 10 tahun").max(19, "Usia maksimal 19 tahun").optional().or(z.literal("").transform(() => undefined)),
    whatsapp: z.string().trim().min(1, "Nomor WhatsApp wajib diisi ya 📱").transform(normalizeWa)
      .refine((v) => /^628\d{8,12}$/.test(v), "Nomor WhatsApp belum benar. Contoh: 081234567890 📱"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Kata sandinya belum sama. Coba ketik lagi ya 🙂",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Alamat email-nya belum benar 📧"),
  password: z.string().min(1, "Kata sandi jangan dikosongkan ya 🔑"),
});