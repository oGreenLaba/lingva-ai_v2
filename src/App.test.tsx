import React from 'react';
import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import App from './App';

test('renders main app title', () => {
  render(
      <MemoryRouter>
        <App/>
      </MemoryRouter>
  );

  expect(screen.getByText(/english words and phrases/i)).toBeInTheDocument();
});
