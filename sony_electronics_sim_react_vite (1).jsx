# Project: sony-electronics-sim (React + Vite)

This single-file project bundle contains all files you need to run a small virtual-stock web app for "소니전자 (SNE)". It uses Vite + React and Recharts for the chart. Tailwind is included in the instructions but this repo uses a small CSS file so you can run it immediately. Follow the README at the bottom to run locally or deploy to Vercel.

---

// package.json
{
  "name": "sony-electronics-sim",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "recharts": "^2.6.2"
  },
  "devDependencies": {
    "vite": "^5.0.0"
  }
}

---

// index.html
<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>소니전자 가상 주식시장</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

---

// src/main.jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

---

// src/App.jsx
import React, { useEffect, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer
} from 'recharts'

// Helper: format currency
const fmt = (v) => `₩${v.toLocaleString()}`

export default function App() {
  const INITIAL_PRICE = 10000
  const [price, setPrice] = useState(() => {
    const saved = localStorage.getItem('sne_price')
    return saved ? Number(saved) : INITIAL_PRICE
  })
  const [cash, setCash] = useState(() => {
    const saved = localStorage.getItem('sne_cash')
    return saved ? Number(saved) : 100000
  })
  const [shares, setShares] = useState(() => {
    const saved = localStorage.getItem('sne_shares')
    return saved ? Number(saved) : 0
  })
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('sne_history')
    return saved ? JSON.parse(saved) : [{ time: new Date().toLocaleTimeString(), price: INITIAL_PRICE }]
  })
  const [tradeAmount, setTradeAmount] = useState(1)

  // Simulate price move every 6 seconds (while tab active)
  useEffect(() => {
    const id = setInterval(() => {
      setPrice(prev => {
        const change = (Math.random() * 0.06) - 0.03 // -3% .. +3%
        const next = Math.max(100, Math.round(prev * (1 + change)))
        const time = new Date().toLocaleTimeString()
        setHistory(h => {
          const nh = [...h.slice(-49), { time, price: next }]
          localStorage.setItem('sne_history', JSON.stringify(nh))
          return nh
        })
        localStorage.setItem('sne_price', String(next))
        return next
      })
    }, 6000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    localStorage.setItem('sne_cash', String(cash))
  }, [cash])
  useEffect(() => {
    localStorage.setItem('sne_shares', String(shares))
  }, [shares])

  const buy = (count) => {
    const cost = count * price
    if (cost > cash) return alert('현금이 부족합니다.')
    setCash(c => c - cost)
    setShares(s => s + count)
  }
  const sell = (count) => {
    if (count > shares) return alert('보유 주식이 부족합니다.')
    setCash(c => c + count * price)
    setShares(s => s - count)
  }

  const reset = () => {
    if (!confirm('초기화하시겠어요? 모든 기록과 포트폴리오가 삭제됩니다.')) return
    localStorage.clear()
    window.location.reload()
  }

  const portfolioValue = cash + shares * price

  return (
    <div className="app">
      <header className="header">
        <h1>소니전자 (SNE) — 가상 주식시장</h1>
        <div className="price-box">
          <div className="price">{fmt(price)}</div>
          <div className="meta">시가총액 예시: ₩{(price * 1000000).toLocaleString()}</div>
        </div>
      </header>

      <main className="main">
        <section className="chart">
          <h2>가격 히스토리</h2>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" minTickGap={20} />
              <YAxis domain={[dataMin => Math.floor(dataMin * 0.9), 'dataMax']} />
              <Tooltip formatter={(value) => fmt(value)} />
              <Line type="monotone" dataKey="price" stroke="#8884d8" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section className="trade">
          <h2>거래소</h2>
          <div className="holdings">
            <div>현금: <b>{fmt(cash)}</b></div>
            <div>보유주식: <b>{shares} 주</b></div>
            <div>포트폴리오 가치: <b>{fmt(portfolioValue)}</b></div>
          </div>

          <div className="controls">
            <label>수량: </label>
            <input type="number" min="1" value={tradeAmount} onChange={e => setTradeAmount(Number(e.target.value))} />
            <button onClick={() => buy(tradeAmount)}>매수</button>
            <button onClick={() => sell(tradeAmount)}>매도</button>
            <button onClick={() => { setPrice(prev => { const next = Math.round(prev * (1 + (Math.random()*0.2 - 0.1))); const time = new Date().toLocaleTimeString(); setHistory(h => { const nh = [...h.slice(-49), { time, price: next }]; localStorage.setItem('sne_history', JSON.stringify(nh)); return nh }); localStorage.setItem('sne_price', String(next)); return next }) }}>임의 변동</button>
          </div>

          <div className="notes">
            <p>• 주가는 자동으로 6초마다 랜덤 변동합니다. (±3%)</p>
            <p>• 데이터는 브라우저 로컬스토리지에 저장되어 같은 브라우저에서 유지됩니다.</p>
          </div>

          <div style={{marginTop:12}}>
            <button className="reset" onClick={reset}>초기화</button>
          </div>
        </section>
      </main>

      <footer className="footer">
        <small>실제 금융상품이 아닙니다 — 교육용 가상 시뮬레이터입니다.</small>
      </footer>
    </div>
  )
}

---

// src/styles.css
:root{--bg:#0f172a;--card:#0b1220;--accent:#7c3aed}
*{box-sizing:border-box;font-family:Inter,ui-sans-serif,system-ui,Segoe UI,Roboto,'Helvetica Neue',Arial}
body{margin:0;background:linear-gradient(180deg,#071029,#07182a);color:#e6eef8}
.app{max-width:980px;margin:28px auto;padding:20px}
.header{display:flex;align-items:center;justify-content:space-between}
.header h1{font-size:1.4rem;margin:0}
.price-box{text-align:right}
.price{font-size:1.6rem;font-weight:700}
.meta{font-size:0.85rem;opacity:0.8}
.main{display:grid;grid-template-columns:1fr 360px;gap:18px;margin-top:18px}
.chart{background:rgba(255,255,255,0.03);padding:12px;border-radius:10px}
.trade{background:rgba(255,255,255,0.03);padding:12px;border-radius:10px}
.holdings div{margin:6px 0}
.controls{display:flex;gap:8px;align-items:center;margin-top:10px}
.controls input{width:80px;padding:6px;border-radius:6px;border:1px solid rgba(255,255,255,0.06);background:transparent;color:inherit}
.controls button{padding:8px 10px;border-radius:8px;border:0;background:var(--accent);color:white;cursor:pointer}
.reset{background:transparent;border:1px solid rgba(255,255,255,0.08);padding:8px 10px;border-radius:8px;color:#e6eef8}
.footer{margin-top:18px;text-align:center;opacity:0.8}

---

# README / Deploy instructions

1) 로컬 실행 (필요한 것: Node.js 18+)

```bash
# 설치
npm install
# 개발서버 실행
npm run dev
```

브라우저에서 `http://localhost:5173` (Vite 기본 포트) 열면 앱이 보입니다.

2) Vercel에 배포하기 (간단)

- GitHub에 이 프로젝트를 올리세요.
- Vercel 계정으로 로그인 → "New Project" → GitHub 리포 저장소 선택 → Deploy
- Vercel은 Vite를 자동으로 감지하고 빌드합니다.

3) Replit에서 바로 실행하기

- Replit에서 New Repl → Import from GitHub → 빌드 명령 `npm run build`, 실행 명령 `npm run preview` (간단 사용시 dev 서버도 사용 가능)

---

원하시면 이 프로젝트를 다음 단계로 바꿔드릴게요:
- 로컬 멀티-유저(간단한 서버 + WebSocket) 버전
- Discord 연동 (봇으로 매매 기록 동기화)
- 사용자 계정/랭킹 페이지 추가

원하시는 걸 말해주시면 바로 추가 작업해 드릴게요.
