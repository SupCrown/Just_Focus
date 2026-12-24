import { chercherModeles, estimerPrix, garderLesBons, ModeleOpenRouter } from '../modelesDuCoach';

const bon: ModeleOpenRouter = {
  id: 'marque/cerveau',
  name: 'Marque: Cerveau',
  endpoints: ['/api/v1/chat/completions', '/api/v1/messages'],
  supported_parameters: ['tools', 'temperature'],
  top_provider: { max_completion_tokens: 64000 },
  pricing: { prompt: '0.000001', completion: '0.000002' },
  reasoning: { supported_efforts: ['high', 'medium', 'low'] },
};

describe('modèles d’OpenRouter', () => {
  test('garde ceux qui savent faire le coach', () => {
    expect(garderLesBons([bon])).toEqual([
      {
        id: 'marque/cerveau',
        nom: 'Marque: Cerveau',
        effort: true,
        effortMoyen: true,
        prix: 'environ 1 $ les 100 messages',
      },
    ]);
  });

  test('tout doux ou à fond, mais rien au milieu', () => {
    const entier = { ...bon, reasoning: { supported_efforts: ['max', 'high', 'low'] } };
    expect(garderLesBons([entier])[0]).toMatchObject({ effort: true, effortMoyen: false });
  });

  test('jette les autres', () => {
    const mauvais: ModeleOpenRouter[] = [
      { ...bon, id: '~marque/cerveau-latest' },
      { ...bon, supported_parameters: ['temperature'] },
      { ...bon, endpoints: ['/api/v1/images'] },
      { ...bon, top_provider: { max_completion_tokens: 4096 } },
    ];
    expect(garderLesBons(mauvais)).toEqual([]);
  });

  test('un modèle qui ne raconte presque rien ne fait pas planter la liste', () => {
    const timide = { id: 'a/b', name: 'B', supported_parameters: ['tools'], pricing: bon.pricing };
    expect(garderLesBons([timide])[0].effort).toBe(false);
    expect(garderLesBons([{ ...timide, reasoning: null, top_provider: null }])).toHaveLength(1);
  });

  test('le prix, à la louche', () => {
    expect(estimerPrix(0, 0)).toBe('gratuit');
    expect(estimerPrix(-1, -1)).toBe('prix variable');
    expect(estimerPrix(0.000004, 0.00002)).toBe('environ 5,2 $ les 100 messages');
    expect(estimerPrix(0.00000001, 0.00000001)).toContain('moins de 0,1 $');
  });

  test('cherche dans le nom et dans le prix, dans n’importe quel ordre', () => {
    const modeles = garderLesBons([
      bon,
      { ...bon, id: 'marque/cervelet:free', name: 'Cervelet', pricing: { prompt: '0', completion: '0' } },
    ]);
    expect(chercherModeles(modeles, '')).toHaveLength(2);
    expect(chercherModeles(modeles, ' gratuit MARQUE ').map((m) => m.nom)).toEqual(['Cervelet']);
    expect(chercherModeles(modeles, 'patate')).toEqual([]);
  });
});
