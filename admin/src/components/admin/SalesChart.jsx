import { motion } from 'framer-motion'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { DATE_RANGES, SALES_ANALYTICS_BY_RANGE, formatINR } from '../../data/adminData.js'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const revenue = payload.find((item) => item.dataKey === 'revenue')?.value
  const orders = payload.find((item) => item.dataKey === 'orders')?.value

  return (
    <div className="rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-serif text-sm font-semibold text-forest">{label}</p>
      {revenue !== undefined && (
        <p className="mt-1 flex items-center justify-between gap-4 font-semibold text-brand">
          <span>Revenue:</span>
          <span>{formatINR(revenue)}</span>
        </p>
      )}
      {orders !== undefined && (
        <p className="mt-0.5 flex items-center justify-between gap-4 font-semibold text-gold">
          <span>Orders:</span>
          <span>{orders}</span>
        </p>
      )}
    </div>
  )
}

export default function SalesChart({ range, onRangeChange }) {
  const data = SALES_ANALYTICS_BY_RANGE[range] || SALES_ANALYTICS_BY_RANGE['30d']

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-5 rounded-2xl border border-gold/25 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-xl font-semibold text-forest">Sales Overview</h2>
            <span className="rounded-full border border-gold/35 bg-ivory px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
              Demo Data
            </span>
          </div>
          <p className="mt-0.5 text-xs text-ink/60">Revenue trends (Line) vs Order volume (Bars)</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {DATE_RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onRangeChange(item.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                range === item.id
                  ? 'bg-forest text-gold-light'
                  : 'border border-gold/25 bg-ivory text-ink/70 hover:border-gold hover:text-forest'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E8CF8B" strokeOpacity={0.35} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#202820', fontSize: 12 }}
              axisLine={{ stroke: '#E8CF8B' }}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              tick={{ fill: '#07583F', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fill: '#C9A34A', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Bar
              yAxisId="right"
              dataKey="orders"
              name="Orders"
              fill="#C9A34A"
              radius={[8, 8, 0, 0]}
              barSize={26}
              animationDuration={650}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="revenue"
              name="Revenue (₹)"
              stroke="#07583F"
              strokeWidth={3}
              dot={{ r: 4, fill: '#043D2C', stroke: '#C9A34A', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#C9A34A', stroke: '#043D2C', strokeWidth: 2 }}
              animationDuration={750}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  )
}
