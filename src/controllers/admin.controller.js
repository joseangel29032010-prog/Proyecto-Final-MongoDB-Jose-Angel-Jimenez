
const { User } = require('../models');
const AppError = require('../utils/AppError');

async function getUsers(req, res, next) {
  try {
    const users = await User.find()
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
}

async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body;
    const allowedRoles = ['member', 'manager', 'admin'];

    if (!allowedRoles.includes(role)) {
      throw new AppError(
        'El rol debe ser member, manager o admin',
        400
      );
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    ).select('-passwordHash');

    if (!user) {
      throw new AppError('Usuario no encontrado', 404);
    }

    res.status(200).json({
      message: 'Rol actualizado correctamente',
      user,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return next(new AppError('ID de usuario no válido', 400));
    }

    next(error);
  }
}

module.exports = { getUsers, updateUserRole };
