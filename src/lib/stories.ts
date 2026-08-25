/**
 * @file stories.ts
 * @description Servicio de persistencia para historias de usuario (Prisma + In-Memory fallback).
 */

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { StoryInput, StoryUpdate } from "@/lib/validation";

type MemoryStory = StoryInput & {
  id: number;
  status: string;
  commentThreads: unknown[];
  tasks: unknown[];
  versions: unknown[];
  createdAt: Date;
  updatedAt: Date;
};

const useMemoryStore = process.env.TASKMANAGER_TEST_MODE === "1";

const memoryStories: MemoryStory[] = [];
let nextMemoryId = 1;

/**
 * Obtiene todas las historias de usuario ordenadas por fecha reciente.
 */
export async function listUserStories() {
  if (useMemoryStore) {
    return [...memoryStories].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  return prisma.userStory.findMany({
    orderBy: { createdAt: "desc" },
    include: { commentThreads: { include: { comments: true } } },
  });
}

/**
 * Obtiene una historia de usuario por su ID con sus hilos de comentarios.
 */
export async function getUserStoryById(id: number) {
  if (useMemoryStore) {
    return memoryStories.find((s) => s.id === id) ?? null;
  }
  return prisma.userStory.findUnique({
    where: { id },
    include: {
      commentThreads: {
        include: { comments: { orderBy: { createdAt: "asc" } } },
      },
      tasks: true,
      versions: { orderBy: { versionNumber: "desc" } },
    },
  });
}

/**
 * Crea una nueva historia de usuario.
 */
export async function createUserStory(input: StoryInput) {
  if (useMemoryStore) {
    const record = {
      id: nextMemoryId++,
      ...input,
      status: "DRAFT",
      commentThreads: [],
      tasks: [],
      versions: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    memoryStories.push(record);
    return record;
  }
  return prisma.userStory.create({
    data: {
      title: input.title,
      templateId: input.templateId,
      role: input.role,
      goal: input.goal,
      benefit: input.benefit,
      documentContent: input.documentContent as Prisma.InputJsonValue,
      acceptanceCriteria: input.acceptanceCriteria as Prisma.InputJsonValue,
      technicalNotes: input.technicalNotes,
    },
  });
}

/**
 * Actualiza los campos de una historia existente.
 */
export async function updateUserStory(id: number, input: StoryUpdate) {
  if (useMemoryStore) {
    const story = memoryStories.find((s) => s.id === id);
    if (!story) throw new Error("Historia no encontrada");
    Object.assign(story, input, { updatedAt: new Date() });
    return story;
  }
  return prisma.userStory.update({
    where: { id },
    data: {
      ...(input.title && { title: input.title }),
      ...(input.status && { status: input.status }),
      ...(input.templateId && { templateId: input.templateId }),
      ...(input.role !== undefined && { role: input.role }),
      ...(input.goal !== undefined && { goal: input.goal }),
      ...(input.benefit !== undefined && { benefit: input.benefit }),
      ...(input.documentContent && { documentContent: input.documentContent as Prisma.InputJsonValue }),
      ...(input.acceptanceCriteria && { acceptanceCriteria: input.acceptanceCriteria as Prisma.InputJsonValue }),
      ...(input.technicalNotes !== undefined && { technicalNotes: input.technicalNotes }),
    },
  });
}
