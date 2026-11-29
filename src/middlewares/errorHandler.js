
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Error interno del servidor';

  // Errores de validación de Mongoose.
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((error) => error.message)
      .join(', ');
  }

  // IDs de MongoDB con formato incorrecto.
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'El identificador proporcionado no es válido';
  }

  // Registros duplicados.
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Ya existe un registro con esos datos';
  }

  res.status(statusCode).json({
    error: statusCode === 500
      ? 'Error interno del servidor'
      : message,
  });
}

module.exports = errorHandler;
