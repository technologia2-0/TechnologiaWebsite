export type StaffRoleKey =
  | "super_admin"
  | "chairperson"
  | "vcp"
  | "event_head"
  | "coordinator"
  | "core_advisory"
  | "logistics"
  | "pr_team"
  | "volunteer"
  | "student";

export type EventStatus =
  | "upcoming"
  | "registration_open"
  | "registration_closed"
  | "full"
  | "live"
  | "completed"
  | "cancelled";

export type RegistrationStatus = "pending" | "approved" | "rejected" | "cancelled";
export type PositionType = "first" | "second" | "third" | "participation";
export type CustomFieldType =
  | "short_text"
  | "long_text"
  | "email"
  | "phone"
  | "dropdown"
  | "multiple_choice"
  | "file_upload"
  | "team_member";

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  college_name: string | null;
  course: string | null;
  year_semester: string | null;
  student_identifier: string | null;
  roll_number: string | null;
  department: string;
  department_code: string | null;
  role: string;
  role_key: StaffRoleKey;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  short_name: string;
  description: string | null;
  is_organising: boolean;
  is_trophy_eligible: boolean;
  head_name: string | null;
}

export interface EventRecord {
  id: string;
  edition_id?: string;
  slug: string;
  title: string;
  tagline: string | null;
  description: string | null;
  event_type: string;
  category: string | null;
  status: EventStatus;
  registration_type: "individual" | "team" | "both";
  is_team_event: boolean;
  min_team_size: number;
  max_team_size: number;
  registration_limit: number | null;
  is_registration_open: boolean;
  is_featured: boolean;
  banner_url: string | null;
  event_logo_url: string | null;
  rules: string | null;
  eligibility: string | null;
  venue: string | null;
  building: string | null;
  room_number: string | null;
  date: string | null;
  time: string | null;
  end_time: string | null;
  registration_deadline: string | null;
  coordinator_id: string | null;
  faculty_coordinator: string | null;
  publication_status: string;
  result_status: string;
  certificate_eligibility: string;
  prize_details: Record<string, string> | null;
  faqs: Array<{ question: string; answer: string }> | null;
  event_config: Record<string, unknown> | null;
  created_at: string;
}

export interface EventRegistrationField {
  id: string;
  event_id: string;
  field_key: string;
  label: string;
  field_type: CustomFieldType;
  placeholder: string | null;
  options: string[] | null;
  is_required: boolean;
  sort_order: number;
}

export interface TeamRecord {
  id: string;
  event_id: string;
  name: string;
  team_code: string | null;
  leader_id: string | null;
  project_title: string | null;
  problem_statement: string | null;
  proposed_solution: string | null;
  presentation_url: string | null;
  status: string;
  created_at: string;
}

export interface TeamMemberRecord {
  id: string;
  team_id: string;
  user_id: string | null;
  member_name: string;
  member_email: string | null;
  member_phone: string | null;
  department: string | null;
  roll_number: string | null;
  role_in_team: string;
}

export interface RegistrationRecord {
  id: string;
  user_id: string;
  event_id: string;
  team_id: string | null;
  status: RegistrationStatus;
  registration_code: string | null;
  registration_type: "individual" | "team";
  qr_token: string | null;
  checked_in: boolean;
  checked_in_at: string | null;
  rejection_reason: string | null;
  submission_url: string | null;
  submission_notes: string | null;
  created_at: string;
  event?: EventRecord;
  profile?: Profile;
  team?: TeamRecord & { team_members?: TeamMemberRecord[] };
}

export interface AttendanceRecord {
  id: string;
  user_id: string;
  event_id: string;
  registration_id: string | null;
  scanned_by: string | null;
  status: "present" | "absent" | "manual_override";
  is_manual_override: boolean;
  override_reason: string | null;
  check_in_method: string;
  created_at: string;
}

export interface ResultRecord {
  id: string;
  event_id: string;
  user_id: string;
  team_id: string | null;
  position: PositionType;
  points_awarded: number;
  score_metric: string | null;
  remarks: string | null;
  verified_by: string | null;
  is_locked: boolean;
  created_at: string;
}

export interface CertificateRecord {
  id: string;
  user_id: string;
  event_id: string | null;
  certificate_type: string;
  certificate_code: string | null;
  qr_hash: string;
  recipient_name: string | null;
  recipient_department: string | null;
  position_label: string | null;
  download_count: number;
  verified_count: number;
  created_at: string;
}

export interface NotificationRecord {
  id: string;
  user_id: string | null;
  sender_id: string | null;
  title: string;
  message: string;
  type: "info" | "urgent" | "success";
  audience_type: string | null;
  audience_filter: Record<string, unknown> | null;
  channel: "in_app" | "email" | "both";
  status: "draft" | "scheduled" | "sent" | "failed" | "partial";
  scheduled_for: string | null;
  sent_at: string | null;
  total_recipients: number;
  delivered_count: number;
  failed_count: number;
  is_read: boolean;
  action_url: string | null;
  created_at: string;
}

export interface ScheduleRecord {
  id: string;
  event_id: string | null;
  title: string;
  day_number: number;
  schedule_date: string;
  start_time: string;
  end_time: string | null;
  venue: string;
  coordinator_id: string | null;
  coordinator_name: string | null;
  status: string;
  notes: string | null;
}

export interface CommitteeMemberRecord {
  id: string;
  name: string;
  designation: string;
  team_group: string | null;
  department: string;
  year: string | null;
  email: string | null;
  phone: string | null;
  image_url: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  instagram_url: string | null;
  description: string | null;
  priority: number;
  visibility: string;
  is_active: boolean;
}

export interface SponsorRecord {
  id: string;
  name: string;
  logo_url: string;
  website_url: string | null;
  description: string | null;
  category: "title" | "gold" | "silver" | "bronze" | "partner";
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  status: string;
  is_public: boolean;
  priority: number;
}

export interface TaskRecord {
  id: string;
  title: string;
  description: string | null;
  assigned_to: string | null;
  assigned_to_name: string | null;
  created_by: string | null;
  event_id: string | null;
  priority: "low" | "medium" | "high" | "critical";
  status: "todo" | "in_progress" | "review" | "completed";
  due_date: string | null;
  completed_at: string | null;
  comments: Array<{ author: string; text: string; created_at: string }>;
  created_at: string;
}

export interface HelpdeskTicketRecord {
  id: string;
  ticket_code: string;
  user_id: string | null;
  requester_name: string;
  requester_email: string;
  department: string | null;
  event_id: string | null;
  subject: string;
  category: string;
  description: string;
  priority: "low" | "normal" | "high" | "urgent";
  status: "open" | "in_progress" | "resolved" | "closed";
  assigned_to: string | null;
  internal_notes: Array<{ author: string; note: string; created_at: string }>;
  resolution_response: string | null;
  resolved_at: string | null;
  created_at: string;
}
