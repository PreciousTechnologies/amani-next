import crypto from 'crypto'

export interface SelcomOrderPayload {
  [key: string]: string | number | boolean | null | undefined
}

function formatTimestamp(date: Date): string {
  // Format like YYYY-MM-DDTHH:mm:ss+0300
  const pad = (n: number) => n.toString().padStart(2, '0')
  const yyyy = date.getFullYear()
  const MM = pad(date.getMonth() + 1)
  const dd = pad(date.getDate())
  const HH = pad(date.getHours())
  const mm = pad(date.getMinutes())
  const ss = pad(date.getSeconds())
  const tz = -date.getTimezoneOffset() // minutes ahead of UTC
  const sign = tz >= 0 ? '+' : '-'
  const tzh = pad(Math.floor(Math.abs(tz) / 60))
  const tzm = pad(Math.abs(tz) % 60)
  return `${yyyy}-${MM}-${dd}T${HH}:${mm}:${ss}${sign}${tzh}${tzm}`
}

export class SelcomApiClient {
  constructor(
    private baseUrl: string,
    private apiKey: string,
    private apiSecret: string
  ) {}

  private computeHeaders(payload: SelcomOrderPayload) {
    const authToken = `SELCOM ${Buffer.from(this.apiKey, 'ascii').toString('base64')}`
    const timestamp = formatTimestamp(new Date())
    const entries = Object.entries(payload).filter(([, v]) => v !== undefined)
    const signedFields = entries.map(([k]) => k).join(',')
    const data = ['timestamp=' + timestamp]
      .concat(entries.map(([k, v]) => `${k}=${v}`))
      .join('&')

    const hmac = crypto.createHmac('sha256', this.apiSecret)
    hmac.update(data)
    const digest = hmac.digest('base64')

    return { authToken, timestamp, signedFields, digest }
  }

  async post(path: string, payload: SelcomOrderPayload): Promise<any> {
    const { authToken, timestamp, signedFields, digest } = this.computeHeaders(payload)
    const res = await fetch(this.baseUrl + path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authToken,
        'Digest-Method': 'HS256',
        Digest: digest,
        Timestamp: timestamp,
        'Signed-Fields': signedFields,
      },
      body: JSON.stringify(payload),
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error((json && (json.message || json.error)) || 'Selcom request failed')
    }
    return json
  }
}
