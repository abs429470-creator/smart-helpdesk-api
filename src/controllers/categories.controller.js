import * as categoriesService from '../services/categories.service.js';

/**
 * Controllers — תרגום בקשה לתשובה בלבד.
 * אין try/catch, אין בדיקות קיום ואין ולידציה: שגיאות זורמות ל-errorHandler.
 */

export async function getAll(req, res) {
  const categories = categoriesService.getAll();
  res.status(200).json(categories);
}

export async function getById(req, res) {
  const category = categoriesService.getById(req.params.id);
  res.status(200).json(category);
}

export async function create(req, res) {
  const category = categoriesService.create(req.body);
  res.status(201).json(category);
}

export async function update(req, res) {
  const category = categoriesService.update(req.params.id, req.body);
  res.status(200).json(category);
}

export async function remove(req, res) {
  categoriesService.remove(req.params.id);
  res.status(204).end();
}
