import { t } from '../lib/i18n'

/** Uma leitura que falhou: diz o que aconteceu e deixa tentar outra vez, em vez de ficar a carregar para sempre. */
export function LoadError({ retry }: { retry: () => void }) {
  return (
    <div className="notice error" role="alert">
      <span>{t('Não foi possível carregar.', 'Could not load.')}</span>
      <button type="button" className="link-button" onClick={retry} style={{ justifySelf: 'start' }}>
        {t('Tentar novamente', 'Try again')}
      </button>
    </div>
  )
}
