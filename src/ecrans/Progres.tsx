import { useState } from 'preact/hooks';
import { etat, maintenant } from '../app/etat';
import { Icone } from '../app/icones';
import { nomCourt } from '../domaine/lecture.ts';
import { badges, historique, livresParJour, niveau, obtenu, serie } from '../domaine/jeu.ts';
import { livre, LIVRES } from '../donnees/livres.ts';

const long = (d: number | Date) => new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const pluriel = (n: number, un: string, des: string) => `${n} ${n > 1 ? des : un}`;

/** Livres lus par jour : une seule série, des barres, une échelle en nombres entiers. */
function Graphique() {
  const [duree, setDuree] = useState<14 | 30>(14);
  const [actif, setActif] = useState<number | null>(null);
  const jours = livresParJour(etat.value, duree, maintenant.value);
  const total = jours.reduce((n, j) => n + j.livres, 0);
  const haut = Math.max(2, ...jours.map((j) => j.livres));
  const pas = Math.ceil(haut / 4);
  const max = Math.ceil(haut / pas) * pas;
  const reperes = Array.from({ length: max / pas + 1 }, (_, i) => i * pas);
  const ecart = duree === 14 ? 3 : 7;
  const vu = actif === null ? undefined : jours[actif];
  return (
    <section class="pile">
      <div class="ligne entre">
        <h2>Livres lus par jour</h2>
        <div class="ui-tabs" role="group" aria-label="Période">
          {([14, 30] as const).map((n) => (
            <button
              key={n}
              type="button"
              class="ui-tabs__trigger"
              aria-pressed={duree === n}
              onClick={() => {
                setDuree(n);
                setActif(null);
              }}
            >
              {`${n} jours`}
            </button>
          ))}
        </div>
      </div>
      <p class="att">{total ? `${pluriel(total, 'lecture', 'lectures')} en ${duree} jours, relectures comprises.` : `Aucune lecture depuis ${duree} jours.`}</p>
      <div class="graphique" role="img" aria-label={`Livres lus par jour sur ${duree} jours : ${jours.filter((j) => j.livres).map((j) => `${long(j.date)}, ${j.livres}`).join(' ; ') || 'aucun'}`} onPointerLeave={(ev) => ev.pointerType === 'mouse' && setActif(null)}>
        {reperes.map((r) => (
          <div key={r} class="repere" style={{ bottom: `${(r / max) * 100}%` }}>
            <span>{r}</span>
          </div>
        ))}
        <div class="barres">
          {jours.map((j, i) => (
            <div key={j.jour} class={i === actif ? 'jour-barre actif' : 'jour-barre'} onPointerEnter={() => setActif(i)} onPointerDown={() => setActif(i)}>
              {j.livres > 0 && <i style={{ height: `${(j.livres / max) * 100}%` }} />}
              {(duree - 1 - i) % ecart === 0 && <span class="date">{new Date(j.date).getDate()}</span>}
            </div>
          ))}
        </div>
        {vu && actif !== null && (
          <div class="bulle" style={{ left: `${((actif + 0.5) / duree) * 100}%`, translate: `-${((actif + 0.5) / duree) * 100}% 0` }}>
            <b>{pluriel(vu.livres, 'livre', 'livres')}</b>
            <span>{long(vu.date)}</span>
          </div>
        )}
      </div>
    </section>
  );
}

function Historique() {
  const [tout, setTout] = useState(false);
  const jours = historique(etat.value);
  const vus = tout ? jours : jours.slice(0, 7);
  return (
    <section class="pile">
      <h2>Historique</h2>
      {jours.length === 0 && <p class="att">Vos lectures et vos révisions s’afficheront ici, jour par jour.</p>}
      <ul class="jours">
        {vus.map((j) => (
          <li key={j.jour}>
            <h3>{long(new Date(`${j.jour}T12:00:00`))}</h3>
            {j.lectures.map(({ id, relecture }, i) => {
              const l = livre(id);
              return (
                l && (
                  <p key={i}>
                    <a href={`#livre/${id}`}>{nomCourt(l)}</a>
                    {relecture && <span class="att"> relu</span>}
                  </p>
                )
              );
            })}
            {j.revues > 0 && <p class="att">{`${pluriel(j.revues, 'idée revue', 'idées revues')}, ${pluriel(j.justes, 'bonne réponse', 'bonnes réponses')}`}</p>}
          </li>
        ))}
      </ul>
      {jours.length > vus.length && (
        <button type="button" class="ui-btn ui-btn--outline auto" onClick={() => setTout(true)}>
          Voir tout l’historique
        </button>
      )}
    </section>
  );
}

export function Progres() {
  const n = niveau(etat.value);
  const s = serie(etat.value, maintenant.value);
  const b = badges(etat.value, LIVRES, maintenant.value);
  return (
    <>
      <h1 tabIndex={-1}>Progrès</h1>
      <section class="chiffres">
        <div class="ui-card">
          <p class="pt att">{`Niveau ${n.rang}`}</p>
          <p class="nombre">{n.nom}</p>
          <div class="barre" role="progressbar" aria-label="Avancement vers le niveau suivant" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(n.part * 100)}>
            <i style={{ width: `${n.part * 100}%` }} />
          </div>
          <p class="pt att">{`${pluriel(n.points, 'point', 'points')}. ${n.suivant ? `Encore ${n.suivant.manque} pour « ${n.suivant.nom} ».` : 'Dernier niveau atteint.'}`}</p>
        </div>
        <div class="ui-card">
          <p class="pt att">Série</p>
          <p class="nombre">{pluriel(s.actuelle, 'jour', 'jours')}</p>
          <p class="pt att">{`Record : ${pluriel(s.record, 'jour', 'jours')}. Lisez ou révisez pour continuer. Un jour manqué ne casse rien, deux de suite oui.`}</p>
        </div>
      </section>
      <Graphique />
      <section class="pile">
        <h2>{`Badges : ${b.filter(obtenu).length} sur ${b.length}`}</h2>
        <ul class="badges">
          {b.map((x) => (
            <li key={x.id} class={obtenu(x) ? 'gagne' : ''}>
              <span class="medaille">
                <Icone nom={obtenu(x) ? 'coche' : 'medaille'} />
              </span>
              <div>
                <b>{x.nom}</b>
                <span class="pt att">{x.regle}</span>
                <span class="pt att">{obtenu(x) ? 'Obtenu' : `${x.fait} sur ${x.sur}`}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <Historique />
      <details class="pt">
        <summary>Comment se gagnent les points</summary>
        <p>Un livre fini : 20 points. Une relecture : 10 points, une fois par jour et par livre. Une idée révisée : 2 points si la réponse est juste, 1 sinon.</p>
      </details>
    </>
  );
}
