import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { UserProfile, UserSession } from '../models/user.model';
import { AuthChangeEvent, Session } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private sessionSubject = new BehaviorSubject<UserSession>({ user: null, profile: null });
  public session$ = this.sessionSubject.asObservable();
  
  private initializedSubject = new BehaviorSubject<boolean>(false);
  public initialized$ = this.initializedSubject.asObservable();

  constructor(private supabase: SupabaseService) {
    this.initSession();
    this.setupAuthListener();
  }

  private async initSession() {
    try {
      const { data: { session } } = await this.supabase.client.auth.getSession();
      if (session?.user) {
        await this.updateProfile(session.user);
      }
    } finally {
      this.initializedSubject.next(true);
    }
  }

  private setupAuthListener() {
    this.supabase.client.auth.onAuthStateChange(async (event: AuthChangeEvent, session: Session | null) => {
      if (session?.user) {
        // Only update if it's a signed_in or token_refreshed event
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
           await this.updateProfile(session.user);
        }
      } else if (event === 'SIGNED_OUT') {
        this.sessionSubject.next({ user: null, profile: null });
      }
    });
  }

  public async updateProfile(user: any) {
    const { data: profile } = await this.supabase.client
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    this.sessionSubject.next({ user, profile: profile as UserProfile });
  }

  public async refreshProfile() {
    if (this.currentUser) {
      await this.updateProfile(this.currentUser);
    }
  }

  get currentUser() { return this.sessionSubject.value.user; }
  get currentProfile() { return this.sessionSubject.value.profile; }

  async signInWithGoogle() {
    return this.supabase.client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/hud' }
    });
  }

  async signInWithGithub() {
    return this.supabase.client.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: window.location.origin + '/hud' }
    });
  }

  async signInWithEmail(email: string, password: string) {
    return this.supabase.client.auth.signInWithPassword({ email, password });
  }

  async signUpWithEmail(email: string, password: string) {
    return this.supabase.client.auth.signUp({ 
      email, 
      password,
      // User properties metadata could be passed here if needed, but we use the SQL trigger to create the profile.
    });
  }

  async resetPassword(email: string) {
    return this.supabase.client.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/update-password',
    });
  }

  async signOut() {
    return this.supabase.client.auth.signOut();
  }
}
