'use client';

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { MbtiGroup, MbtiStats } from '@/src/data/mbtiData';
import { GROUP_THEME } from '@/src/lib/mbtiTheme';

interface MbtiRadarChartProps {
  stats: MbtiStats;
  group: MbtiGroup;
}

export default function MbtiRadarChart({ stats, group }: MbtiRadarChartProps) {
  const theme = GROUP_THEME[group];

  const data = [
    { subject: '표현력', value: stats.expressiveness },
    { subject: '질투심', value: stats.jealousy },
    { subject: '연락빈도', value: stats.contactFrequency },
    { subject: '계획성', value: stats.planOriented },
    { subject: '공감력', value: stats.empathy },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="74%" data={data}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
          />
          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="연애 스탯"
            dataKey="value"
            stroke={theme.chartStroke}
            fill={theme.chartFill}
            fillOpacity={0.28}
            strokeWidth={2.5}
          />
          <Tooltip
            formatter={(value) => [`${value}점`, '수치']}
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              fontSize: '12px',
              fontWeight: 600,
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
