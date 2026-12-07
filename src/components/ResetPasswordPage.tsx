import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  getInitialRecoveryUrlState,
  requestPasswordResetEmail,
} from '../lib/passwordRecovery';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';

interface ResetPasswordPageProps {
  /** Retour à l'accueil (après enregistrement ou si le lien est invalide). */
  onNavigateHome: () => void;
}

type PageStatus = 'checking' | 'ready' | 'invalid' | 'saved';

/**
 * Page de retour du lien « Mot de passe oublié » (Supabase Auth).
 * Route : /reinitialiser-mot-de-passe
 *
 * Supabase redirige ici avec un jeton de récupération ; le client Supabase
 * (`detectSessionInUrl: true`) ouvre une session de récupération. L'utilisateur
 * saisit son nouveau mot de passe, enregistré via `updateUser({ password })`.
 */
export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({ onNavigateHome }) => {
  const initialUrlState = getInitialRecoveryUrlState();

  const [status, setStatus] = useState<PageStatus>(
    initialUrlState.linkError ? 'invalid' : 'checking'
  );
  const [linkErrorMessage, setLinkErrorMessage] = useState<string | null>(initialUrlState.linkError);

  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // État du renvoi d'un nouveau lien (lien expiré ou non reconnu)
  const [resendEmail, setResendEmail] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let resolved = false;

    const markReady = () => {
      if (cancelled) return;
      resolved = true;
      setLinkErrorMessage(null);
      setStatus('ready');
    };

    const markInvalid = () => {
      if (cancelled || resolved) return;
      setStatus('invalid');
      setLinkErrorMessage((prev) =>
        prev || 'Ce lien de réinitialisation est invalide ou a expiré. Demandez un nouvel e-mail.'
      );
    };

    // supabase-js peut consommer le jeton du lien juste après le montage :
    // on écoute donc aussi l'évènement PASSWORD_RECOVERY.
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session) markReady();
    });

    const resolveSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          markReady();
          return;
        }
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) markReady();
      } catch {
        // On laisse le délai de grâce ci-dessous décider.
      }
    };

    void resolveSession();

    // Délai de grâce : échange du jeton en cours au premier chargement.
    const timer = window.setTimeout(() => {
      if (!resolved) void resolveSession().then(() => { if (!resolved) markInvalid(); });
    }, 2500);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (password.length < 6) {
      setErrorMessage('Le nouveau mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (password !== passwordConfirm) {
      setErrorMessage('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        if (/should be different/i.test(error.message)) {
          throw new Error("Le nouveau mot de passe doit être différent de l'ancien.");
        }
        if (/rate limit|too many/i.test(error.message)) {
          throw new Error('Trop de tentatives. Patientez quelques minutes avant de réessayer.');
        }
        throw error;
      }

      // Le mot de passe est enregistré : l'utilisateur est connecté avec sa
      // nouvelle session. On nettoie l'URL de récupération.
      try {
        window.history.replaceState({}, document.title, '/');
      } catch {}
      setPassword('');
      setPasswordConfirm('');
      setStatus('saved');
    } catch (err: any) {
      console.error('[Supabase Update Password Error]', err);
      setErrorMessage(err?.message || "Le mot de passe n'a pas pu être enregistré. Réessayez.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    setResendMessage(null);
    setResendError(null);
    setIsResending(true);

    const result = await requestPasswordResetEmail(resendEmail);
    setIsResending(false);

    if (!result.success) {
      setResendError(result.error);
      return;
    }
    setResendMessage(
      `Si un compte existe avec l'adresse ${resendEmail.trim()}, un nouvel e-mail de réinitialisation vient d'être envoyé. Pensez à vérifier vos indésirables.`
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] text-slate-900 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <button
            type="button"
            onClick={onNavigateHome}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Retour à l'accueil"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-lg font-black text-slate-950">Nouveau mot de passe</h1>
            <p className="text-xs text-slate-500">Sécurisé par Supabase Auth</p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* ── Chargement / vérification du lien ── */}
          {status === 'checking' && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-sm">
              <Loader2 className="w-4 h-4 animate-spin text-amber-500 shrink-0" />
              <span>Vérification de votre lien de réinitialisation…</span>
            </div>
          )}

          {/* ── Lien invalide ou expiré ── */}
          {status === 'invalid' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>{linkErrorMessage}</span>
              </div>

              <form onSubmit={handleResend} className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Adresse e-mail du compte
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={resendEmail}
                      onChange={(e) => setResendEmail(e.target.value)}
                      placeholder="votre-adresse@domaine.fr"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                </div>

                {resendError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{resendError}</span>
                  </div>
                )}

                {resendMessage && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                    <span>{resendMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isResending}
                  className="w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-98 transition-all shadow-md shadow-amber-400/20 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {isResending ? (
                    <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                  ) : (
                    <>
                      <span>Recevoir un nouveau lien</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* ── Saisie du nouveau mot de passe ── */}
          {status === 'ready' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs flex items-start gap-2">
                <SealIcon />
                <span>
                  Choisissez un nouveau mot de passe pour votre compte Matik. Il remplacera
                  immédiatement l'ancien.
                </span>
              </div>

              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Nouveau mot de passe <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 caractères"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Confirmer le mot de passe <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={passwordConfirm}
                    onChange={(e) => setPasswordConfirm(e.target.value)}
                    placeholder="Répétez le mot de passe"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-3.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-98 transition-all shadow-md shadow-amber-400/20 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                ) : (
                  <>
                    <span>Enregistrer mon nouveau mot de passe</span>
                    <KeyRound className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ── Succès ── */}
          {status === 'saved' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
                <div className="space-y-1">
                  <p className="font-bold">Mot de passe mis à jour</p>
                  <p className="text-xs leading-relaxed">
                    Votre nouveau mot de passe est actif. Vous êtes désormais connecté à votre
                    compte Matik.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onNavigateHome}
                className="w-full py-3.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-98 transition-all shadow-md shadow-amber-400/20 cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Accéder à mon compte</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="mt-5 text-[11px] text-slate-500 text-center max-w-sm leading-relaxed">
        Si vous n'êtes pas à l'origine de cette demande, ignorez simplement l'e-mail reçu :
        votre mot de passe actuel reste inchangé.
      </p>
    </div>
  );
};

const SealIcon: React.FC = () => (
  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
);
