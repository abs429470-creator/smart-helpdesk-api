import * as ticketsRepository from '../repositories/tickets.repository.js';
import * as categoriesRepository from '../repositories/categories.repository.js';
import { AppError } from '../errors/AppError.js';

/**
 * Service — לוגיקה עסקית בלבד עבור tickets.
 * ולידציית מבנה (אורכים, חובה, enums) נאכפת ב-Zod לפני הקונטרולר.
 */

function assertCategoryExists(categoryId) {
  // 422: הגוף תקין תחבירית, אבל ה-categoryId אינו מצביע על קטגוריה קיימת
  if (!categoriesRepository.findById(categoryId)) {
    throw new AppError(
      `Category with id '${categoryId}' does not exist`,
      422,
    );
  }
}

export function getAll() {
  return ticketsRepository.findAll();
}

export function getById(id) {
  const ticket = ticketsRepository.findById(id);
  if (!ticket) {
    throw new AppError(`Ticket with id '${id}' not found`, 404);
  }
  return ticket;
}

export function create(data) {
  // priority מגיע כבר עם ברירת מחדל 'medium' מ-Zod
  assertCategoryExists(data.categoryId);

  return ticketsRepository.create({
    title: data.title,
    description: data.description,
    categoryId: data.categoryId,
    priority: data.priority,
    status: 'open',
    createdAt: new Date().toISOString(),
  });
}

export function update(id, changes) {
  if (!ticketsRepository.findById(id)) {
    throw new AppError(`Ticket with id '${id}' not found`, 404);
  }

  // priority ו-status כבר נאכפו ע"י Zod לפני הקונטרולר
  if (changes.categoryId !== undefined) {
    assertCategoryExists(changes.categoryId);
  }

  return ticketsRepository.update(id, changes);
}

export function remove(id) {
  const removed = ticketsRepository.remove(id);
  if (!removed) {
    throw new AppError(`Ticket with id '${id}' not found`, 404);
  }
}
