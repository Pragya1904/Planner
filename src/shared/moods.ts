export const MOODS = [
  { value: 1, label: 'Rough', face: '😞' },
  { value: 2, label: 'Low', face: '😕' },
  { value: 3, label: 'Okay', face: '😐' },
  { value: 4, label: 'Good', face: '🙂' },
  { value: 5, label: 'Great', face: '😄' },
];

export const moodFor = (value: number | undefined) => MOODS.find((mood) => mood.value === value);
