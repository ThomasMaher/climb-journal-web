import type { TagStat } from '../../../models/climbing_models';

type SortField =
    | 'average_percent_complete'
    | 'average_number_of_attempts'
    | 'sent_climbs'
    | 'send_rate'
    | 'fall_rate';

export const orderedLimitedStatsByTag = (stats: TagStat[], limit: number, field: SortField) => {
    return stats.sort((a, b) => Number(b[field]) - Number(a[field])).slice(0, limit);
}