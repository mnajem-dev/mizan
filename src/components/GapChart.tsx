import { Bar, BarChart, CartesianGrid, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatAmount, monthName } from '../lib/format'

type Point = { name: string; month: string; total: number; fill: string; endLabel: string }

const tick = { fill: 'var(--color-muted)', fontSize: 12 }

/** One bar per month: the gap so far. Bars above the line mean short, below it money left over. */
export default function GapChart({ running, startMonth }: { running: number[]; startMonth: string }) {
  const points = running.map((total, index): Point => ({
    name: monthName(startMonth, index, { month: 'short' }),
    month: monthName(startMonth, index, { month: 'long', year: 'numeric' }),
    total,
    fill: total > 0 ? 'var(--color-shortfall)' : 'var(--color-accent)',
    endLabel: index === running.length - 1 ? formatAmount(Math.abs(total)) : '', // only the last bar gets a number
  }))
  const hasBoth = running.some((total) => total > 0) && running.some((total) => total < 0)

  return (
    <figure>
      {hasBoth && (
        <figcaption className="mb-4 flex flex-wrap gap-x-6 gap-y-1">
          <Key className="bg-shortfall" label="Short so far" />
          <Key className="bg-accent" label="Left over so far" />
        </figcaption>
      )}
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={points} margin={{ top: 24, right: 20, bottom: 0, left: 0 }} title="Gap so far, by month, in MRU">
          <CartesianGrid vertical={false} stroke="var(--color-line)" />
          <XAxis dataKey="name" interval={0} tick={tick} tickLine={false} axisLine={false} />
          <YAxis
            width="auto"
            // Room for the last bar's number when that bar points down.
            padding={{ bottom: running[running.length - 1] < 0 ? 24 : 0 }}
            tick={tick}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            tickFormatter={(value: number) => formatAmount(Math.abs(value))}
          />
          <ReferenceLine y={0} stroke="var(--color-control)" />
          <Tooltip
            cursor={{ fill: 'var(--color-tint)' }}
            content={({ active, payload }) => active && payload?.[0] && <PointInfo point={payload[0].payload} />}
          />
          {/* No animation: it would replay, and blank the bars, on every resize. */}
          <Bar dataKey="total" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false}>
            {/* The white outline keeps grid lines from running through the number. */}
            <LabelList
              dataKey="endLabel"
              position="top"
              fill="var(--color-ink)"
              stroke="var(--color-white)"
              strokeWidth={5}
              paintOrder="stroke"
              fontSize={16}
              fontWeight={700}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </figure>
  )
}

function PointInfo({ point }: { point: Point }) {
  return (
    <div className="rounded-control border border-line bg-white px-4 py-3">
      <p className="text-lg font-bold tabular-nums">{formatAmount(Math.abs(point.total))} MRU</p>
      <p className="text-sm text-muted">
        {point.total > 0 ? 'short' : 'left over'} by the end of {point.month}
      </p>
    </div>
  )
}

function Key({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`size-3 rounded-full ${className}`} />
      {label}
    </span>
  )
}
