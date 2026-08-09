import { mapQuestionRow } from './question-response.dto';

describe('mapQuestionRow', () => {
  const baseRow = {
    id: 'q1',
    option_a: 'Volar',
    option_b: 'Ser invisible',
    image_url_a: null,
    image_url_b: null,
    votes_a: 25,
    votes_b: 75,
    total_votes: 100,
    is_active: true,
    created_at: '2026-01-01T00:00:00Z',
  };

  it('calcula porcentajes y expone conteos', () => {
    const result = mapQuestionRow(baseRow);
    expect(result.percentage_a).toBe(25);
    expect(result.percentage_b).toBe(75);
    expect(result.votes_a).toBe(25);
    expect(result.votes_b).toBe(75);
    expect(result.user_choice).toBeNull();
  });

  it('propaga user_choice cuando se envía', () => {
    const result = mapQuestionRow(baseRow, 'B');
    expect(result.user_choice).toBe('B');
  });

  it('devuelve 0 cuando no hay votos', () => {
    const result = mapQuestionRow({
      ...baseRow,
      votes_a: 0,
      votes_b: 0,
      total_votes: 0,
    });
    expect(result.percentage_a).toBe(0);
    expect(result.percentage_b).toBe(0);
  });

  it('propaga image_url null cuando no hay imágenes', () => {
    const result = mapQuestionRow(baseRow);
    expect(result.image_url_a).toBeNull();
    expect(result.image_url_b).toBeNull();
  });

  it('expone las image_urls cuando existen', () => {
    const result = mapQuestionRow({
      ...baseRow,
      image_url_a: 'https://cdn.example.com/vol.png',
      image_url_b: 'https://cdn.example.com/invisible.png',
    });
    expect(result.image_url_a).toBe('https://cdn.example.com/vol.png');
    expect(result.image_url_b).toBe('https://cdn.example.com/invisible.png');
  });
});
