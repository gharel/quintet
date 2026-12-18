/** Icônes au trait : dessins Lucide (licence ISC) en sprite SVG. Toujours décoratives. */
const TRACES = {
  maison: <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .7-1.500l7-6a2 2 0 0 1 2.600 0l7 6a2 2 0 0 1 .7 1.500v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  livres: <path d="m16 6 4 14M12 6v14M8 8v12M4 4v16" />,
  revoir: <path d="M3 12a9 9 0 0 1 9-9 9.750 9.750 0 0 1 6.700 2.700L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.750 9.750 0 0 1-6.700-2.700L3 16M8 16H3v5" />,
  signet: <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />,
  gauche: <path d="m15 18-6-6 6-6" />,
  droite: <path d="m9 18 6-6-6-6" />,
  coche: <path d="M20 6 9 17l-5-5" />,
  croix: <path d="M18 6 6 18M6 6l12 12" />,
  progres: <path d="M5 20v-6M12 20V4M19 20V10" />,
  medaille: (
    <>
      <circle cx="12" cy="8" r="6" />
      <path d="M15.500 12.900 17 22l-5-3-5 3 1.500-9.100" />
    </>
  ),
  plus: <path d="M5 12h14M12 5v14" />,
  loupe: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  filtres: <path d="M3 6h18M7 12h10M10 18h4" />,
  menu: (
    <>
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </>
  ),
  installer: <path d="M12 15V3M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5" />,
  partager: <path d="M12 2v13M16 6l-4-4-4 4M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />,
  systeme: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor" />
    </>
  ),
  soleil: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" />
    </>
  ),
  lune: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />,
  reglages: (
    <>
      <path d="M20 7h-9M14 17H5" />
      <circle cx="17" cy="17" r="3" />
      <circle cx="7" cy="7" r="3" />
    </>
  ),
};
export type NomIcone = keyof typeof TRACES;

export function SpriteIcones() {
  return (
    <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
      {Object.entries(TRACES).map(([nom, trace]) => (
        <symbol key={nom} id={`i-${nom}`} viewBox="0 0 24 24">
          {trace}
        </symbol>
      ))}
    </svg>
  );
}

export function Icone({ nom, classe }: { nom: NomIcone; classe?: string }) {
  return (
    <svg class={`icone${classe ? ` ${classe}` : ''}`} aria-hidden="true" focusable="false">
      <use href={`#i-${nom}`} />
    </svg>
  );
}
