import * as categoriesRepository from '../repositories/categories.repository.js';
import { AppError } from '../errors/AppError.js';

/**
 * Service — לוגיקה עסקית בלבד עבור categories.
 * ולידציית מבנה (אורכים, חובה, טיפוסים) תיאכף ב-Zod בשלב 5.
 */

export function getAll() {
  return categoriesRepository.findAll();
}

export function getById(id) {
  const category = categoriesRepository.findById(id);
  if (!category) {
    throw new AppError(`Category with id '${id}' not found`, 404);
  }
  return category;
}

export function create(data) {
  return categoriesRepository.create(data);
}

export function update(id, changes) {
  const category = categoriesRepository.update(id, changes);
  if (!category) {
    throw new AppError(`Category with id '${id}' not found`, 404);
  }
  return category;
}

export function remove(id) {
  const category = categoriesRepository.findById(id);
  if (!category) {
    throw new AppError(`Category with id '${id}' not found`, 404);
  }

  // בדיקת פניות משויכות מול tickets.repository — תיווסף בשלב 4

  categoriesRepository.remove(id);
}
