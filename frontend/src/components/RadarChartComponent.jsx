import React from 'react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip
} from 'recharts';

const RadarChartComponent = ({ data, candidateA, candidateB }) => {
  // data should be an array of objects: { subject: 'Math', A: 120, B: 110, fullMark: 150 }
  return (
    <div style={{ width: '100%', height: 400, padding: '10px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart
          cx="50%"
          cy="50%"
          outerRadius="60%"
          data={data}
          margin={{ top: 40, right: 40, bottom: 30, left: 40 }}
        >
          <PolarGrid stroke="rgba(255, 255, 255, 0.2)" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: '#f3f4f6', fontSize: 12, fontWeight: 500 }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fill: '#9ca3af', fontSize: 10 }}
            tickCount={5}
          />
          <Tooltip
            contentStyle={{ backgroundColor: 'rgba(17, 24, 39, 0.95)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '8px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)' }}
            itemStyle={{ color: '#f3f4f6' }}
          />
          <Legend wrapperStyle={{ color: '#f3f4f6', paddingTop: '10px' }} />
          <Radar name={candidateA} dataKey="A" stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.45} />
          {candidateB && (
            <Radar name={candidateB} dataKey="B" stroke="#22c55e" fill="#22c55e" fillOpacity={0.45} />
          )}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadarChartComponent;
