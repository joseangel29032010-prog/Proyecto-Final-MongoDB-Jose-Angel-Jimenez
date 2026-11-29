
const mongoose = require('mongoose');
const { Contact } = require('../models');
const AppError = require('../utils/AppError');

// Solo permite guardar los campos autorizados.
function getContactData(body) {
  const allowedFields = [
    'name',
    'phone',
    'email',
    'category',
    'favorite',
    'address',
  ];

  const data = {};

  for (const field of allowedFields) {
    if (Object.hasOwn(body, field)) {
      data[field] = body[field];
    }
  }

  return data;
}

// Consultar todos los contactos del usuario autenticado.
async function getAllContacts(req, res, next) {
  try {
    const filter = {
      user: req.user.id,
    };

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.favorite !== undefined) {
      if (!['true', 'false'].includes(req.query.favorite)) {
        return next(new AppError('El filtro favorite debe ser true o false', 400));
      }

      filter.favorite = req.query.favorite === 'true';
    }

    const [contacts, total] = await Promise.all([
      Contact.find(filter).sort({ createdAt: -1 }),
      Contact.countDocuments(filter),
    ]);

    res.status(200).json({
      total,
      contacts,
    });
  } catch (error) {
    next(error);
  }
}

// Consultar un contacto específico.
async function getContactById(req, res, next) {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!contact) {
      return next(new AppError('Contacto no encontrado', 404));
    }

    res.status(200).json({ contact });
  } catch (error) {
    if (error.name === 'CastError') {
      return next(new AppError('ID de contacto inválido', 400));
    }

    next(error);
  }
}

// Crear un contacto.
async function createContact(req, res, next) {
  try {
    const contactData = getContactData(req.body);

    const contact = await Contact.create({
      ...contactData,
      user: req.user.id,
    });

    res.status(201).json({
      message: 'Contacto creado correctamente',
      contact,
    });
  } catch (error) {
    next(error);
  }
}

// Actualizar un contacto.
async function updateContact(req, res, next) {
  try {
    const contactData = getContactData(req.body);

    const contact = await Contact.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
      },
      contactData,
      {
        returnDocument: 'after',
        runValidators: true,
      }
    );

    if (!contact) {
      return next(new AppError('Contacto no encontrado', 404));
    }

    res.status(200).json({
      message: 'Contacto actualizado correctamente',
      contact,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return next(new AppError('ID de contacto inválido', 400));
    }

    next(error);
  }
}

// Cambiar el estado de favorito.
async function toggleFavorite(req, res, next) {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!contact) {
      return next(new AppError('Contacto no encontrado', 404));
    }

    contact.favorite = !contact.favorite;

    await contact.save();

    res.status(200).json({
      message: 'Estado de favorito actualizado',
      contact,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return next(new AppError('ID de contacto inválido', 400));
    }

    next(error);
  }
}

// Eliminar un contacto.
async function deleteContact(req, res, next) {
  try {
    const contact = await Contact.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!contact) {
      return next(new AppError('Contacto no encontrado', 404));
    }

    res.status(200).json({
      message: 'Contacto eliminado correctamente',
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return next(new AppError('ID de contacto inválido', 400));
    }

    next(error);
  }
}

// Obtener estadísticas mediante tres agregaciones.
async function getContactStats(req, res, next) {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    // Primera agregación: contactos por categoría.
    const contactsByCategory = await Contact.aggregate([
      {
        $match: { user: userId },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: 1 },
        },
      },
      {
        $sort: { total: -1 },
      },
    ]);

    // Segunda agregación: estadísticas de favoritos.
    const favoritesStats = await Contact.aggregate([
      {
        $match: { user: userId },
      },
      {
        $group: {
          _id: '$favorite',
          total: { $sum: 1 },
        },
      },
    ]);

    // Tercera agregación: contactos por provincia.
    const contactsByProvince = await Contact.aggregate([
      {
        $match: { user: userId },
      },
      {
        $group: {
          _id: {
            $cond: [
              {
                $in: ['$address.province', [null, '']],
              },
              'Sin provincia',
              '$address.province',
            ],
          },
          total: { $sum: 1 },
        },
      },
      {
        $sort: { total: -1 },
      },
    ]);

    res.status(200).json({
      contactsByCategory,
      favoritesStats,
      contactsByProvince,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllContacts,
  getContactById,
  createContact,
  updateContact,
  toggleFavorite,
  deleteContact,
  getContactStats,
};
