import { useSQLiteContext } from 'expo-sqlite';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

import { ecrireReglage, lireReglage } from '../data/reglages';
import {
  actualiserLaSante,
  demanderLaCle,
  EtatDuCoffre,
  regarderLeCoffre,
} from '../data/sante';

const TOUTES_LES = 20_000; // 20 secondes
// Si Health Connect nous dit qu'on demande trop souvent, on va prendre l'air
const PAUSE = 5 * 60_000;

type Sante = EtatDuCoffre & {
  // Dernière fois qu'on a demandé, et dernière fois qu'il y avait du nouveau (en millisecondes)
  verifie: number | null;
  recu: number | null;
  occupe: boolean;
  relire: () => Promise<void>;
  brancher: () => Promise<void>;
};

const RIEN: Sante = {
  etat: 'absent',
  autorises: [],
  verifie: null,
  recu: null,
  occupe: false,
  relire: async () => {},
  brancher: async () => {},
};

const Contexte = createContext<Sante>(RIEN);

export function useSante(): Sante {
  return useContext(Contexte);
}

// Tant que l'app est à l'écran, on demande des nouvelles de mon corps toutes les 20 secondes.
// Personne d'autre ne le fait aussi souvent. Même pas moi.
export function SanteProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [coffre, setCoffre] = useState<EtatDuCoffre>({ etat: 'absent', autorises: [] });
  const [verifie, setVerifie] = useState<number | null>(null);
  const [recu, setRecu] = useState<number | null>(null);
  const [occupe, setOccupe] = useState(false);
  const dejaEnTrain = useRef(false);
  const pasAvant = useRef(0);

  const actualiser = useCallback(
    async (deZero: boolean) => {
      if (dejaEnTrain.current || Date.now() < pasAvant.current) return;
      dejaEnTrain.current = true;
      if (deZero) setOccupe(true);
      try {
        const etat = await regarderLeCoffre();
        setCoffre(etat);
        if (etat.autorises.length === 0) return;

        const nouveau = await actualiserLaSante(db, etat.autorises, deZero, () =>
          setRecu(Date.now())
        );
        const maintenant = Date.now();
        setVerifie(maintenant);
        if (nouveau) {
          await ecrireReglage(db, 'sante-recu', maintenant);
          setRecu(maintenant);
        }
      } catch (erreur) {
        console.warn('Health Connect boude', erreur);
        pasAvant.current = Date.now() + PAUSE;
      } finally {
        dejaEnTrain.current = false;
        setOccupe(false);
      }
    },
    [db]
  );

  useEffect(() => {
    lireReglage<number | null>(db, 'sante-recu', null).then(setRecu);
  }, [db]);

  useEffect(() => {
    let minuteur: ReturnType<typeof setInterval> | undefined;

    function demarrer() {
      clearInterval(minuteur);
      actualiser(true);
      minuteur = setInterval(() => actualiser(false), TOUTES_LES);
    }

    if (AppState.currentState === 'active') demarrer();
    const oreille = AppState.addEventListener('change', (etat) => {
      // App rangée dans la poche = on arrête, la batterie n'a rien fait de mal
      if (etat === 'active') demarrer();
      else clearInterval(minuteur);
    });
    return () => {
      clearInterval(minuteur);
      oreille.remove();
    };
  }, [actualiser]);

  const sante = useMemo<Sante>(
    () => ({
      ...coffre,
      verifie,
      recu,
      occupe,
      relire: async () => {
        // Demandé avec le doigt : on oublie la pause
        pasAvant.current = 0;
        await actualiser(true);
      },
      brancher: async () => {
        await demanderLaCle();
        pasAvant.current = 0;
        await actualiser(true);
      },
    }),
    [coffre, verifie, recu, occupe, actualiser]
  );

  return <Contexte.Provider value={sante}>{children}</Contexte.Provider>;
}
