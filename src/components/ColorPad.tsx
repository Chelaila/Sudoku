import { IonRippleEffect } from '@ionic/react'
import { memo } from 'react'
import { LABELS } from '../i18n/labels'

interface ColorPadProps {
  readonly onColor: (color: number) => void
}

/** Replaces the number pad in color mode: 6 colors + "remove". */
export const ColorPad = memo(function ColorPad({ onColor }: ColorPadProps) {
  return (
    <div className="numpad color-pad">
      {LABELS.game.colors.map((name, i) => (
        <button
          key={name}
          type="button"
          className="numpad__key ion-activatable"
          onClick={() => onColor(i + 1)}
          aria-label={LABELS.game.colorKey(name)}
        >
          <span className="color-pad__swatch" data-color={i + 1} />
          <span className="numpad__left">{name}</span>
          <IonRippleEffect />
        </button>
      ))}
      <button
        type="button"
        className="numpad__key ion-activatable"
        onClick={() => onColor(0)}
        aria-label={LABELS.game.clearColorKey}
      >
        <span className="color-pad__swatch is-clear" />
        <span className="numpad__left">{LABELS.game.clearColor}</span>
        <IonRippleEffect />
      </button>
    </div>
  )
})
