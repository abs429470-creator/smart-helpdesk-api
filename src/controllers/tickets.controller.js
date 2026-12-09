import * as ticketsService from '../services/tickets.service.js';

/**
 * Controllers — תרגום בקשה לתשובה בלבד.
 * אין try/catch, אין בדיקות ואין ולידציה: שגיאות זורמות ל-errorHandler.
 */

export async function getAll(req, res) {
  const tickets = ticketsService.getAll();
  res.status(200).json(tickets);
}

export async function getById(req, res) {
  const ticket = ticketsService.getById(req.params.id);
  res.status(200).json(ticket);
}

export async function create(req, res) {
  const ticket = ticketsService.create(req.body);
  res.status(201).json(ticket);
}

export async function update(req, res) {
  const ticket = ticketsService.update(req.params.id, req.body);
  res.status(200).json(ticket);
}

export async function remove(req, res) {
  ticketsService.remove(req.params.id);
  res.status(204).end();
}
