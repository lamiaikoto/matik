import React from 'react';
import { ArrowRight, Home, Search } from 'lucide-react';

interface NotFoundPageProps {
  onNavigateHome: () => void;
  onNavigateCatalog: () => void;
}

/**
 * Écran affiché lorsqu'une URL ne correspond à aucune page de l'application.
 * Auparavant, toute adresse inconnue renvoyait silencieusement l'accueil :
 * un lien mort est désormais visible et propose une sortie.
 */
export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onNavigateHome,
  onNavigateCatalog,
}) => {
  return (
    <section className="flex-1 flex items-center justify-center px-4 py-24">
      <div className="max-w-xl w-full text-center space-y-6">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-700 text-xs font-semibold">
          Erreur 404
        </span>

        <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
          Cette page n'existe pas
        </h1>

        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          Le lien est peut-être obsolète, ou l'adresse mal orthographiée. Retrouvez le
          catalogue des équipements ou revenez à l'accueil.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Retour à l'accueil
          </button>
          <button
            type="button"
            onClick={onNavigateCatalog}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 text-slate-950 text-sm font-bold hover:bg-amber-300 transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
            Voir le catalogue
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
