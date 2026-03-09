export interface UserProfile {
  id: string;
  username: string;
  is_admin: boolean;
  created_at: string;
}

export interface UserSession {
  user: any;
  profile: UserProfile | null;
}
