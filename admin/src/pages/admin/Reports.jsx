import { useState } from 'react'
import SalesChart from '../../components/admin/SalesChart.jsx'

export default function Reports() {
  const [range, setRange] = useState('30d')

  return (
    <div className="flex flex-col gap-6">
      <SalesChart range={range} onRangeChange={setRange} />
    </div>
  )
}
