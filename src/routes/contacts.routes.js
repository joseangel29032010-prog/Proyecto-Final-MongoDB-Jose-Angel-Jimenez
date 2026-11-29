
const express = require('express');
const rateLimit = require('express-rate-limit');

const router = express.Router();

const controller = require('../controllers/contacts.controller');
const verifyToken = require('../middlewares/verifyToken');
const checkRole = require('../middlewares/checkRole');

const {
  validateContact,
  validatePutContact,
  validateId,
  checkValidation,
} = require('../validators/contacts.validators');

const contactsLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 50,
});

router.use(contactsLimiter);

// Todas las rutas requieren autenticación.
router.use(verifyToken);

// Consultar contactos y estadísticas.
router.get('/stats/summary', controller.getContactStats);
router.get('/', controller.getAllContacts);

router.get(
  '/:id',
  validateId,
  checkValidation,
  controller.getContactById
);

// Crear y actualizar contactos.
router.post(
  '/',
  validateContact,
  checkValidation,
  controller.createContact
);

router.put(
  '/:id',
  validateId,
  validatePutContact,
  checkValidation,
  controller.updateContact
);

router.patch(
  '/:id/favorite',
  validateId,
  checkValidation,
  controller.toggleFavorite
);

// Solo managers y administradores pueden eliminar.
router.delete(
  '/:id',
  validateId,
  checkValidation,
  checkRole('manager', 'admin'),
  controller.deleteContact
);

module.exports = router;
