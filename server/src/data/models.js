import mongoose from 'mongoose';

const { Schema } = mongoose;

const itemSchema = new Schema({ id: String, text: String, note: { type: String, default: '' } }, { _id: false });

const configSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    requirements: {
      always: [itemSchema],
      vehicle: [itemSchema],
      extraNote: { type: String, default: '' },
    },
    entryNotes: [
      new Schema(
        { id: String, title: { type: String, default: '' }, text: String, appliesTo: [String] },
        { _id: false },
      ),
    ],
  },
  { timestamps: true },
);

const authorizationSchema = new Schema(
  {
    type: { type: String, enum: ['manual', 'autoregistro', 'servicio_particular', 'empresa'], required: true },
    residentName: String,
    unit: String,
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    serviceName: String,
    guest: new Schema({ firstName: String, lastName: String, dni: String }, { _id: false }),
    token: { type: String, unique: true, sparse: true },
    shortCode: { type: String, unique: true, sparse: true },
    registration: new Schema(
      { firstName: String, lastName: String, dni: String, email: String, at: Date },
      { _id: false },
    ),
  },
  { timestamps: true },
);

export const ConfigModel = mongoose.models.Config ?? mongoose.model('Config', configSchema);
export const AuthorizationModel =
  mongoose.models.Authorization ?? mongoose.model('Authorization', authorizationSchema);
