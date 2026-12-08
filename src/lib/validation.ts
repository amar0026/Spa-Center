import { z } from 'zod';
import { config } from './config';

const email = z.string().trim().min(1, 'Email is required').email('Enter a valid email');
const mobile = z
  .string()
  .trim()
  .regex(/^(\+?91)?[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');
const password = z
  .string()
  .min(8, 'Use at least 8 characters')
  .regex(/[A-Za-z]/, 'Include at least one letter')
  .regex(/\d/, 'Include at least one number');

const emailOrMobile = z
  .string()
  .trim()
  .min(1, 'Email or mobile is required')
  .refine((v) => /^\S+@\S+\.\S+$/.test(v) || /^(\+?91)?[6-9]\d{9}$/.test(v), 'Enter a valid email or mobile number');

export const loginSchema = z.object({
  identifier: emailOrMobile,
  password: z.string().min(1, 'Password is required'),
});

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  mobile,
  email,
  password,
  terms: z.boolean().refine((v) => v === true, 'Please accept the terms and privacy policy'),
});

export const forgotSchema = z.object({ identifier: emailOrMobile });

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, 'Enter your current password'),
    next: password,
    confirm: z.string().min(1, 'Confirm your new password'),
  })
  .refine((v) => v.next === v.confirm, { path: ['confirm'], message: 'Passwords do not match' })
  .refine((v) => v.next !== v.current, { path: ['next'], message: 'New password must be different from the current one' });

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name is required'),
  email,
  mobile,
});

export const enquirySchema = z.object({
  type: z.string().min(1),
  message: z.string().trim().min(10, 'Write at least 10 characters'),
});

export const amountSchema = z
  .number({ message: 'Enter an amount' })
  .min(config.minTopup, `Minimum amount is ₹${config.minTopup}`)
  .max(config.maxTopup, `Maximum amount is ₹${config.maxTopup}`);

export type LoginForm = z.infer<typeof loginSchema>;
export type SignupForm = z.infer<typeof signupSchema>;
export type ForgotForm = z.infer<typeof forgotSchema>;
export type ChangePasswordForm = z.infer<typeof changePasswordSchema>;
export type ProfileForm = z.infer<typeof profileSchema>;
export type EnquiryForm = z.infer<typeof enquirySchema>;
