const NICE_STEPS = [1, 2, 2.5, 5, 10] as const
const SECOND_MS = 1000
const MINUTE_MS = 60 * SECOND_MS
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS
const TIME_STEPS_MS = [
    SECOND_MS,
    5 * SECOND_MS,
    10 * SECOND_MS,
    30 * SECOND_MS,
    MINUTE_MS,
    2 * MINUTE_MS,
    5 * MINUTE_MS,
    10 * MINUTE_MS,
    15 * MINUTE_MS,
    30 * MINUTE_MS,
    HOUR_MS,
    2 * HOUR_MS,
    3 * HOUR_MS,
    6 * HOUR_MS,
    12 * HOUR_MS,
    DAY_MS,
    2 * DAY_MS,
    7 * DAY_MS,
    14 * DAY_MS,
    30 * DAY_MS,
] as const

/** Round values from `min` to at least `max`, for the lines of a value axis. */
export const niceTicks = (min: number, max: number, count: number) => {
    const span = max - min
    if (!Number.isFinite(span) || span <= 0) return [min, min + 1]
    const rough = span / Math.max(1, count)
    const magnitude = 10 ** Math.floor(Math.log10(rough))
    const step = (NICE_STEPS.find((nice) => nice * magnitude >= rough * 0.999) ?? 10) * magnitude
    const first = Math.floor(min / step)
    const last = Math.ceil(max / step - 1e-9)
    return Array.from({ length: last - first + 1 }, (_, index) => Number(((first + index) * step).toPrecision(12)))
}

/** Moments at whole minutes, hours or days of the local time. */
export const timeTicks = (from: number, to: number, count: number) => {
    const rough = (to - from) / Math.max(1, count)
    const step = TIME_STEPS_MS.find((candidate) => candidate >= rough) ?? 30 * DAY_MS
    const offset = new Date(from).getTimezoneOffset() * MINUTE_MS
    const first = Math.ceil((from - offset) / step) * step + offset
    return Array.from({ length: Math.max(0, Math.floor((to - first) / step) + 1) }, (_, index) => first + index * step)
}

const padTwo = (value: number) => String(value).padStart(2, '0')

/** A moment as short as the length of the axis allows. */
export const formatAxisTime = (at: number, rangeMs: number) => {
    const date = new Date(at)
    const day = `${date.getMonth() + 1}/${date.getDate()}`
    const time = `${padTwo(date.getHours())}:${padTwo(date.getMinutes())}`
    if (rangeMs > 3 * DAY_MS) return day
    if (rangeMs > DAY_MS) return `${day} ${time}`
    return rangeMs <= 10 * MINUTE_MS ? `${time}:${padTwo(date.getSeconds())}` : time
}

export const formatFullTime = (at: number) => {
    const date = new Date(at)
    const day = `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}`
    return `${day} ${padTwo(date.getHours())}:${padTwo(date.getMinutes())}:${padTwo(date.getSeconds())}`
}
