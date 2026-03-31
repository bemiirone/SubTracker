import { Injectable, inject, signal, computed, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Session, User } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';

@Injectable({ providedIn: 'root' })
export class AuthService implements OnDestroy {
  private supabase = inject(SupabaseService).client;
  private router = inject(Router);

  private _session = signal<Session | null>(null);
  private _authListener: { unsubscribe: () => void };

  readonly user = computed<User | null>(() => this._session()?.user ?? null);
  readonly isLoggedIn = computed(() => this._session() !== null);

  constructor() {
    const { data: { subscription } } = this.supabase.auth.onAuthStateChange((_event, session) => {
      this._session.set(session);
    });
    this._authListener = subscription;
  }

  ngOnDestroy() {
    this._authListener.unsubscribe();
  }

  // Called once by provideAppInitializer before routing starts
  async initialize(): Promise<void> {
    const { data } = await this.supabase.auth.getSession();
    this._session.set(data.session);
  }

  async signUp(email: string, password: string) {
    const { error } = await this.supabase.auth.signUp({ email, password });
    if (error) throw error;
  }

  async signIn(email: string, password: string) {
    const { error } = await this.supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    await this.router.navigate(['/dashboard']);
  }

  async signOut() {
    await this.supabase.auth.signOut();
    await this.router.navigate(['/auth/login']);
  }
}
