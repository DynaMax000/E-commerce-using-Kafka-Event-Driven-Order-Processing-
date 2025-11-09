import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  eventId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  orderId: {
    type: String,
    required: true,
    index: true
  },
  eventType: {
    type: String,
    required: true,
    enum: [
      'OrderCreated',
      'InventoryReserved',
      'InventoryReservationFailed',
      'PaymentAuthorized',
      'PaymentAuthorizationFailed',
      'OrderShipped',
      'ShippingFailed',
      'OrderCompleted',
      'OrderFailed'
    ],
    index: true
  },
  payload: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  correlationId: {
    type: String,
    index: true
  },
  causationId: String,
  version: {
    type: Number,
    default: 1
  }
}, {
  timestamps: true
});

// Compound index for order event history
eventSchema.index({ orderId: 1, timestamp: -1 });

// TTL index for transient events (optional - remove if you want to keep all events)
// eventSchema.index({ timestamp: 1 }, { expireAfterSeconds: 2592000 }); // 30 days

export const Event = mongoose.model('Event', eventSchema);
