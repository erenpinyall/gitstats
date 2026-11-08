import { render, screen } from '@testing-library/react';
import App from './App';

test('açılış ekranı arama alanını ve analiz düğmesini gösterir', () => {
  render(<App />);
  expect(screen.getByLabelText('GitHub kullanıcı adı')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /analiz et/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/gitstats/i);
});
