/**
 * Groups values by a key and keeps the order in which keys first appear.
 * @param values - values to group
 * @param toKey - key of one value
 */
export const groupBy = <Value, Key>(values: readonly Value[], toKey: (value: Value) => Key) =>
    values.reduce((groups, value) => {
        const key = toKey(value)

        return groups.set(key, [...(groups.get(key) ?? []), value])
    }, new Map<Key, Value[]>())
