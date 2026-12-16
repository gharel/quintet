import { useRef, useState } from 'preact/hooks';
import { Confirmation } from '../app/Dialogue';
import { changer, effacer, etat } from '../app/etat';
import { RechercheMaj } from '../app/MiseAJour';
import { exporterEtat, importerEtat, type Etat } from '../domaine/sauvegarde.ts';
import { LIVRES } from '../donnees/livres.ts';

export function Reglages() {
  const fichier = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [aImporter, setAImporter] = useState<Etat | null>(null);
  const [aEffacer, setAEffacer] = useState(false);

  const exporter = () => {
    const date = new Date().toISOString().slice(0, 10);
    const url = URL.createObjectURL(new Blob([exporterEtat(etat.value, date)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `quintet-${date}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMessage('Fichier enregistré.');
  };
  const lire = async (f: File | undefined) => {
    if (!f) return;
    const e = f.size < 1e6 ? importerEtat(await f.text(), LIVRES) : null;
    if (e) setAImporter(e);
    else setMessage('Ce fichier ne vient pas de Quintet.');
  };

  return (
    <>
      <h1 tabIndex={-1}>Réglages</h1>
      <section class="pile">
        <h2>Vos données</h2>
        <p>Vos lectures, vos révisions, vos progrès et votre carnet restent sur cet appareil.</p>
        <div class="ligne">
          <button type="button" class="ui-btn ui-btn--outline" onClick={exporter}>
            Exporter
          </button>
          <button type="button" class="ui-btn ui-btn--outline" onClick={() => fichier.current?.click()}>
            Importer
          </button>
          <button type="button" class="ui-btn ui-btn--destructive" onClick={() => setAEffacer(true)}>
            Tout effacer
          </button>
          <input
            ref={fichier}
            id="fichier-import"
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const i = e.currentTarget;
              void lire(i.files?.[0]).then(() => (i.value = ''));
            }}
          />
        </div>
        <p class="att pt" role="status">
          {message}
        </p>
      </section>
      <section class="pile">
        <h2>Les résumés</h2>
        <p>Chaque résumé est un texte original, écrit avec une IA. Les idées sont reformulées, et l’appli n’a aucun lien avec les auteurs ni les éditeurs.</p>
        <p>Une erreur reste possible. Pour les preuves, les nuances et les exemples, lisez le livre.</p>
      </section>
      <section class="pile">
        <h2>Application</h2>
        <p>Version {__VERSION_QUINTET__}</p>
        <RechercheMaj />
      </section>
      {aImporter && (
        <Confirmation
          titre="Importer ce fichier ?"
          texte="Vos lectures, vos révisions, vos progrès et votre carnet seront remplacés par ceux du fichier."
          action="Remplacer"
          destructive={false}
          onNon={() => setAImporter(null)}
          onOui={() => {
            changer(aImporter, true);
            setAImporter(null);
            setMessage('Données importées.');
          }}
        />
      )}
      {aEffacer && (
        <Confirmation
          titre="Tout effacer ?"
          texte="Vos lectures, vos révisions, vos progrès et votre carnet seront effacés de cet appareil."
          action="Effacer"
          onNon={() => setAEffacer(false)}
          onOui={() => {
            effacer();
            setAEffacer(false);
            setMessage('Données effacées.');
          }}
        />
      )}
    </>
  );
}
