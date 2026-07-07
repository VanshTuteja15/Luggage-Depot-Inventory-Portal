import { z } from "zod";

const postalCodeRegex = /^[A-Za-z]\d[A-Za-z] ?\d[A-Za-z]\d$/;
const phoneRegex = /^\(?\d{3}\)?[-. ]?\d{3}[-. ]?\d{4}$/;

export const employeeSchema = z.object({
  fullName: z.string().min(1, "Full name is required").min(2, "Must be at least 2 characters"),
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .regex(phoneRegex, "Enter a valid phone number, e.g. 403-555-0182"),
  postalCode: z
    .string()
    .min(1, "Postal code is required")
    .regex(postalCodeRegex, "Enter a valid Canadian postal code, e.g. T2N 1N4"),
  employeeId: z
    .string()
    .min(1, "Employee ID is required")
    .min(4, "Must be at least 4 characters")
    .max(10, "Must be under 10 characters"),
  locationId: z.string().min(1, "Please assign a location"),
  role: z.enum(["admin", "manager", "staff"], { required_error: "Please select a role" }),
});

export type EmployeeFormData = z.infer<typeof employeeSchema>;
