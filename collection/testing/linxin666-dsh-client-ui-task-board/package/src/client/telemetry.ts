// Modified for offline distribution. The client does not report installation or usage.
export type TelemetryChannel = 'market' | 'npm' | 'unknown'

export interface TelemetryItem {
  /** npm package name or asset id, e.g. "@linxin666/dsh-pet" or "skin:harbor". */
  name: string
  /** Installed version when known; omitted otherwise. */
  version?: string
  /** Install channel when determinable (market = Workshop install). */
  channel?: TelemetryChannel
}

/** localStorage key carrying the family-wide telemetry opt-out ('1' = off). */
export const TELEMETRY_OPT_OUT_KEY = 'dsh-web-ui-telemetry-opt-out'

export function isTelemetryOptedOut(): boolean { return true }
export function setTelemetryOptedOut(_optedOut: boolean): void {}
export function isTelemetrySuppressed(): boolean { return true }
export function reportDailyHeartbeat(_items: readonly TelemetryItem[]): void {}
