/**
 * @file comment.ts
 * @description Definición de tipos para el sistema de comentarios documentales anclados a fragmentos de texto.
 */

export type ThreadStatus = "OPEN" | "RESOLVED" | "REOPENED";

export type AuthorRole = "CLIENT" | "DEVELOPER" | "AI";

/**
 * Mensaje individual dentro de un hilo de comentarios.
 */
export interface CommentItem {
  id: string;
  threadId: string;
  authorName: string;
  authorRole: AuthorRole;
  content: string;
  createdAt: string;
}

/**
 * Hilo de discusión anclado a un rango o selección de texto en el documento.
 */
export interface CommentThread {
  id: string;
  storyId: number;
  status: ThreadStatus;

  // Posiciones de anclaje relativas en el documento de texto
  anchorFrom?: number | null;
  anchorTo?: number | null;

  // Fragmento de texto exacto seleccionado por el cliente (para respaldo visual)
  quoteText: string;

  createdAt: string;
  updatedAt: string;

  // Lista cronológica de comentarios dentro de este hilo
  comments: CommentItem[];
}
