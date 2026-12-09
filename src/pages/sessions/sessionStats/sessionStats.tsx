import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getSessionStats } from '../../../api/sessions';
import { orderedLimitedStatsByTag } from './stats_helpers';
import { 
    Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';

import type { ClimbsByGrade } from '../../../models/user_models';
import type { SessionStatsResponse, TagStat } from '../../../models/climbing_models';

export default function SessionStatsCard() {
    const { id } = useParams<{ id: string }>();

    const [sessionStats, setSessionStats] = useState<SessionStatsResponse | undefined>(undefined);
    const [error, setError] = useState<string | undefined>(undefined);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        async function fetchSessionStats() {
            if (!id) return;
            setLoading(true);

            try {
                const response = await getSessionStats(id);
                if (!response.ok) {
                    setError(response.error ?? 'Unable to load stats');
                } else if (response.data) {
                    setSessionStats(response.data);
                }
            } catch {
                setError('An unexpected error occurred');
            } finally {
                setLoading(false);
            }
        }
        fetchSessionStats();
    }, [id])

    const highestClimbCount = () => {
        if (!sessionStats) return 0;

        return sessionStats.climbs_by_grade.reduce((max: number, current: ClimbsByGrade) => Math.max(max, current.sends), 0);
    }

    const renderClimbsByGradeChart = (stats: ClimbsByGrade[], yaxisLabel: string, dataKey: string) => {
        if (!stats || stats.length < 2) return (
            <p>Not enough data available</p>
        );

        return (
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats}>
                    <XAxis
                        dataKey="vgrade"
                        tickLine={false}
                        tickFormatter={(grade) => `V${grade}`}
                        tick={{ fontSize: 12 }} />
                    <YAxis
                        width="auto"
                        tickLine={false}
                        tick={{ fontSize: 12 }}
                        allowDecimals={false}
                        label={{ value: yaxisLabel, angle: -90, position: 'insideLeft' }}
                        domain={[0, highestClimbCount()]} />
                    <Bar dataKey={dataKey} fill="#6f9f76" barSize={20} />
                </BarChart>
            </ResponsiveContainer>
        )
    }

    const renderClimbsByTagChart = (stats: TagStat[], title: string, name: string, dataKey: string) => {
        if (!stats || stats.length < 3) return (
            <p>Not enough data available</p>
        );

        return (
            <>
                <div className="session-stats__chart-plot">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={stats}>
                            <PolarGrid stroke="#fff" strokeOpacity={0.25} />
                            <PolarAngleAxis dataKey="tag" />
                            <PolarRadiusAxis />
                            <Radar name={name} dataKey={dataKey} stroke="#6f9f76" fill="#6f9f76" fillOpacity={0.8} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                <p className="session-stats__chart-label">{title}</p>
            </>
        )
    }

    return (
        <div className="session-stats">
            <h2>Session Stats</h2>
            {loading && <p>Loading...</p>}
            {error && <p style={{color: 'red'}}>{error}</p>}
            {sessionStats && (
                <div className="session-stats__content">
                    <div className="session-stats__summary">
                        <p><span>Total Climbs</span><strong>{sessionStats.total_boulders}</strong></p>
                        <p><span>Highest Grade Sent</span><strong>V{sessionStats.highest_grade_sent}</strong></p>
                    </div>

                    <section className="session-stats__section">
                        <h3>Climbs by Grade</h3>
                        <div className="session-stats__charts">
                            <div className="session-stats__chart">
                                {renderClimbsByGradeChart(sessionStats.climbs_by_grade, 'Sends', 'sends')}
                            </div>

                            <div className="session-stats__chart">
                                {renderClimbsByGradeChart(sessionStats.climbs_by_grade, 'Falls', 'falls')}
                            </div>
                        </div>
                    </section>

                    <section className="session-stats__section">
                        <h3>Sends by Tag</h3>
                        <div className="session-stats__charts">
                            <div className="session-stats__chart session-stats__chart--labeled">
                                {renderClimbsByTagChart(
                                    orderedLimitedStatsByTag(sessionStats.climbs_by_tag.slice(), 5, 'sent_climbs'), 
                                    'Send Count', 
                                    'Sends', 
                                    'sent_climbs'
                                )}
                            </div>

                            <div className="session-stats__chart session-stats__chart--labeled">
                                {renderClimbsByTagChart(
                                    orderedLimitedStatsByTag(sessionStats.climbs_by_tag.slice(), 6, 'send_rate'), 
                                    'Send Rate', 
                                    'Send Rate', 
                                    'send_rate'
                                )}
                                {/* {renderClimbsByTagChart(sessionStats.x_highest_send_rate_by_tag, 'Send Rate', 'Send Rate', 'send_rate')} */}
                            </div>
                        </div>
                    </section>

                    <section className="session-stats__section">
                        <h3>Falls by Tag</h3>
                        <div className="session-stats__charts">
                            <div className="session-stats__chart session-stats__chart--labeled">
                                {renderClimbsByTagChart(
                                    orderedLimitedStatsByTag(sessionStats.climbs_by_tag.slice(), 3, 'average_number_of_attempts'), 
                                    'Avg Number of Attempts', 
                                    'Avg Number of Attempts', 
                                    'average_number_of_attempts'
                                )}
                                {/* {renderClimbsByTagChart(sessionStats.x_highest_fall_rate_by_tag, 'Number of Attempts', 'Attempts', 'attempts')} */}
                            </div>

                            <div className="session-stats__chart session-stats__chart--labeled">
                                {renderClimbsByTagChart(
                                    orderedLimitedStatsByTag(sessionStats.climbs_by_tag.slice(), 6, 'fall_rate'), 
                                    'fall Rate', 
                                    'fall Rate', 
                                    'fall_rate'
                                )}
                                {/* {renderClimbsByTagChart(sessionStats.x_lowest_percent_by_tag, '% Progress Toward Send', 'Lowest %', 'average_percent_complete')} */}
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </div>
    )
}