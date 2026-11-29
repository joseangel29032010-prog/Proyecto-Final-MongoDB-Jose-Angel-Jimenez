
const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    street: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      maxlength: 50,
      default: '',
    },
    province: {
      type: String,
      trim: true,
      maxlength: 50,
      default: '',
    },
    country: {
      type: String,
      trim: true,
      maxlength: 50,
      default: '',
    },
  },
  { _id: false }
);

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
      minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
      maxlength: [50, 'El nombre no puede superar 50 caracteres'],
    },

    phone: {
      type: String,
      required: [true, 'El teléfono es obligatorio'],
      trim: true,
      match: [
        /^[0-9+\-() ]{7,20}$/,
        'El teléfono debe tener entre 7 y 20 caracteres válidos',
      ],
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'El correo electrónico no es válido',
      ],
    },

    category: {
      type: String,
      enum: {
        values: ['family', 'friends', 'work', 'other'],
        message: 'La categoría no es válida',
      },
      default: 'other',
    },

    favorite: {
      type: Boolean,
      default: false,
    },

    address: {
      type: addressSchema,
      default: () => ({}),
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'El contacto debe pertenecer a un usuario'],
    },
  },
  {
    timestamps: true,
  }
);

// Índices para optimizar las consultas.
contactSchema.index({ user: 1, category: 1 });
contactSchema.index({ user: 1, favorite: 1 });

module.exports = mongoose.model('Contact', contactSchema);
