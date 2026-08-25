/**
 * @file validation.ts
 * @description Esquemas de validación con Zod para el backend y formularios de la aplicación.
 */

import { z } from "zod";

// ==========================================
// VALIDACIONES DE TAREAS (LEGACY / BASE)
// ==========================================

export const taskInputSchema = z.object({
  title: z.string().trim().min(1, "El título es obligatorio").max(200),
  description: z.string().trim().max(5000).default(""),
});

export const taskUpdateSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().max(5000).optional(),
    isCompleted: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "No hay cambios que guardar");

export type TaskInput = z.infer<typeof taskInputSchema>;
export type TaskUpdate = z.infer<typeof taskUpdateSchema>;

// ==========================================
// VALIDACIONES DE HISTORIAS DE USUARIO
// ==========================================

export const acceptanceCriterionSchema = z.object({
  id: z.string().min(1),
  description: z.string().trim().min(1, "La descripción del criterio no puede estar vacía"),
  isCompleted: z.boolean().default(false),
});

export const storyInputSchema = z.object({
  title: z.string().trim().min(3, "El título debe tener al menos 3 caracteres").max(255),
  templateId: z.enum(["corporate", "minimalist", "technical"]).default("corporate"),
  role: z.string().trim().max(150).default(""),
  goal: z.string().trim().default(""),
  benefit: z.string().trim().default(""),
  documentContent: z.record(z.string(), z.unknown()).default({}),
  acceptanceCriteria: z.array(acceptanceCriterionSchema).default([]),
  technicalNotes: z.string().default(""),
});

export const storyUpdateSchema = storyInputSchema.partial().extend({
  status: z.enum(["DRAFT", "IN_REVIEW", "APPROVED", "ARCHIVED"]).optional(),
});

export type StoryInput = z.infer<typeof storyInputSchema>;
export type StoryUpdate = z.infer<typeof storyUpdateSchema>;

// ==========================================
// VALIDACIONES DE COMENTARIOS ANCLADOS
// ==========================================

export const createThreadSchema = z.object({
  storyId: z.number().int().positive(),
  anchorFrom: z.number().int().nullable().optional(),
  anchorTo: z.number().int().nullable().optional(),
  quoteText: z.string().trim().min(1, "El texto seleccionado no puede estar vacío"),
  initialComment: z.string().trim().min(1, "El comentario inicial es obligatorio"),
  authorName: z.string().trim().min(1).max(100).default("Cliente"),
  authorRole: z.enum(["CLIENT", "DEVELOPER", "AI"]).default("CLIENT"),
});

export const replyCommentSchema = z.object({
  threadId: z.string().uuid("ID de hilo inválido"),
  content: z.string().trim().min(1, "El comentario no puede estar vacío"),
  authorName: z.string().trim().min(1).max(100).default("Desarrollador"),
  authorRole: z.enum(["CLIENT", "DEVELOPER", "AI"]).default("DEVELOPER"),
});

export type CreateThreadInput = z.infer<typeof createThreadSchema>;
export type ReplyCommentInput = z.infer<typeof replyCommentSchema>;
