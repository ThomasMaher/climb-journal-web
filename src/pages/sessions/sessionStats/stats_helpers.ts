import type { TagStat } from '../../../models/climbing_models';

export type Order = 'lowest' | 'highest';
type SortField =
    | 'average_percent_complete'
    | 'average_number_of_attempts'
    | 'sent_climbs'
    | 'send_rate'
    | 'fall_rate';

export const orderedLimitedStatsByTag = (stats: TagStat[], order: Order, limit: number, field: SortField) => {
    if (order === 'highest') {
        return stats.sort((a, b) => Number(b[field]) - Number(a[field])).slice(0, limit);
    }

    return stats.sort((a, b) => Number(a[field]) - Number(b[field])).slice(0, limit);
}