import * as categoriesRepository from '../repositories/categories.repository.js';
import * as ticketsRepository from '../repositories/tickets.repository.js';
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

  if (ticketsRepository.countByCategoryId(id) > 0) {
    throw new AppError(
      `Category with id '${id}' has associated tickets and cannot be deleted`,
      409,
    );
  }

  categoriesRepository.remove(id);
}
