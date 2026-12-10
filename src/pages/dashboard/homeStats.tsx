import { useState, useEffect } from 'react';
import { getUserHomeStats } from '../../api/user';
import ClimbsByDatePlot from './climbsByDatePlot';
import { BarChart, XAxis, YAxis, Bar, ResponsiveContainer, Tooltip } from 'recharts';
import type { SendData } from './climbsByDatePlot';

import type { UserStats } from '../../models/user_models';

function HomeStats() {
    const [loading, setLoading] = useState<boolean>(true);
    const [ overallStats, setOverallStats ] = useState<UserStats | undefined>({
        total_sessions: 0,
        highest_grade: 0,
        avg_sent_grade: 0,
        most_frequented_gym: '',
        sends_by_grade: [],
    });
    const [ pastMonthStats, setPastMonthStats ] = useState<UserStats | undefined>({
        total_sessions: 0,
        highest_grade: 0,
        avg_sent_grade: 0,
        most_frequented_gym: '',
        sends_by_grade: [],
    });
    const [ climbsByDate, setClimbsByDate ] = useState<SendData[]>([]);
    
    useEffect(() => {
        async function loadStats() {
            const response = await getUserHomeStats();

            if(!response.ok) {
                console.log('Set errors');
            } else {
                setOverallStats(response.data?.overall)
                setPastMonthStats(response.data?.past_month)
                setClimbsByDate(response.data?.climbs_by_date ?? [])
            }
            setLoading(false);
        }

        loadStats();
    }, [])

    function CustomTooltip({ active, payload }: {active?: boolean, payload?: any}) {
        if (!active || !payload?.length) return null;

        return (
            <div
            style={{
                background: "white",
                border: "1px solid #ccc",
                borderRadius: 8,
                padding: "6px 10px",
            }}
            >
            {payload[0].value}
            </div>
        );
    }

    const renderStats = (title: string, stats: UserStats | undefined) => {
        if (!stats) {
            return (<p>Unable to load stats.</p>)
        }

        const highest_climb_count = stats.sends_by_grade.reduce((max, current) => Math.max(max, current.sends), 0);
        return (
            <div className="home-stats__card">
                <h2>{title}</h2>

                <div className="home-stats__body stats__body">
                    <div>
                        <table className="home-stats__table">
                            <tbody>
                                <tr>
                                    <th scope="row">Total sessions</th>
                                    <td>{stats.total_sessions}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Highest grade</th>
                                    <td>{stats.highest_grade}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Avg grade climbed</th>
                                    <td>{stats.avg_sent_grade}</td>
                                </tr>
                                <tr>
                                    <th scope="row">Favorite gym</th>
                                    <td>{stats.most_frequented_gym}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div>
                        <ResponsiveContainer width={250} height={150} >
                            <BarChart
                                data={stats.sends_by_grade}
                            >
                                <XAxis 
                                    dataKey="vgrade" 
                                    tickLine={false} 
                                    axisLine={false} 
                                    tickFormatter={(grade) => `V${grade}`}
                                    tick={{ fontSize: 12 }} />
                                <YAxis 
                                    width="auto" 
                                    tickLine={false} 
                                    axisLine={false} 
                                    tick={{ fontSize: 12 }} 
                                    allowDecimals={false} 
                                    domain={[0, highest_climb_count]} />
                                <Bar dataKey="sends" fill="#6f9f76" barSize={20} />
                                <Tooltip cursor={false} content={<CustomTooltip />} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        )
    }

    return(
        <>
            {loading ? (
                <p>Loading sessions…</p>
            ) : (
                <>
                    <ClimbsByDatePlot data={climbsByDate} />
                    <div className="home-stats">
                        {renderStats('Overall', overallStats)}
                        {renderStats('Past 30 days', pastMonthStats)}
                    </div>
                </>
            )}
        </>
    )
}

export default HomeStats;

// Plots:

// Two line plots
// 1 has X-axis as vgrades
// 1 has X-axis as dates

// One Line Plot
// X-axis shows dates (user can manipulate the range)
// Y-axis is manipulatable by user (sends, send rate, fall rate, attempts, etc.)
// Each lines is a vgrade - user can manipulate number of lines displayed.