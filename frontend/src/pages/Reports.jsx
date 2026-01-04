import React, { useEffect, useState } from 'react'
import { generateSalesSummary, listReports, downloadReportUrl } from '../api'
import { motion } from 'framer-motion'

export default function Reports() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [genLoading, setGenLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const data = await listReports({})
      setItems(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const generate = async () => {
    setGenLoading(true)
    try {
      await generateSalesSummary({ from: from || undefined, to: to || undefined })
      await load()
    } catch (e) {
      alert(e?.response?.data?.error || 'Generate failed')
    } finally {
      setGenLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Reports</h2>
      <div className="card p-4 flex flex-wrap items-center gap-3">
        <input className="rounded bg-black/30 border border-white/10 px-3 py-2 outline-none focus:border-brand-500" type="date" value={from} onChange={(e)=>setFrom(e.target.value)} />
        <span className="text-white/60">to</span>
        <input className="rounded bg-black/30 border border-white/10 px-3 py-2 outline-none focus:border-brand-500" type="date" value={to} onChange={(e)=>setTo(e.target.value)} />
        <button className="btn-primary" onClick={generate} disabled={genLoading}>{genLoading? 'Generating...' : 'Generate Sales Summary (Excel)'}</button>
      </div>

      <h3 className="text-lg font-medium">Saved Reports</h3>
      {loading ? <div>Loading...</div> : (
        <div className="card overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-white/5">
              <tr className="text-left text-sm text-white/70">
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Title</th>
                <th className="px-3 py-2">Created</th>
                <th className="px-3 py-2 text-right">Size</th>
                <th className="px-3 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map(r => (
                <motion.tr key={r._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-t border-white/5">
                  <td className="px-3 py-2">{r.type}</td>
                  <td className="px-3 py-2">{r.title}</td>
                  <td className="px-3 py-2">{new Date(r.createdAt).toLocaleString()}</td>
                  <td className="px-3 py-2 text-right">{Math.round((r.size || 0)/1024)} KB</td>
                  <td className="px-3 py-2"><a className="text-brand-400 hover:text-brand-300" href={downloadReportUrl(r._id)}>Download</a></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
