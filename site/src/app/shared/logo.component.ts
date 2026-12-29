import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Marca "TD" de `original/index.html:513-520`. As cores ficam fixas de propósito: é o logo, e ele não
 * muda com o tema. Decorativo, porque o nome da empresa sempre aparece em texto ao lado.
 */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="13"
        fill="#0a1c38"
        stroke="#f6b50c"
        stroke-width="2"
      />
      <path
        d="M11 45 C25 45 28 20 53 20"
        stroke="#f6b50c"
        stroke-width="3.6"
        fill="none"
        stroke-linecap="round"
      />
      <path
        d="M11 45 C25 45 28 20 53 20"
        stroke="#fff"
        stroke-width="1"
        stroke-dasharray="3 5"
        fill="none"
        stroke-linecap="round"
      />
      <text
        x="13"
        y="41"
        font-family="Archivo,sans-serif"
        font-weight="900"
        font-size="23"
        fill="#fff"
        font-style="italic"
      >
        T
      </text>
      <text
        x="29"
        y="47"
        font-family="Archivo,sans-serif"
        font-weight="900"
        font-size="29"
        fill="#f6b50c"
        font-style="italic"
      >
        D
      </text>
    </svg>
  `,
  styles: `
    :host {
      display: block;
      flex: 0 0 auto;
      width: 2.75rem;
      height: 2.75rem;
    }
    svg {
      width: 100%;
      height: 100%;
    }
  `,
})
export class LogoComponent {}
