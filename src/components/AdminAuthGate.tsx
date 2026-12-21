import { useEffect } from 'react';
import { User } from 'firebase/auth';
import { Loader2, LogOut, ShieldAlert, ShieldCheck, X } from 'lucide-react';

interface AdminAuthGateProps {
  authReady: boolean;
  checkingRole: boolean;
  user: User | null;
  authError: string | null;
  signingIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onClose: () => void;
}

export function AdminAuthGate({
  authReady,
  checkingRole,
  user,
  authError,
  signingIn,
  onSignIn,
  onSignOut,
  onClose,
}: AdminAuthGateProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const isLoading = !authReady || checkingRole;
  const isUnauthorized = !isLoading && user !== null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-auth-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md bg-white text-stone-900 rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
          <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
            Acceso protegido
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de acceso"
            className="w-8 h-8 rounded-full border border-stone-200 text-stone-500 hover:text-stone-900 hover:bg-stone-50 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-8 text-center">
          {isLoading ? (
            <>
              <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-700 flex items-center justify-center mx-auto">
                <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
              </div>
              <h2
                id="admin-auth-title"
                className="mt-4 text-lg font-bold text-stone-900"
              >
                Verificando acceso...
              </h2>
              <p className="mt-2 text-sm text-stone-500">
                Consultando autorización con Firebase.
              </p>
            </>
          ) : isUnauthorized ? (
            <>
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2
                id="admin-auth-title"
                className="mt-4 text-xl font-bold text-stone-900"
              >
                Acceso no autorizado
              </h2>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                La cuenta{' '}
                <span className="font-semibold text-stone-900 break-all">
                  {user.email ?? 'actual'}
                </span>{' '}
                no tiene permisos de administrador en Firebase.
              </p>
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={onSignOut}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold cursor-pointer transition-colors"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Cambiar de cuenta</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full px-5 py-2.5 rounded-full border border-stone-200 hover:bg-stone-50 text-stone-700 text-sm font-semibold cursor-pointer transition-colors"
                >
                  Volver a la tienda
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <h2
                id="admin-auth-title"
                className="mt-4 text-xl font-bold text-stone-900"
              >
                Panel administrador
              </h2>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                Inicia sesión con tu cuenta de Google autorizada en Firebase para
                editar la tienda, ver las visitas y revisar los pedidos.
              </p>

              {authError && (
                <div className="mt-4 rounded-xl bg-red-50 border border-red-100 px-3.5 py-2.5 text-xs text-red-700 text-left">
                  {authError}
                </div>
              )}

              <button
                type="button"
                onClick={onSignIn}
                disabled={signingIn}
                className="mt-6 w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-full bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                {signingIn ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <svg
                    className="w-4 h-4 shrink-0"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8.7 12 .7 7.4.7 3.5 3.3 1.6 7.1l3.7 2.9C6.2 7.2 8.9 5 12 5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.3 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.6 6.8C.6 8.8 0 10.8 0 12s.6 3.2 1.6 5.2l3.7-2.9z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23.3c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.9c1.9 3.8 5.8 6.7 10.4 6.7z"
                    />
                  </svg>
                )}
                <span>
                  {signingIn ? 'Abriendo Google...' : 'Iniciar sesión con Google'}
                </span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full px-5 py-2 rounded-full text-xs font-semibold text-stone-500 hover:text-stone-900 cursor-pointer transition-colors"
              >
                Volver a la tienda
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
