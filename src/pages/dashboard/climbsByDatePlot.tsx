import { Line, XAxis, YAxis, CartesianGrid, Legend, createHorizontalChart, ResponsiveContainer } from 'recharts';

const fakeData = [
    { date: '2024-06-01', v3: 1, v4: 0, v5: 2, v6: 1, v2: 2, v1: 2, v0: 2 },
    { date: '2024-06-02', v3: 3, v4: 1, v5: 0, v6: 1, v2: 2, v1: 2, v0: 2 },
    { date: '2024-06-03', v3: 7, v4: 3, v5: 1, v6: 1, v2: 2, v1: 2, v0: 2 },
];
const Typed = createHorizontalChart()({ XAxis, YAxis, Line });

// fix this
export type SendData = {
    date: string;
    v3: number;
    v4: number;
    v5: number;
    v6: number;
    v2: number;
    v1: number;
    v0: number;
    v7: number;
    v8: number;
    v9: number;
};
// parameters for plot
// vgrade represented by min, max or self-grade (default to max)
// turn on/pff boulder type (indoor, outdoor, kilter) (default to all)
// Date range must be specified (default to past 3 months)
// For now, vgrade low and vgrade high is chosen to define the range of vgrades to display. In the future - select the exact grades (ex: [v2, v5, v6])


export default function ClimbsByDatePlot(props: { data: SendData[] }) {
    const seriesKeys = Object.keys(fakeData[0] ?? {}).filter(key => key !== 'date');

    const colorForIndex = (index: number) =>
        `hsl(${(index * 137.508) % 360} 70% 65%)`;

    return (
        <div className="home-stats__card">
            <h2>Plot</h2>

            <div className="home-stats__body stats__body">
                <div>
                    <ResponsiveContainer width={750} height={150} >
                        <Typed.LineChart
                            data={props.data}
                            responsive
                            margin={{
                                top: 5,
                                right: 0,
                                left: 0,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid opacity={0.3} strokeDasharray="9 9" />
                            <Typed.XAxis 
                                dataKey="date" 
                                tickLine={false} 
                                axisLine={false} 
                                tickFormatter={(date) => {
                                    const d = new Date(date);
                                    return `${d.getMonth() + 1}/${d.getDate()}`;
                                }}
                                tick={{ fontSize: 9 }} />
                            <Typed.YAxis 
                                width="auto" 
                                tickLine={false} 
                                axisLine={false}
                                tick={{ fontSize: 12 }} 
                                allowDecimals={false}  />
                            <Legend />
                            {
                                seriesKeys.map((key) => (
                                    <Typed.Line key={key} dataKey={key} name={key.toUpperCase()} stroke={colorForIndex(seriesKeys.indexOf(key))}  />
                                ))
                            }
                        </Typed.LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}