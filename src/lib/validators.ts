import { z } from "zod";

export const registerStudentSchema = z.object({
  full_name: z.string().trim().min(2, "Full name must be at least 2 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim().min(8, "Enter a valid phone number.").max(20),
  college_name: z.string().trim().min(2, "College name is required."),
  department: z.string().trim().min(2, "Select your department."),
  course: z.string().trim().min(2, "Course is required (e.g. B.Sc. IT, B.Tech CS)."),
  year_semester: z.string().trim().min(1, "Year / Semester is required."),
  student_identifier: z.string().trim().optional(),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const eventSchema = z.object({
  title: z.string().trim().min(2, "Event title is required."),
  slug: z.string().trim().min(2, "Slug is required."),
  category: z.string().trim().min(2, "Category is required."),
  tagline: z.string().trim().optional().nullable(),
  description: z.string().trim().min(10, "Description must be at least 10 characters."),
  status: z.enum([
    "upcoming",
    "registration_open",
    "registration_closed",
    "full",
    "live",
    "completed",
    "cancelled",
  ]),
  registration_type: z.enum(["individual", "team", "both"]),
  min_team_size: z.coerce.number().int().min(1).max(20).default(1),
  max_team_size: z.coerce.number().int().min(1).max(20).default(1),
  registration_limit: z.coerce.number().int().min(0).optional().nullable(),
  date: z.string().optional().nullable(),
  time: z.string().optional().nullable(),
  end_time: z.string().optional().nullable(),
  venue: z.string().optional().nullable(),
  rules: z.string().optional().nullable(),
  eligibility: z.string().optional().nullable(),
  registration_deadline: z.string().optional().nullable(),
  is_featured: z.boolean().default(false),
});

export const helpdeskSchema = z.object({
  requester_name: z.string().trim().min(2, "Your name is required."),
  requester_email: z.string().trim().email("Valid email required."),
  department: z.string().trim().optional(),
  event_id: z.string().uuid().optional().nullable(),
  subject: z.string().trim().min(3, "Subject is required."),
  category: z.string().trim().default("general"),
  description: z.string().trim().min(10, "Please describe your issue in detail."),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
});

export const notificationSchema = z.object({
  title: z.string().trim().min(2, "Title is required."),
  message: z.string().trim().min(5, "Message is required."),
  type: z.enum(["info", "urgent", "success"]).default("info"),
  audience_type: z.enum(["all", "department", "event", "registered", "individual"]),
  audience_value: z.string().optional().nullable(),
  channel: z.enum(["in_app", "email", "both"]).default("in_app"),
  mode: z.enum(["send_now", "schedule", "draft"]).default("send_now"),
  scheduled_for: z.string().optional().nullable(),
});
