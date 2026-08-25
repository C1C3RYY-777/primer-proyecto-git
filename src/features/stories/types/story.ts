/**
 * @file story.ts
 * @description Definición de tipos para el dominio de Historias de Usuario.
 * Define la estructura ágil (Como/Quiero/Para), criterios de aceptación y contenido de editor.
 */

export type StoryStatus = "DRAFT" | "IN_REVIEW" | "APPROVED" | "ARCHIVED";

/**
 * Representa un criterio de aceptación individual verificable.
 */
export interface AcceptanceCriterion {
  id: string;
  description: string;
  isCompleted: boolean;
}

/**
 * Estructura principal de una Historia de Usuario para la UI y la API.
 */
export interface UserStory {
  id: number;
  title: string;
  templateId: string;
  status: StoryStatus;

  // Fórmula ágil tradicional
  role: string; // "Como [actor]..."
  goal: string; // "Quiero [objetivo]..."
  benefit: string; // "Para [beneficio / valor de negocio]..."

  // Contenido de documento enriquecido (formato JSON de Tiptap / ProseMirror)
  documentContent: Record<string, unknown>;

  // Criterios de aceptación estructurados y notas adicionales
  acceptanceCriteria: AcceptanceCriterion[];
  technicalNotes: string;

  createdAt: string;
  updatedAt: string;
}

/**
 * Registro de auditoría histórica de versiones de la historia.
 */
export interface StoryVersion {
  id: number;
  storyId: number;
  versionNumber: number;
  title: string;
  documentContent: Record<string, unknown>;
  changeSummary: string;
  createdById?: string;
  createdAt: string;
}
