export interface Step {
  title: string;
  place: string;
  period: string;
  note: string;
  /** Present when the step is a data point in the hero. x is a decimal year; y has no unit. */
  point?: { x: number; y: number; label: string };
}

/** Oldest first. Feeds both the hero figure and the "path" section. */
export const career: Step[] = [
  {
    title: 'BSc Mechanical Engineering',
    place: 'University of Bologna',
    period: '2013 – 2016',
    note: '110/110 cum laude. Thesis on a composite-material seat for solar vehicles.',
    point: { x: 2013.7, y: 0, label: 'BSc Mechanical Eng.' },
  },
  {
    title: 'MSc Aerospace Engineering',
    place: 'University of Bologna',
    period: '2016 – 2019',
    note: '110/110 cum laude. Thesis on deep neural networks for self-driving cars.',
    point: { x: 2016.8, y: 0.75, label: 'MSc Aerospace Eng.' },
  },
  {
    title: 'Junior R&D Engineer',
    place: 'Scuderia Toro Rosso F1, Faenza',
    period: '2017 – 2018',
    note: 'Selected for the 2018 Formula Future programme. New methods to analyze test data.',
    point: { x: 2017.9, y: 1.15, label: 'Toro Rosso F1' },
  },
  {
    title: 'Computer Vision Intern',
    place: 'VisLab, an Ambarella Inc. company, Parma',
    period: '2019',
    note: 'PyTorch models for autonomous driving: segmentation, 2D detection, monocular depth.',
  },
  {
    title: 'Data Scientist',
    place: 'Scuderia Ferrari F1, Maranello',
    period: '2019 – 2025',
    note: 'Joined through the 2019 F1 Academy Program and progressed to manager.',
    point: { x: 2019.8, y: 1.75, label: 'Ferrari F1, Data Scientist' },
  },
  {
    title: 'Data Science Manager',
    place: 'Scuderia Ferrari F1, Aerodynamics',
    period: '2025 – present',
    note: 'Leading a team of three data scientists in the Aerodynamics department.',
    point: { x: 2025.2, y: 2.75, label: 'Data Science Manager' },
  },
];
