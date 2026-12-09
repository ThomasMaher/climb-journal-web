import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getSessionStats } from '../../../api/sessions';
import { orderedLimitedStatsByTag } from './stats_helpers';
import { 
    Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts';

import type { ClimbsByGrade } from '../../../models/user_models';
import type { SessionStatsResponse, TagStat } from '../../../models/climbing_models';
import type { Order } from './stats_helpers';

type TagNumber = {
    sent_climbs: number;
    send_rate: number;
    average_number_of_attempts: number;
    fall_rate: number;
}

type StatOrder = {
    sent_climbs: Order;
    send_rate: Order;
    average_number_of_attempts: Order;
    fall_rate: Order;
}

export default function SessionStatsCard() {
    const { id } = useParams<{ id: string }>();

    const [sessionStats, setSessionStats] = useState<SessionStatsResponse | undefined>(undefined);
    const [tagNumbers, setTagNumbers] = useState<TagNumber>(
        {
            sent_climbs: 5,
            send_rate: 5,
            average_number_of_attempts: 5,
            fall_rate: 5
        }
    )
    const [tagOrders, setTagOrders] = useState<StatOrder>(
        {
            sent_climbs: 'highest',
            send_rate: 'highest',
            average_number_of_attempts: 'highest',
            fall_rate: 'highest'
        }
    )
    const [error, setError] = useState<string | undefined>(undefined);
    const [loading, setLoading] = useState<boolean>(false);
    const [totalTagNumber, setTotalTagNumber] = useState<number>(0);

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
                    setTotalTagNumber(response.data.climbs_by_tag.length);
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

    const renderClimbsByTagChart = (
        stats: TagStat[],
        title: string,
        name: string,
        dataKey: keyof TagNumber
    ) => {
        if (!stats || stats.length < 3) return (
            <p>Not enough data available</p>
        );

        return (
            <>
                <label className="session-stats__chart-control">
                    <select
                        value={tagOrders[dataKey]}
                        onChange={(e) => handleTagOrderChange(dataKey, e.target.value as Order)} >
                        <option value="highest">Highest</option>
                        <option value="lowest">Lowest</option>
                    </select>

                    <select
                        value={tagNumbers[dataKey]}
                        onChange={(e) => handleTagNumberChange(dataKey, Number(e.target.value))} >
                        {Array.from({ length: totalTagNumber-2}, (_, index) => index + 3).map((count) => (
                            <option key={count} value={count}>{count}</option>
                        ))}
                    </select>
                </label>
                
                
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

    const handleTagOrderChange = (tag: keyof TagNumber, value: Order) => {
        setTagOrders(prev => ({
            ...prev,
            [tag]: value
        }));
    }

    const handleTagNumberChange = (tag: keyof TagNumber, value: number) => {
        setTagNumbers(prev => ({
            ...prev,
            [tag]: value
        }));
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
                                    orderedLimitedStatsByTag(
                                        sessionStats.climbs_by_tag.slice(), 
                                        tagOrders.sent_climbs,
                                        tagNumbers.sent_climbs, 
                                        'sent_climbs'
                                    ), 
                                    'Send Count', 
                                    'Sends', 
                                    'sent_climbs',
                                )}
                            </div>

                            <div className="session-stats__chart session-stats__chart--labeled">
                                {renderClimbsByTagChart(
                                    orderedLimitedStatsByTag(
                                        sessionStats.climbs_by_tag.slice(), 
                                        tagOrders.send_rate,
                                        tagNumbers.send_rate, 
                                        'send_rate'
                                    ), 
                                    'Send Rate', 
                                    'Send Rate', 
                                    'send_rate',
                                )}
                            </div>
                        </div>
                    </section>

                    <section className="session-stats__section">
                        <h3>Falls by Tag</h3>
                        <div className="session-stats__charts">
                            <div className="session-stats__chart session-stats__chart--labeled">
                                {renderClimbsByTagChart(
                                    orderedLimitedStatsByTag(
                                        sessionStats.climbs_by_tag.slice(), 
                                        tagOrders.average_number_of_attempts,
                                        tagNumbers.average_number_of_attempts, 
                                        'average_number_of_attempts'
                                    ), 
                                    'Avg Number of Attempts', 
                                    'Avg Number of Attempts', 
                                    'average_number_of_attempts',
                                )}
                            </div>

                            <div className="session-stats__chart session-stats__chart--labeled">
                                {renderClimbsByTagChart(
                                    orderedLimitedStatsByTag(
                                        sessionStats.climbs_by_tag.slice(), 
                                        tagOrders.fall_rate,
                                        tagNumbers.fall_rate, 
                                        'fall_rate'
                                    ), 
                                    'Fall Rate', 
                                    'Fall Rate', 
                                    'fall_rate',
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            )}
        </div>
    )
}