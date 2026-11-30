export interface UserOut {
  user_id: number;
  name: string;
  major: string | null;
  profile_completed: boolean;
  role?: "USER" | "ADMIN";
}
