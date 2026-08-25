/**
 * @file comments.ts
 * @description Servicio de persistencia para hilos de discusión y comentarios anclados.
 */

import { prisma } from "@/lib/db";
import type { CreateThreadInput, ReplyCommentInput } from "@/lib/validation";

type AuthorRole = "CLIENT" | "DEVELOPER" | "AI";

type MemoryComment = {
  id: string;
  threadId: string;
  authorName: string;
  authorRole: AuthorRole;
  content: string;
  createdAt: Date;
};

type MemoryThread = {
  id: string;
  storyId: number;
  status: "OPEN" | "RESOLVED" | "REOPENED";
  anchorFrom: number | null;
  anchorTo: number | null;
  quoteText: string;
  createdAt: Date;
  updatedAt: Date;
  comments: MemoryComment[];
};

const useMemoryStore = process.env.TASKMANAGER_TEST_MODE === "1";

const memoryThreads: MemoryThread[] = [];

/**
 * Crea un nuevo hilo de discusión anclado a un fragmento de texto.
 */
export async function createCommentThread(input: CreateThreadInput) {
  if (useMemoryStore) {
    const threadId = `thread-${Date.now()}`;
    const newThread: MemoryThread = {
      id: threadId,
      storyId: input.storyId,
      status: "OPEN",
      anchorFrom: input.anchorFrom ?? null,
      anchorTo: input.anchorTo ?? null,
      quoteText: input.quoteText,
      createdAt: new Date(),
      updatedAt: new Date(),
      comments: [
        {
          id: `comment-${Date.now()}`,
          threadId,
          authorName: input.authorName,
          authorRole: input.authorRole,
          content: input.initialComment,
          createdAt: new Date(),
        },
      ],
    };
    memoryThreads.push(newThread);
    return newThread;
  }
  return prisma.commentThread.create({
    data: {
      storyId: input.storyId,
      anchorFrom: input.anchorFrom,
      anchorTo: input.anchorTo,
      quoteText: input.quoteText,
      comments: {
        create: {
          authorName: input.authorName,
          authorRole: input.authorRole,
          content: input.initialComment,
        },
      },
    },
    include: { comments: true },
  });
}

/**
 * Añade una respuesta a un hilo de discusión existente.
 */
export async function addReplyToThread(input: ReplyCommentInput) {
  if (useMemoryStore) {
    const thread = memoryThreads.find((t) => t.id === input.threadId);
    if (!thread) throw new Error("Hilo no encontrado");
    const reply: MemoryComment = {
      id: `comment-${Date.now()}`,
      threadId: input.threadId,
      authorName: input.authorName,
      authorRole: input.authorRole,
      content: input.content,
      createdAt: new Date(),
    };
    thread.comments.push(reply);
    thread.updatedAt = new Date();
    return reply;
  }
  return prisma.comment.create({
    data: {
      threadId: input.threadId,
      authorName: input.authorName,
      authorRole: input.authorRole,
      content: input.content,
    },
  });
}

/**
 * Actualiza el estado de un hilo (OPEN, RESOLVED, REOPENED).
 */
export async function toggleThreadStatus(
  threadId: string,
  status: "OPEN" | "RESOLVED" | "REOPENED"
) {
  if (useMemoryStore) {
    const thread = memoryThreads.find((t) => t.id === threadId);
    if (!thread) throw new Error("Hilo no encontrado");
    thread.status = status;
    thread.updatedAt = new Date();
    return thread;
  }
  return prisma.commentThread.update({
    where: { id: threadId },
    data: { status },
    include: { comments: true },
  });
}
