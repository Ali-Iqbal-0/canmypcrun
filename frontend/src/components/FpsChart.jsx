import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = { Min: '#f97316', Avg: '#22c55e', Max: '#38bdf8' }

/** Recharts bar chart of min / avg / max FPS. Values are estimates, never benchmarks. */
export default function FpsChart({ fps }) {
  const data = [
    { name: 'Min FPS', value: fps.minFps },
    { name: 'Avg FPS', value: fps.avgFps },
    { name: 'Max FPS', value: fps.maxFps },
  ]
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 13 }} />
          <YAxis tick={{ fill: '#94a3b8', fontSize: 13 }} />
          <Tooltip
            contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#f1f5f9' }}
            formatter={(v) => [`${v} FPS`, 'Estimated FPS']}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]}>
            {data.map((d) => (
              <Cell key={d.name} fill={COLORS[d.name.split(' ')[0]]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
