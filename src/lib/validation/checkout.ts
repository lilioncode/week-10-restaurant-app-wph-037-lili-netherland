import { z } from 'zod';

const phoneRegex = /^(\+62|62|0)[0-9]{8,13}$/;

export const PAYMENT_METHODS = [
  {
    id: 'BNI',
    label: 'Bank Negara Indonesia',
    value: 'BNI Bank Negara Indonesia',
  },
  {
    id: 'BRI',
    label: 'Bank Rakyat Indonesia',
    value: 'BRI Bank Rakyat Indonesia',
  },
  {
    id: 'BCA',
    label: 'Bank Central Asia',
    value: 'BCA Bank Central Asia',
  },
  {
    id: 'MANDIRI',
    label: 'Mandiri',
    value: 'Mandiri',
  },
] as const;

export const deliveryAddressSchema = z.object({
  deliveryAddress: z
    .string()
    .trim()
    .min(10, 'Please enter a complete delivery address (min. 10 characters)')
    .max(250, 'Address is too long'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required')
    .regex(phoneRegex, 'Please enter a valid phone number'),
});

export type DeliveryAddressFormValues = z.infer<typeof deliveryAddressSchema>;

export const checkoutSchema = deliveryAddressSchema.extend({
  paymentMethod: z.string().min(1, 'Please select a payment method'),
  notes: z.string().max(250, 'Notes must be under 250 characters').optional(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
