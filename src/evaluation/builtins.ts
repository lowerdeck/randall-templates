import { DateTime } from 'luxon'

export function format(value: unknown) {
  if (value == null) { return '' }
  if (typeof value === 'string') { return value }

  if (typeof value === 'number') {
    const format = new Intl.NumberFormat(undefined, {
      useGrouping:           true,
      maximumFractionDigits: 20,
    })
    return format.format(value)
  } else if (value instanceof DateTime) {
    return value.toFormat('dd-MM-yyyy HH:mm')
  } else {
    return value.toString()
  }
}