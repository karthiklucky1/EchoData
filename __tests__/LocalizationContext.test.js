import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { LocalizationProvider, useTranslation } from '../lib/LocalizationContext';

// Helper component that consumes translation context
function TranslationTestComponent() {
  const { t, locale, setLocale } = useTranslation();
  return (
    <div>
      <span data-testid="locale-val">{locale}</span>
      <span data-testid="title-val">{t('community_lobby')}</span>
      <span data-testid="fallback-val">{t('non_existent_key')}</span>
      <button onClick={() => setLocale('hi')} data-testid="btn-hi">Switch to Hindi</button>
      <button onClick={() => setLocale('es')} data-testid="btn-es">Switch to Spanish</button>
    </div>
  );
}

describe('LocalizationContext', () => {
  it('provides default english locale and translates keys', () => {
    render(
      <LocalizationProvider>
        <TranslationTestComponent />
      </LocalizationProvider>
    );

    expect(screen.getByTestId('locale-val')).toHaveTextContent('en');
    expect(screen.getByTestId('title-val')).toHaveTextContent('Community Lobby');
  });

  it('updates translations when locale changes', () => {
    render(
      <LocalizationProvider>
        <TranslationTestComponent />
      </LocalizationProvider>
    );

    const btnHi = screen.getByTestId('btn-hi');
    fireEvent.click(btnHi);

    expect(screen.getByTestId('locale-val')).toHaveTextContent('hi');
    expect(screen.getByTestId('title-val')).toHaveTextContent('सामुदायिक लॉबी');

    const btnEs = screen.getByTestId('btn-es');
    fireEvent.click(btnEs);

    expect(screen.getByTestId('locale-val')).toHaveTextContent('es');
    expect(screen.getByTestId('title-val')).toHaveTextContent('Lobby de la Comunidad');
  });

  it('falls back to key if translation key does not exist', () => {
    render(
      <LocalizationProvider>
        <TranslationTestComponent />
      </LocalizationProvider>
    );

    expect(screen.getByTestId('fallback-val')).toHaveTextContent('non_existent_key');
  });
});
