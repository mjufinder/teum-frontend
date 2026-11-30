export interface AdminStats {
  total_users: number;
  total_notices: number;
  total_meetings: number;
  new_users_today: number;
}

export interface AdminUser {
  user_id: number;
  email: string | null;
  name: string;
  major: string | null;
  role: "USER" | "ADMIN";
  profile_completed: boolean;
  created_at: string;
  deleted_at: string | null;
}

export interface AdminUserListOut {
  items: AdminUser[];
  total: number;
  page: number;
  page_size: number;
}

export interface DailySignup {
  date: string;
  count: number;
}

export interface AdminMeeting {
  meeting_id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export interface AdminMeetingListOut {
  items: AdminMeeting[];
  total: number;
  page: number;
  page_size: number;
}
